import { autoRetry } from '@grammyjs/auto-retry';
import { Bot, lazySession } from 'grammy';

import type {
  Bot as AppBot,
  BotContext,
  SessionData,
} from '@/layers/shared/bot/bot-types';
import { createSessionStorage } from '@/layers/shared/bot/grammy-session-storage';

function initialSession(): SessionData {
  return { lastMessageIdByUser: {} };
}

export function createBot(token: string): AppBot {
  const bot = new Bot<BotContext>(token);

  bot.api.config.use(autoRetry());

  bot.use(
    lazySession({
      initial: initialSession,
      storage: createSessionStorage(),
    }),
  );

  return bot;
}
