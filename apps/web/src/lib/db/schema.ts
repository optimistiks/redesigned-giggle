/**
 * Drizzle schema index for `drizzle-kit` and `drizzle({ schema })`.
 */
import { grammySessions } from '@/lib/bot/grammy-session-storage-adapter';
import { incomingTelegramMessages } from '@/features/insert-incoming-telegram-message/schema';

export { grammySessions, incomingTelegramMessages };

export const schema = {
  grammySessions,
  incomingTelegramMessages,
};
