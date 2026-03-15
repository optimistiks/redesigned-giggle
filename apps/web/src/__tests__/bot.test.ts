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
import type { Update } from 'grammy/types';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { createBot } from '@/lib/bot';

// ---------------------------------------------------------------------------
// Bot instance shared across all tests (handlers registered once in beforeAll)
// ---------------------------------------------------------------------------

const bot = createBot('test-token');

type ApiFunction = ApiCallFn<typeof bot.api.raw>;
type ResultType = Awaited<ReturnType<ApiFunction>>;
type Params = Parameters<ApiFunction>;
type PayloadType = Params[1];

const isTextPayload = (p: PayloadType): p is { text: string } => 'text' in p;

let outgoingRequests: { method: string; payload: PayloadType }[] = [];

// ---------------------------------------------------------------------------
// One-time setup: transformer + bot init
// ---------------------------------------------------------------------------

beforeAll(async () => {
  // Intercept all outgoing Bot API calls — record them, return a mock success.
  bot.api.config.use(async (prev, method, payload) => {
    outgoingRequests.push({ method, payload });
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
});

// ---------------------------------------------------------------------------
// Update fixtures (from https://core.telegram.org/bots/webhooks#testing-your-bot-with-updates)
// ---------------------------------------------------------------------------

function makeMessageUpdate(opts: {
  text: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  userId?: number;
}): Update {
  const {
    text,
    firstName = 'Alice',
    lastName,
    username,
    userId = 1111111,
  } = opts;
  return {
    update_id: 10000,
    message: {
      date: 1441645532,
      chat: {
        id: userId,
        type: 'private',
        first_name: firstName,
        ...(lastName ? { last_name: lastName } : {}),
        ...(username ? { username } : {}),
      },
      message_id: 1365,
      from: {
        id: userId,
        is_bot: false,
        first_name: firstName,
        ...(lastName ? { last_name: lastName } : {}),
        ...(username ? { username } : {}),
      },
      text,
    },
  };
}

function makeMessageReactionUpdate(opts: {
  oldReaction?: Array<{
    type: string;
    emoji?: string;
    custom_emoji_id?: string;
  }>;
  newReaction?: Array<{
    type: string;
    emoji?: string;
    custom_emoji_id?: string;
  }>;
  messageId?: number;
  chatId?: number;
  firstName?: string;
  lastName?: string;
  username?: string;
  userId?: number;
}): Update {
  const {
    oldReaction = [],
    newReaction = [],
    messageId = 777,
    chatId = 1111111,
    firstName = 'Alice',
    lastName,
    username,
    userId = 1111111,
  } = opts;

  return {
    update_id: 10002,
    message_reaction: {
      chat: {
        id: chatId,
        type: 'private',
        first_name: firstName,
        ...(lastName ? { last_name: lastName } : {}),
        ...(username ? { username } : {}),
      },
      message_id: messageId,
      date: 1741900100,
      old_reaction: oldReaction,
      new_reaction: newReaction,
      user: {
        id: userId,
        is_bot: false,
        first_name: firstName,
        ...(lastName ? { last_name: lastName } : {}),
        ...(username ? { username } : {}),
      },
    },
  };
}

function makeMessageReactionCountUpdate(opts: {
  messageId?: number;
  chatId?: number;
  reactions?: Array<{
    type: { type: string; emoji?: string; custom_emoji_id?: string };
    total_count: number;
  }>;
}): Update {
  const { messageId = 555, chatId = 1111111, reactions = [] } = opts;

  return {
    update_id: 10003,
    message_reaction_count: {
      chat: {
        id: chatId,
        type: 'private',
        first_name: 'Anonymous',
      },
      message_id: messageId,
      date: 1741900200,
      reactions,
    },
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('bot message handler', () => {
  it('replies with full name (first + last + @username) and message text', async () => {
    await bot.handleUpdate(
      makeMessageUpdate({
        text: 'Hello, world!',
        firstName: 'Test',
        lastName: 'Lastname',
        username: 'testuser',
      }),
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

  it('replies with first name only when sender has no last name or username', async () => {
    await bot.handleUpdate(makeMessageUpdate({ firstName: 'Bob', text: 'Hi' }));

    expect(outgoingRequests).toHaveLength(1);
    const { payload } = outgoingRequests[0];
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe('Hello, Bob! You said: Hi');
  });

  it("replies with '(no text)' for non-text messages (e.g. stickers)", async () => {
    const update: Update = {
      update_id: 10001,
      message: {
        message_id: 2,
        from: { id: 222, is_bot: false, first_name: 'Carol' },
        chat: { id: 222, type: 'private', first_name: 'Carol' },
        date: 1741900001,
        sticker: {
          file_id: 'sticker_file_id',
          file_unique_id: 'unique_sticker',
          type: 'regular',
          width: 512,
          height: 512,
          is_animated: false,
          is_video: false,
        },
      },
    };

    await bot.handleUpdate(update);

    expect(outgoingRequests).toHaveLength(1);
    const { payload } = outgoingRequests[0];
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe('Hello, Carol! You said: (no text)');
  });
});

describe('bot message reaction handler', () => {
  it('acknowledges newly added emoji reactions', async () => {
    await bot.handleUpdate(
      makeMessageReactionUpdate({
        messageId: 42,
        firstName: 'Test',
        username: 'testuser',
        oldReaction: [],
        newReaction: [{ type: 'emoji', emoji: '🔥' }],
      }),
    );

    expect(outgoingRequests).toHaveLength(1);
    const { method, payload } = outgoingRequests[0];
    expect(method).toBe('sendMessage');
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe(
      'Test (@testuser) reacted to message #42 with 🔥',
    );
  });

  it('acknowledges removed reactions', async () => {
    await bot.handleUpdate(
      makeMessageReactionUpdate({
        messageId: 99,
        firstName: 'Bob',
        oldReaction: [{ type: 'emoji', emoji: '👍' }],
        newReaction: [],
      }),
    );

    expect(outgoingRequests).toHaveLength(1);
    const { method, payload } = outgoingRequests[0];
    expect(method).toBe('sendMessage');
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe('Bob removed reaction(s) 👍 from message #99');
  });

  it('formats custom emoji reactions', async () => {
    await bot.handleUpdate(
      makeMessageReactionUpdate({
        messageId: 13,
        firstName: 'Carol',
        oldReaction: [],
        newReaction: [{ type: 'custom_emoji', custom_emoji_id: 'ce_123' }],
      }),
    );

    expect(outgoingRequests).toHaveLength(1);
    const { method, payload } = outgoingRequests[0];
    expect(method).toBe('sendMessage');
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe(
      'Carol reacted to message #13 with [custom:ce_123]',
    );
  });
});

describe('bot message reaction count handler', () => {
  it('summarizes anonymous reaction counts for a message', async () => {
    await bot.handleUpdate(
      makeMessageReactionCountUpdate({
        messageId: 321,
        reactions: [
          { type: { type: 'emoji', emoji: '🔥' }, total_count: 3 },
          {
            type: { type: 'custom_emoji', custom_emoji_id: 'ce_999' },
            total_count: 2,
          },
        ],
      }),
    );

    expect(outgoingRequests).toHaveLength(1);
    const { method, payload } = outgoingRequests[0];
    expect(method).toBe('sendMessage');
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe(
      'Anonymous reactions updated for message #321: 🔥 x3, [custom:ce_999] x2',
    );
  });

  it('handles reaction-count updates with no active reactions', async () => {
    await bot.handleUpdate(makeMessageReactionCountUpdate({ messageId: 322 }));

    expect(outgoingRequests).toHaveLength(1);
    const { method, payload } = outgoingRequests[0];
    expect(method).toBe('sendMessage');
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe(
      'Anonymous reactions updated for message #322: none',
    );
  });
});
