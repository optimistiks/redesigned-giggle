import { Bot } from 'grammy';

async function main() {
  const {
    VERCEL_URL: host,
    WEBHOOK: explicitWebhook,
    BOT_TOKEN: token,
    BOT_WEBHOOK_SECRET: secretToken,
  } = process.env;

  const webhook =
    explicitWebhook ?? (host ? `https://${host}/api/bot` : undefined);

  if (!webhook) {
    console.warn(
      '[scripts/build.mts] Skipping setWebhook: set WEBHOOK or deploy with VERCEL_URL.',
    );
    return;
  }

  if (!token) {
    throw new Error('setWebhook: BOT_TOKEN is required');
  }
  if (!secretToken) {
    throw new Error('setWebhook: BOT_WEBHOOK_SECRET is required');
  }

  const bot = new Bot(token);

  await bot.api.setWebhook(webhook, {
    secret_token: secretToken,
    allowed_updates: [
      'message',
      'edited_message',
      'message_reaction',
      'message_reaction_count',
    ],
  });
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
