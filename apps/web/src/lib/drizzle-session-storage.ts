import { eq } from 'drizzle-orm';
import type { PgDatabase } from 'drizzle-orm/pg-core/db';
import type { PgQueryResultHKT } from 'drizzle-orm/pg-core/session';
import type { StorageAdapter } from 'grammy';

import type { grammySessions } from '@/features/grammy-session-storage/schema';

/**
 * grammY {@link StorageAdapter} backed by a Drizzle table with `key` (PK) and `value` (JSON text).
 * The table must exist (apply migrations); no runtime DDL.
 *
 * For a missing row, `read` returns `undefined` so lazy session can run `initial()` (grammY only treats `undefined` as “no session”, not `null`).
 */
export function drizzleSessionStorage<
  TSession,
  TFullSchema extends Record<string, unknown> = Record<string, unknown>,
>(
  table: typeof grammySessions,
  db: PgDatabase<PgQueryResultHKT, TFullSchema>,
): StorageAdapter<TSession> {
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
      return JSON.parse(row.value) as TSession;
    },

    write: async (key: string, value: TSession) => {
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
