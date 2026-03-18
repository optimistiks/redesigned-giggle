/**
 * Bot handler tests.
 *
 * Pattern:
 *  1. A transformer installed on bot.api.config.use() records every outgoing
 *     Telegram API call and returns a mocked response — no real network traffic.
 *  2. bot.botInfo is set directly so bot.init() does not call the network.
 *  3. Incoming Telegram updates are simulated via bot.handleUpdate().
 *  4. Tests assert on the collected outgoingRequests payloads.
 */

import { type ApiCallFn } from 'grammy';
import type { Update } from 'grammy/types';
import { beforeAll, beforeEach, describe, expect } from 'vitest';

import { createBot } from '@/lib/bot';
import { test } from './testWithUpdates';

const bot = createBot('test-token');

type ApiFunction = ApiCallFn<typeof bot.api.raw>;
type ResultType = Awaited<ReturnType<ApiFunction>>;
type Params = Parameters<ApiFunction>;
type PayloadType = Params[1];

const isTextPayload = (p: PayloadType): p is { text: string } => 'text' in p;

let outgoingRequests: { method: string; payload: PayloadType }[] = [];

beforeAll(async () => {
  bot.api.config.use(async (_prev, method, payload) => {
    outgoingRequests.push({ method, payload });
    return { ok: true, result: true as ResultType };
  });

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

beforeEach(() => {
  outgoingRequests = [];
});

describe('bot command handlers', () => {
  test('replies to /start with welcome text', async () => {
    const startUpdate = {
      update_id: 1,
      message: {
        message_id: 1,
        date: 1,
        text: '/start',
        entities: [{ type: 'bot_command', offset: 0, length: 6 }],
        chat: { id: 111, type: 'private', first_name: 'Test' },
        from: { id: 111, is_bot: false, first_name: 'Test' },
      },
    } satisfies Update;

    await bot.handleUpdate(startUpdate);

    expect(outgoingRequests).toHaveLength(1);
    const { method, payload } = outgoingRequests[0];
    expect(method).toBe('sendMessage');
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe('Welcome! Up and running.');
  });

  test('replies to regular messages with generic text', async ({
    updateObjects,
  }) => {
    await bot.handleUpdate(updateObjects.currentTests.messageFullNameAndUsername);

    expect(outgoingRequests).toHaveLength(1);
    const { method, payload } = outgoingRequests[0];
    expect(method).toBe('sendMessage');
    expect(isTextPayload(payload)).toBe(true);
    if (!isTextPayload(payload)) throw new Error('not a text payload');
    expect(payload.text).toBe('Got another message!');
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
