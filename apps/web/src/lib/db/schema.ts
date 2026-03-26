/**
 * Drizzle schema index for `drizzle-kit` and `drizzle({ schema })`.
 * Tables are defined in feature modules; this file is the single composition point.
 */
import { grammySessions } from '@/features/grammy-session-storage/schema';
import { incomingTelegramMessages } from '@/features/insert-incoming-telegram-message/schema';

export { grammySessions, incomingTelegramMessages };

export const schema = {
  grammySessions,
  incomingTelegramMessages,
};
