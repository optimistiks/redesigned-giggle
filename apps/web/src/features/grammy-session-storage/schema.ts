import { pgTable, text, varchar } from 'drizzle-orm/pg-core';

export const grammySessions = pgTable('grammy_sessions', {
  key: varchar('key', { length: 512 }).primaryKey(),
  value: text('value').notNull(),
});
