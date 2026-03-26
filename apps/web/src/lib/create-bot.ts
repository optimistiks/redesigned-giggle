import { Bot, lazySession } from 'grammy';

import type { Bot as AppBot, BotContext } from '@/lib/bot-types';
import { createSessionStorage } from '@/lib/grammy-storage';
import type { SessionData } from '@/lib/grammy-session-data';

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
