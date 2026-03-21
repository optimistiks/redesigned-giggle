import { bot } from '@/lib/bot';
import { webhookCallback } from 'grammy';

const { BOT_WEBHOOK_SECRET: secretToken } = process.env;

export const POST = webhookCallback(bot, 'std/http', {
  secretToken,
});
