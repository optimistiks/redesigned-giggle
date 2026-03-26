import { eq } from 'drizzle-orm';
import { pgTable, text, varchar } from 'drizzle-orm/pg-core';
import type { PgDatabase } from 'drizzle-orm/pg-core/db';
import type { PgQueryResultHKT } from 'drizzle-orm/pg-core/session';
import type { StorageAdapter } from 'grammy';

/**
 * Canonical KV table for grammY session JSON (`key` = session key, `value` = JSON string).
 * Re-export from your Drizzle schema entrypoint so migrations match this shape.
 */
export const grammySessions = pgTable('grammy_sessions', {
  key: varchar('key', { length: 512 }).primaryKey(),
  value: text('value').notNull(),
});

export type GrammySessionsTable = typeof grammySessions;

/**
 * grammY {@link StorageAdapter} using {@link grammySessions} above.
 * No DDL — migrate `grammy_sessions` in your app.
 *
 * Missing row → `undefined` so grammY lazy session runs `initial()`.
 */
export function drizzleSessionStorage<
  TSession,
  TFullSchema extends Record<string, unknown> = Record<string, unknown>,
>(
  db: PgDatabase<PgQueryResultHKT, TFullSchema>,
): StorageAdapter<TSession> {
  const table: GrammySessionsTable = grammySessions;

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
