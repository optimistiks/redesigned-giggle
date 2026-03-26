import { Bot, lazySession } from 'grammy';

import type { BotContext } from '@/lib/bot-types';
import { createSessionStorage } from '@/lib/grammy-storage';
import type { SessionData } from '@/lib/grammy-session-data';
import { registerBotHandlers } from '@/lib/register-bot-handlers';

function initialSession(): SessionData {
  return { lastMessageIdByUser: {} };
}

export function createBot(token: string): Bot<BotContext> {
  const bot = new Bot<BotContext>(token);

  bot.use(
    lazySession({
      initial: initialSession,
      storage: createSessionStorage(),
    }),
  );

  registerBotHandlers(bot);
  return bot;
}
