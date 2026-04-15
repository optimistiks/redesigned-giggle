import { Bot, lazySession } from 'grammy';

import type {
  Bot as AppBot,
  BotContext,
  SessionData,
} from '@/layers/shared/lib/bot-types';
import { createSessionStorage } from '@/layers/shared/lib/grammy-session-storage';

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
