/**
 * Bot handler tests.
 *
 * Strategy:
 *  1. Simulate incoming Telegram updates via `bot.handleUpdate` — no real webhook needed.
 *  2. Block all outgoing Telegram API calls with a transformer function installed on
 *     `bot.api.config.use`, so tests never touch real Telegram servers even if a
 *     handler accidentally calls ctx.reply / ctx.sendMessage / etc.
 *
 * References:
 *  - https://grammy.dev/advanced/deployment#testing
 *  - https://grammy.dev/advanced/transformers
 *  - https://core.telegram.org/bots/webhooks#testing-your-bot-with-updates
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Update } from "grammy/types";
import { createBot } from "@/lib/bot";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** A minimal mock Telegram API response used by the transformer. */
function mockApiResponse(result: unknown = true) {
  return { ok: true as const, result };
}

/**
 * Builds a bot wired with:
 *  - A transformer that captures every outgoing API call and returns a mock
 *    response instead of hitting real Telegram servers.
 *  - Calls bot.init() so grammy's botInfo is populated via the mocked getMe.
 *  - Returns the bot and the captured calls array for assertions.
 */
async function buildTestBot() {
  const bot = createBot("test-token");

  const capturedCalls: { method: string; payload: unknown }[] = [];

  // Transformer: intercept all outgoing Bot API requests BEFORE init().
  bot.api.config.use((prev, method, payload, _signal) => {
    capturedCalls.push({ method, payload });
    // Special-case getMe so grammy's init() resolves with a valid bot user.
    if (method === "getMe") {
      return mockApiResponse({
        id: 999,
        is_bot: true,
        first_name: "TestBot",
        username: "test_bot",
        can_join_groups: true,
        can_read_all_group_messages: false,
        supports_inline_queries: false,
      }) as ReturnType<typeof prev>;
    }
    return mockApiResponse() as ReturnType<typeof prev>;
  });

  // Initialise the bot (calls getMe via transformer — no real network request).
  await bot.init();

  // Clear the init-phase getMe call so assertions only see user-facing calls.
  capturedCalls.length = 0;

  return { bot, capturedCalls };
}

// ---------------------------------------------------------------------------
// Test update fixtures (inspired by https://core.telegram.org/bots/webhooks#testing-your-bot-with-updates)
// ---------------------------------------------------------------------------

function makeMessageUpdate(overrides: {
  text?: string;
  firstName?: string;
  lastName?: string;
  username?: string;
}): Update {
  const { text = "Hello!", firstName = "Alice", lastName, username } = overrides;
  return {
    update_id: 10000,
    message: {
      message_id: 1,
      from: {
        id: 1111111,
        is_bot: false,
        first_name: firstName,
        ...(lastName ? { last_name: lastName } : {}),
        ...(username ? { username } : {}),
      },
      chat: {
        id: 1111111,
        type: "private",
        first_name: firstName,
        ...(lastName ? { last_name: lastName } : {}),
        ...(username ? { username } : {}),
      },
      date: 1741900000,
      text,
    },
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("createBot — message handler", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("logs sender full name, username and message text for a plain text message", async () => {
    const { bot, capturedCalls } = await buildTestBot();
    const consoleSpy = vi.spyOn(console, "log");

    const update = makeMessageUpdate({
      text: "Hello, world!",
      firstName: "Test",
      lastName: "Lastname",
      username: "testuser",
    });

    await bot.handleUpdate(update);

    // Primary assertion: the handler logged the right message.
    expect(consoleSpy).toHaveBeenCalledWith(
      "[Bot] Message from Test Lastname (@testuser) (id: 1111111):",
      "Hello, world!"
    );

    // The transformer confirmed that no sendMessage / sendChatAction / etc.
    // calls escaped to real Telegram servers after bot.init().
    expect(capturedCalls).toHaveLength(0);
  });

  it("logs only first name when sender has no last name or username", async () => {
    const { bot } = await buildTestBot();
    const consoleSpy = vi.spyOn(console, "log");

    const update = makeMessageUpdate({ firstName: "Bob", text: "Hi" });

    await bot.handleUpdate(update);

    expect(consoleSpy).toHaveBeenCalledWith(
      "[Bot] Message from Bob (id: 1111111):",
      "Hi"
    );
  });

  it("logs '(no text)' for non-text messages (e.g. stickers)", async () => {
    const { bot } = await buildTestBot();
    const consoleSpy = vi.spyOn(console, "log");

    const update: Update = {
      update_id: 10001,
      message: {
        message_id: 2,
        from: { id: 222, is_bot: false, first_name: "Carol" },
        chat: { id: 222, type: "private", first_name: "Carol" },
        date: 1741900001,
        sticker: {
          file_id: "sticker_file_id",
          file_unique_id: "unique_sticker",
          type: "regular",
          width: 512,
          height: 512,
          is_animated: false,
          is_video: false,
        },
      },
    };

    await bot.handleUpdate(update);

    expect(consoleSpy).toHaveBeenCalledWith(
      "[Bot] Message from Carol (id: 222):",
      "(no text)"
    );
  });
});
