import { Bot } from 'grammy';

const ALLOWED_UPDATES = [
  'message',
  'edited_message',
  'message_reaction',
  'message_reaction_count',
] as const;

type AllowedUpdate = (typeof ALLOWED_UPDATES)[number];

function parseWebhookUrl(): string {
  const [, , rawWebhookUrl] = process.argv;
  if (!rawWebhookUrl) {
    throw new Error(
      'Missing webhook URL argument. Usage: node apps/web/scripts/set-webhook.ts <webhook-url>',
    );
  }

  let url: URL;
  try {
    url = new URL(rawWebhookUrl);
  } catch {
    throw new Error(
      `Invalid webhook URL "${rawWebhookUrl}". Please provide an absolute URL.`,
    );
  }

  if (url.protocol !== 'https:') {
    throw new Error(
      `Webhook URL must use https protocol, received "${url.protocol}".`,
    );
  }

  return url.toString();
}

function getEnv(name: 'BOT_TOKEN' | 'BOT_WEBHOOK_SECRET'): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function normalizeAllowedUpdates(updates: string[] | undefined): string[] {
  return [...(updates ?? [])].sort();
}

function isExpectedAllowedUpdate(update: string): update is AllowedUpdate {
  return (ALLOWED_UPDATES as readonly string[]).includes(update);
}

function validateAllowedUpdatesFromInfo(
  updates: string[] | undefined,
): { ok: boolean; details: string } {
  const normalizedActual = normalizeAllowedUpdates(updates);
  const normalizedExpected = [...ALLOWED_UPDATES].sort();

  const hasExactMatch =
    normalizedActual.length === normalizedExpected.length &&
    normalizedActual.every((update, index) => update === normalizedExpected[index]);

  if (hasExactMatch) {
    return {
      ok: true,
      details: normalizedActual.join(', '),
    };
  }

  const invalidEntries = normalizedActual.filter(
    (update) => !isExpectedAllowedUpdate(update),
  );
  const details = [
    `expected=[${normalizedExpected.join(', ')}]`,
    `actual=[${normalizedActual.join(', ')}]`,
    invalidEntries.length > 0
      ? `unexpected=[${invalidEntries.join(', ')}]`
      : undefined,
  ]
    .filter(Boolean)
    .join(' ');

  return { ok: false, details };
}

async function main() {
  const webhookUrl = parseWebhookUrl();
  const token = getEnv('BOT_TOKEN');
  const secretToken = getEnv('BOT_WEBHOOK_SECRET');
  const bot = new Bot(token);

  const setWebhookResult = await bot.api.setWebhook(webhookUrl, {
    secret_token: secretToken,
    allowed_updates: [...ALLOWED_UPDATES],
  });

  if (!setWebhookResult) {
    throw new Error('setWebhook returned false');
  }

  const webhookInfo = await bot.api.getWebhookInfo();

  const urlMatches = webhookInfo.url === webhookUrl;
  const allowedUpdatesValidation = validateAllowedUpdatesFromInfo(
    webhookInfo.allowed_updates,
  );

  if (!urlMatches || !allowedUpdatesValidation.ok) {
    throw new Error(
      [
        'Webhook verification failed.',
        `url expected="${webhookUrl}" actual="${webhookInfo.url}"`,
        `allowed_updates ${allowedUpdatesValidation.details}`,
      ].join(' '),
    );
  }

  console.log(
    [
      'Webhook configured and verified successfully.',
      `url="${webhookInfo.url}"`,
      `allowed_updates=[${normalizeAllowedUpdates(webhookInfo.allowed_updates).join(', ')}]`,
      `pending_updates=${webhookInfo.pending_update_count}`,
      'secret_token=sent',
    ].join(' '),
  );
}

void main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Failed to set and verify webhook: ${message}`);
  process.exitCode = 1;
});
