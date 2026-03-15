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
import { beforeAll, beforeEach, describe, expect } from 'vitest';

import { createBot } from '@/lib/bot';
import { test } from './testWithUpdates';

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
// Tests
// ---------------------------------------------------------------------------

describe('bot message handler', () => {
  test('replies with full name (first + last + @username) and message text', async ({
    getUpdates,
  }) => {
    const updates = getUpdates();
    await bot.handleUpdate(updates.currentTests.message_full_name_and_username);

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
    getUpdates,
  }) => {
    const updates = getUpdates();
    await bot.handleUpdate(updates.currentTests.message_first_name_only);

    expect(outgoingRequests).toHaveLength(1);
    const { payload } = outgoingRequests[0];
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe('Hello, Bob! You said: Hi');
  });

  test("replies with '(no text)' for non-text messages (e.g. stickers)", async ({
    getUpdates,
  }) => {
    const updates = getUpdates();
    await bot.handleUpdate(updates.currentTests.message_sticker_no_text);

    expect(outgoingRequests).toHaveLength(1);
    const { payload } = outgoingRequests[0];
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe('Hello, Carol! You said: (no text)');
  });
});

describe('bot message reaction handler', () => {
  test('acknowledges newly added emoji reactions', async ({ getUpdates }) => {
    const updates = getUpdates();
    await bot.handleUpdate(updates.currentTests.message_reaction_added_emoji);

    expect(outgoingRequests).toHaveLength(1);
    const { method, payload } = outgoingRequests[0];
    expect(method).toBe('sendMessage');
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe(
      'Test (@testuser) reacted to message #42 with 🔥',
    );
  });

  test('acknowledges removed reactions', async ({ getUpdates }) => {
    const updates = getUpdates();
    await bot.handleUpdate(updates.currentTests.message_reaction_removed_emoji);

    expect(outgoingRequests).toHaveLength(1);
    const { method, payload } = outgoingRequests[0];
    expect(method).toBe('sendMessage');
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe('Bob removed reaction(s) 👍 from message #99');
  });

  test('formats custom emoji reactions', async ({ getUpdates }) => {
    const updates = getUpdates();
    await bot.handleUpdate(updates.currentTests.message_reaction_custom_emoji);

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
  test('summarizes anonymous reaction counts for a message', async ({
    getUpdates,
  }) => {
    const updates = getUpdates();
    await bot.handleUpdate(
      updates.currentTests.message_reaction_count_with_reactions,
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

  test('handles reaction-count updates with no active reactions', async ({
    getUpdates,
  }) => {
    const updates = getUpdates();
    await bot.handleUpdate(updates.currentTests.message_reaction_count_empty);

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

describe('telegram docs fixtures availability', () => {
  test('loads webhook testing example updates in context', ({ getUpdates }) => {
    const updates = getUpdates();
    expect(Object.keys(updates.telegramDocs)).toContain('message_with_text');
    expect(Object.keys(updates.telegramDocs)).toContain('callback_query');
  });
});
