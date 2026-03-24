import { z } from 'zod';

const envSchema = z.object({
  BOT_TOKEN: z.string(),
  BOT_WEBHOOK_SECRET: z.string(),
  DATABASE_URL: z.string().min(1),
});

export const env = envSchema.parse(process.env);
