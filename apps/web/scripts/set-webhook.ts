import { Bot } from 'grammy';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

async function main() {
  const webhookUrl = process.argv[2];
  if (!webhookUrl) {
    throw new Error('Webhook URL is required as the first CLI argument.');
  }

  const token = requireEnv('BOT_TOKEN');
  const secretToken = requireEnv('BOT_WEBHOOK_SECRET');

  const bot = new Bot(token);

  const allowedUpdates = [
    'message',
    'edited_message',
    'message_reaction',
    'message_reaction_count',
  ] as const;

  await bot.api.setWebhook(webhookUrl, {
    secret_token: secretToken,
    allowed_updates: [...allowedUpdates],
  });

  const info = await bot.api.getWebhookInfo();
  console.log(info);

  const sameUrl = info.url === webhookUrl;
  const sameUpdates =
    info.allowed_updates?.length === allowedUpdates.length &&
    allowedUpdates.every((u) => info.allowed_updates?.includes(u));

  if (sameUrl && sameUpdates) {
    console.log('Webhook set and verified via getWebhookInfo.');
  } else {
    throw new Error(
      'getWebhookInfo did not match the configured webhook URL or allowed_updates.',
    );
  }
}

void main().catch((err) => {
  console.error(err);
  process.exit(1);
});
