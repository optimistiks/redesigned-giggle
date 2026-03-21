/** Test double for `@/lib/env` (avoids `server-only` and real `process.env` in Vitest). */
export const env = {
  BOT_TOKEN: 'test-token',
  BOT_WEBHOOK_SECRET: 'test-webhook-secret',
};
