import 'server-only';

import { z } from 'zod';

const envSchema = z.object({
  BOT_TOKEN: z.string().min(1, 'BOT_TOKEN environment variable is not set'),
  BOT_WEBHOOK_SECRET: z
    .string()
    .min(1, 'BOT_WEBHOOK_SECRET environment variable is not set'),
});

export const env = envSchema.parse(process.env);
