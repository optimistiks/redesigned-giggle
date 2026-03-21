import { bot } from '@/lib/bot';
import { env } from '@/lib/env';
import { webhookCallback } from 'grammy';

export const POST = webhookCallback(bot, 'std/http', {
  secretToken: env.BOT_WEBHOOK_SECRET,
});
