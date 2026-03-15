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
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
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
const updatesFixturesDir = join(
  dirname(fileURLToPath(import.meta.url)),
  'fixtures',
  'updates',
  'current_tests',
);

function loadUpdateFixture(name: string): Update {
  const raw = readFileSync(join(updatesFixturesDir, `${name}.json`), 'utf8');
  return JSON.parse(raw) as Update;
}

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
  it('replies with full name (first + last + @username) and message text', async () => {
    await bot.handleUpdate(loadUpdateFixture('message_full_name_and_username'));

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
    await bot.handleUpdate(loadUpdateFixture('message_first_name_only'));

    expect(outgoingRequests).toHaveLength(1);
    const { payload } = outgoingRequests[0];
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe('Hello, Bob! You said: Hi');
  });

  it("replies with '(no text)' for non-text messages (e.g. stickers)", async () => {
    await bot.handleUpdate(loadUpdateFixture('message_sticker_no_text'));

    expect(outgoingRequests).toHaveLength(1);
    const { payload } = outgoingRequests[0];
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe('Hello, Carol! You said: (no text)');
  });
});

describe('bot message reaction handler', () => {
  it('acknowledges newly added emoji reactions', async () => {
    await bot.handleUpdate(loadUpdateFixture('message_reaction_added_emoji'));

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
    await bot.handleUpdate(loadUpdateFixture('message_reaction_removed_emoji'));

    expect(outgoingRequests).toHaveLength(1);
    const { method, payload } = outgoingRequests[0];
    expect(method).toBe('sendMessage');
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe('Bob removed reaction(s) 👍 from message #99');
  });

  it('formats custom emoji reactions', async () => {
    await bot.handleUpdate(loadUpdateFixture('message_reaction_custom_emoji'));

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
      loadUpdateFixture('message_reaction_count_with_reactions'),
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
    await bot.handleUpdate(loadUpdateFixture('message_reaction_count_empty'));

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
