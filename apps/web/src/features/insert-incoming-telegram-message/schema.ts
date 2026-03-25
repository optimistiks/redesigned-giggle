import {
  bigint,
  integer,
  pgTable,
  serial,
  timestamp,
} from 'drizzle-orm/pg-core';

export const incomingTelegramMessages = pgTable('incoming_telegram_messages', {
  id: serial('id').primaryKey(),
  userId: bigint('user_id', { mode: 'bigint' }),
  chatId: bigint('chat_id', { mode: 'bigint' }).notNull(),
  messageId: integer('message_id').notNull(),
  messageAt: timestamp('message_at', { withTimezone: true }).notNull(),
});
