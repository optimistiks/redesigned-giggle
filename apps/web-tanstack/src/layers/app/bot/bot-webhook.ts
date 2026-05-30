import { createBot } from '@/layers/app/bot/create-bot'
import { registerBotHandlers } from '@/layers/app/bot/register-bot-handlers'
import { env } from '@/layers/shared/config/env'
import { webhookCallback } from 'grammy'

const bot = createBot(env.BOT_TOKEN)
registerBotHandlers(bot)

export const handleBotWebhook = webhookCallback(bot, 'std/http', {
  secretToken: env.BOT_WEBHOOK_SECRET,
})
