/**
 * Drizzle schema for `drizzle-kit` and `drizzle({ schema })`.
 * @see https://orm.drizzle.team/docs/sql-schema-declaration#schema-in-1-file
 */
import {
  bigint,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';

export const grammySessions = pgTable('grammy_sessions', {
  key: varchar('key', { length: 512 }).primaryKey(),
  value: text('value').notNull(),
});

export const incomingTelegramMessages = pgTable('incoming_telegram_messages', {
  id: serial('id').primaryKey(),
  userId: bigint('user_id', { mode: 'bigint' }),
  chatId: bigint('chat_id', { mode: 'bigint' }).notNull(),
  messageId: integer('message_id').notNull(),
  messageAt: timestamp('message_at', { withTimezone: true }).notNull(),
});

export const schema = {
  grammySessions,
  incomingTelegramMessages,
};
