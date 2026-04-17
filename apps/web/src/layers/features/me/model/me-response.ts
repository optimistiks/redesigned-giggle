import { z } from 'zod';

const telegramUserSchema = z
  .object({
    id: z.number(),
    first_name: z.string(),
  })
  .passthrough();

export const meResponseSchema = z.object({
  user: telegramUserSchema,
});

export type MeResponse = z.infer<typeof meResponseSchema>;
