import { Api } from 'grammy';

const webhookUrl = process.argv[2];
const token = process.env.BOT_TOKEN;
const secret = process.env.BOT_WEBHOOK_SECRET;
const allowedUpdates = [
  'message',
  'edited_message',
  'message_reaction',
  'message_reaction_count',
] as const;

const api = new Api(token!);

await api.setWebhook(webhookUrl, {
  secret_token: secret,
  allowed_updates: [...allowedUpdates],
});

const info = await api.getWebhookInfo();

const sameUrl = info.url === webhookUrl;
const sameUpdates =
  info.allowed_updates?.length === allowedUpdates.length &&
  allowedUpdates.every((u) => info.allowed_updates?.includes(u));

if (sameUrl && sameUpdates) {
  console.log('Webhook set and verified via getWebhookInfo.');
}
