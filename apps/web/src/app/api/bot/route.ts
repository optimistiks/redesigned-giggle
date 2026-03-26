import { createBot } from '@/lib/create-bot';
import { env } from '@/lib/env';
import { registerBotHandlers } from '@/lib/register-bot-handlers';
import { webhookCallback } from 'grammy';

const bot = createBot(env.BOT_TOKEN);
registerBotHandlers(bot);

export const POST = webhookCallback(bot, 'std/http', {
  secretToken: env.BOT_WEBHOOK_SECRET,
});
