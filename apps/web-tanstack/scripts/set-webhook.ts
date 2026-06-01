import { config as loadDotenv } from 'dotenv'
import { Bot } from 'grammy'

loadDotenv({ path: '.env.local' })
loadDotenv()

async function main() {
  const webhookUrl = process.argv[2]
  if (!webhookUrl) {
    throw new Error('Webhook URL is required as the first CLI argument.')
  }

  if (!process.env.BOT_TOKEN || !process.env.BOT_WEBHOOK_SECRET) {
    throw new Error('BOT_TOKEN and BOT_WEBHOOK_SECRET must be set.')
  }

  const bot = new Bot(process.env.BOT_TOKEN)

  const allowedUpdates = [
    'message',
    'edited_message',
    'message_reaction',
    'message_reaction_count',
    'my_chat_member',
  ] as const

  await bot.api.setWebhook(webhookUrl, {
    secret_token: process.env.BOT_WEBHOOK_SECRET,
    allowed_updates: [...allowedUpdates],
  })

  const info = await bot.api.getWebhookInfo()
  console.log(info)

  const sameUrl = info.url === webhookUrl
  const sameUpdates =
    info.allowed_updates?.length === allowedUpdates.length &&
    allowedUpdates.every((u) => info.allowed_updates?.includes(u))

  if (sameUrl && sameUpdates) {
    console.log('Webhook set and verified via getWebhookInfo.')
  } else {
    throw new Error(
      'getWebhookInfo did not match the configured webhook URL or allowed_updates.',
    )
  }
}

void main().catch((err) => {
  console.error(err)
  process.exit(1)
})
