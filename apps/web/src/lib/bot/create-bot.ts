import { Bot, lazySession } from 'grammy';

import type {
  Bot as AppBot,
  BotContext,
  SessionData,
} from '@/lib/bot/bot-types';
import { createSessionStorage } from '@/lib/bot/grammy-session-storage';

function initialSession(): SessionData {
  return { lastMessageIdByUser: {} };
}

export function createBot(token: string): AppBot {
  const bot = new Bot<BotContext>(token);

  bot.use(
    lazySession({
      initial: initialSession,
      storage: createSessionStorage(),
    }),
  );

  return bot;
}
