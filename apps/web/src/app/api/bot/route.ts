import { createBot } from '@/layers/app/bot/lib/create-bot';
import { registerBotHandlers } from '@/layers/app/bot/lib/register-bot-handlers';
import { env } from '@/layers/shared/lib/env';
import { webhookCallback } from 'grammy';

const bot = createBot(env.BOT_TOKEN);
registerBotHandlers(bot);

export const POST = webhookCallback(bot, 'std/http', {
  secretToken: env.BOT_WEBHOOK_SECRET,
});
