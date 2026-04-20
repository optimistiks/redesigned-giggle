/**
 * Bot handler tests.
 *
 * Pattern follows https://github.com/PavloPoliakov/grammy-with-tests:
 *  1. A transformer installed on bot.api.config.use() records every outgoing
 *     Telegram API call and returns a mocked response — no real network traffic.
 *  2. bot.botInfo is set directly so grammy's bot.init() becomes a no-op
 *     (skips the getMe call entirely).
 *  3. Incoming Telegram updates are simulated via bot.handleUpdate().
 *  4. Tests assert on the collected outgoingRequests payloads.
 *
 * References:
 *  - https://grammy.dev/advanced/deployment#testing
 *  - https://grammy.dev/advanced/transformers
 *  - https://core.telegram.org/bots/webhooks#testing-your-bot-with-updates
 */

import { type ApiCallFn } from 'grammy';
import { afterEach, beforeAll, beforeEach, describe, expect, vi } from 'vitest';

import { createBot } from '@/layers/app/bot/create-bot';
import { registerBotHandlers } from '@/layers/app/bot/register-bot-handlers';
import { db } from '@/layers/shared/db/client';
import {
  grammySessions,
  incomingTelegramMessages,
} from '@/layers/shared/db/schema';
import { test } from './testWithUpdates';

// ---------------------------------------------------------------------------
// Bot instance shared across all tests (handlers registered once in beforeAll)
// ---------------------------------------------------------------------------

const bot = createBot('test-token');
registerBotHandlers(bot);

type ApiFunction = ApiCallFn<typeof bot.api.raw>;
type ResultType = Awaited<ReturnType<ApiFunction>>;
type Params = Parameters<ApiFunction>;
type PayloadType = Params[1];

const isTextPayload = (p: PayloadType): p is { text: string } => 'text' in p;

let outgoingRequests: { method: string; payload: PayloadType }[] = [];
let consoleLogSpy: ReturnType<typeof vi.spyOn>;

// ---------------------------------------------------------------------------
// One-time setup: transformer + bot init
// ---------------------------------------------------------------------------

beforeAll(async () => {
  // Intercept all outgoing Bot API calls — record them, return a mock success.
  bot.api.config.use(async (prev, method, payload) => {
    outgoingRequests.push({ method, payload });
    if (method === 'getCustomEmojiStickers') {
      const ids =
        payload &&
        typeof payload === 'object' &&
        'custom_emoji_ids' in payload &&
        Array.isArray(payload.custom_emoji_ids)
          ? (payload.custom_emoji_ids as string[])
          : [];
      const stickers = ids.map((custom_emoji_id) => ({
        file_id: `mock_${custom_emoji_id}`,
        file_unique_id: `uq_${custom_emoji_id}`,
        type: 'custom_emoji' as const,
        width: 100,
        height: 100,
        is_animated: false,
        is_video: false,
        custom_emoji_id,
        emoji: custom_emoji_id === 'ce_123' ? '🎨' : '🧩',
      }));
      return { ok: true, result: stickers as ResultType };
    }
    return { ok: true, result: true as ResultType };
  });

  // Set botInfo directly so bot.init() below is a no-op (no getMe network call).
  bot.botInfo = {
    id: 42,
    first_name: 'Test Bot',
    is_bot: true,
    username: 'test_bot',
    can_join_groups: true,
    can_read_all_group_messages: false,
    supports_inline_queries: false,
  };
  await bot.init();
});

// Reset captured requests before every test.
beforeEach(() => {
  outgoingRequests = [];
  consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
});

afterEach(async () => {
  consoleLogSpy.mockRestore();
  await db.delete(grammySessions);
  await db.delete(incomingTelegramMessages);
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('bot /stream command', () => {
  test('streams plain text with sendMessageDraft then sendMessage', async ({
    updateObjects,
  }) => {
    vi.useFakeTimers();
    try {
      const done = bot.handleUpdate(
        updateObjects.currentTests.messageStreamCommand,
      );
      await vi.runAllTimersAsync();
      await done;
    } finally {
      vi.useRealTimers();
    }

    expect(outgoingRequests.length).toBeGreaterThan(1);
    const drafts = outgoingRequests.filter(
      (r) => r.method === 'sendMessageDraft',
    );
    expect(drafts.length).toBeGreaterThan(0);
    const sends = outgoingRequests.filter((r) => r.method === 'sendMessage');
    expect(sends.length).toBeGreaterThanOrEqual(1);
    const lastSend = sends[sends.length - 1];
    expect(isTextPayload(lastSend.payload)).toBe(true);
    if (!isTextPayload(lastSend.payload)) throw new Error('not a text payload');
    expect(lastSend.payload.text).toBe('This is some slowly generated text');
  });
});

describe('bot message handler', () => {
  test('persists last message id per user in session and echoes previous id on next message', async ({
    updateObjects,
  }) => {
    await bot.handleUpdate(updateObjects.currentTests.messageFirstNameOnly);
    await bot.handleUpdate(updateObjects.currentTests.messageFirstNameOnly);

    expect(outgoingRequests).toHaveLength(2);
    const second = outgoingRequests[1];
    expect(second.method).toBe('sendMessage');
    expect(isTextPayload(second.payload)).toBe(true);
    if (!isTextPayload(second.payload)) throw new Error('not a text payload');
    expect(second.payload.text).toContain('previous message id for you: 1365');
  });

  test('replies with full name (first + last + @username) and message text', async ({
    updateObjects,
  }) => {
    await bot.handleUpdate(
      updateObjects.currentTests.messageFullNameAndUsername,
    );

    expect(outgoingRequests).toHaveLength(1);
    const { method, payload } = outgoingRequests[0];
    expect(method).toBe('sendMessage');
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe(
      'Hello, Test Lastname (@testuser)! You said: Hello, world!',
    );
  });

  test('replies with first name only when sender has no last name or username', async ({
    updateObjects,
  }) => {
    await bot.handleUpdate(updateObjects.currentTests.messageFirstNameOnly);

    expect(outgoingRequests).toHaveLength(1);
    const { payload } = outgoingRequests[0];
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe('Hello, Bob! You said: Hi');
  });

  test("replies with '(no text)' for non-text messages (e.g. stickers)", async ({
    updateObjects,
  }) => {
    await bot.handleUpdate(updateObjects.currentTests.messageStickerNoText);

    expect(outgoingRequests).toHaveLength(1);
    const { payload } = outgoingRequests[0];
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe('Hello, Carol! You said: (no text)');
  });
});

describe('bot message reaction handler', () => {
  test('acknowledges newly added emoji reactions', async ({
    updateObjects,
  }) => {
    await bot.handleUpdate(
      updateObjects.currentTests.messageReactionAddedEmoji,
    );

    expect(outgoingRequests).toHaveLength(1);
    const { method, payload } = outgoingRequests[0];
    expect(method).toBe('sendMessage');
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe(
      'Test (@testuser) reacted to message #42 with 🔥',
    );
    expect(payload).toMatchObject({ parse_mode: 'HTML' });
  });

  test('acknowledges removed reactions', async ({ updateObjects }) => {
    await bot.handleUpdate(
      updateObjects.currentTests.messageReactionRemovedEmoji,
    );

    expect(outgoingRequests).toHaveLength(1);
    const { method, payload } = outgoingRequests[0];
    expect(method).toBe('sendMessage');
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe('Bob removed reaction(s) 👍 from message #99');
    expect(payload).toMatchObject({ parse_mode: 'HTML' });
  });

  test('formats custom emoji reactions', async ({ updateObjects }) => {
    await bot.handleUpdate(
      updateObjects.currentTests.messageReactionCustomEmoji,
    );

    expect(outgoingRequests.length).toBeGreaterThanOrEqual(2);
    expect(outgoingRequests[0].method).toBe('getCustomEmojiStickers');
    const send = outgoingRequests[outgoingRequests.length - 1];
    expect(send.method).toBe('sendMessage');
    expect(isTextPayload(send.payload)).toBe(true);
    if (!isTextPayload(send.payload)) throw new Error('not a text payload');
    expect(send.payload.text).toBe(
      'Carol reacted to message #13 with <tg-emoji emoji-id="ce_123">🎨</tg-emoji>',
    );
    expect(send.payload).toMatchObject({ parse_mode: 'HTML' });
  });
});

describe('bot message reaction count handler', () => {
  test('summarizes anonymous reaction counts for a message', async ({
    updateObjects,
  }) => {
    await bot.handleUpdate(
      updateObjects.currentTests.messageReactionCountWithReactions,
    );

    expect(outgoingRequests.length).toBeGreaterThanOrEqual(2);
    expect(outgoingRequests[0].method).toBe('getCustomEmojiStickers');
    const send = outgoingRequests[outgoingRequests.length - 1];
    expect(send.method).toBe('sendMessage');
    expect(isTextPayload(send.payload)).toBe(true);
    if (!isTextPayload(send.payload)) throw new Error('not a text payload');
    expect(send.payload.text).toBe(
      'Anonymous reactions updated for message #321: 🔥 x3, <tg-emoji emoji-id="ce_999">🧩</tg-emoji> x2',
    );
    expect(send.payload).toMatchObject({ parse_mode: 'HTML' });
  });

  test('handles reaction-count updates with no active reactions', async ({
    updateObjects,
  }) => {
    await bot.handleUpdate(
      updateObjects.currentTests.messageReactionCountEmpty,
    );

    expect(outgoingRequests).toHaveLength(1);
    const { method, payload } = outgoingRequests[0];
    expect(method).toBe('sendMessage');
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe(
      'Anonymous reactions updated for message #322: none',
    );
    expect(payload).toMatchObject({ parse_mode: 'HTML' });
  });
});

describe('bot edited message handler', () => {
  test('acknowledges edited message events', async ({ updateObjects }) => {
    await bot.handleUpdate(updateObjects.telegramDocs.editedMessage);

    expect(outgoingRequests).toHaveLength(1);
    const { method, payload } = outgoingRequests[0];
    expect(method).toBe('sendMessage');
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe(
      'Test Firstname Test Lastname (@Testusername) edited message #1365: Edited text',
    );
  });
});

describe('bot my_chat_member handler', () => {
  test('acknowledges my_chat_member status changes', async ({
    updateObjects,
  }) => {
    await bot.handleUpdate(
      updateObjects.currentTests.myChatMemberStatusChanged,
    );

    expect(outgoingRequests).toHaveLength(1);
    const { method, payload } = outgoingRequests[0];
    expect(method).toBe('sendMessage');
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe(
      'Admin (@adminuser) changed bot chat-member status: member -> administrator',
    );
  });
});

describe('bot event logging', () => {
  test('logs message events', async ({ updateObjects }) => {
    await bot.handleUpdate(updateObjects.currentTests.messageFirstNameOnly);
    expect(consoleLogSpy).toHaveBeenCalledWith(
      '[bot:event] message',
      expect.objectContaining({ message_id: expect.any(Number) }),
    );
  });

  test('logs message_reaction events', async ({ updateObjects }) => {
    await bot.handleUpdate(
      updateObjects.currentTests.messageReactionAddedEmoji,
    );
    expect(consoleLogSpy).toHaveBeenCalledWith(
      '[bot:event] message_reaction',
      expect.objectContaining({ message_id: expect.any(Number) }),
    );
  });

  test('logs message_reaction_count events', async ({ updateObjects }) => {
    await bot.handleUpdate(
      updateObjects.currentTests.messageReactionCountWithReactions,
    );
    expect(consoleLogSpy).toHaveBeenCalledWith(
      '[bot:event] message_reaction_count',
      expect.objectContaining({ message_id: expect.any(Number) }),
    );
  });

  test('logs edited_message events', async ({ updateObjects }) => {
    await bot.handleUpdate(updateObjects.telegramDocs.editedMessage);
    expect(consoleLogSpy).toHaveBeenCalledWith(
      '[bot:event] edited_message',
      expect.objectContaining({ message_id: expect.any(Number) }),
    );
  });

  test('logs my_chat_member events', async ({ updateObjects }) => {
    await bot.handleUpdate(
      updateObjects.currentTests.myChatMemberStatusChanged,
    );
    expect(consoleLogSpy).toHaveBeenCalledWith(
      '[bot:event] my_chat_member',
      expect.objectContaining({ date: expect.any(Number) }),
    );
  });
});

describe('telegram docs fixtures availability', () => {
  test('loads webhook testing example updates in context', ({
    updateObjects,
  }) => {
    expect(Object.keys(updateObjects.telegramDocs)).toContain(
      'messageWithText',
    );
    expect(Object.keys(updateObjects.telegramDocs)).toContain('callbackQuery');
  });
});
