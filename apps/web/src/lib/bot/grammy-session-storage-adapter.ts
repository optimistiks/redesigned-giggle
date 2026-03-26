import { eq } from 'drizzle-orm';
import { pgTable, text, varchar } from 'drizzle-orm/pg-core';
import type { PgDatabase } from 'drizzle-orm/pg-core/db';
import type { PgQueryResultHKT } from 'drizzle-orm/pg-core/session';
import type { StorageAdapter } from 'grammy';

import type { SessionData } from '@/lib/bot/bot-types';

function isSessionData(value: unknown): value is SessionData {
  if (value == null || typeof value !== 'object') {
    return false;
  }
  if (!('lastMessageIdByUser' in value)) {
    return false;
  }
  const map = Reflect.get(value, 'lastMessageIdByUser');
  return map != null && typeof map === 'object';
}

export const grammySessions = pgTable('grammy_sessions', {
  key: varchar('key', { length: 512 }).primaryKey(),
  value: text('value').notNull(),
});

type GrammyPgDrizzle = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

/**
 * grammY session storage for Postgres (Drizzle). Table DDL is your responsibility (migrations).
 */
export function createGrammySessionStorageAdapter(
  db: GrammyPgDrizzle,
): StorageAdapter<SessionData> {
  const table = grammySessions;

  return {
    read: async (key: string) => {
      const rows = await db
        .select({ value: table.value })
        .from(table)
        .where(eq(table.key, key))
        .limit(1);
      const row = rows[0];
      if (row == null) {
        return undefined;
      }
      const parsed: unknown = JSON.parse(row.value);
      if (!isSessionData(parsed)) {
        return undefined;
      }
      return parsed;
    },

    write: async (key: string, value: SessionData) => {
      const encoded = JSON.stringify(value);
      await db
        .insert(table)
        .values({ key, value: encoded })
        .onConflictDoUpdate({
          target: table.key,
          set: { value: encoded },
        });
    },

    delete: async (key: string) => {
      await db.delete(table).where(eq(table.key, key));
    },
  };
}
