import { eq } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core/columns/common';
import type { PgDatabase } from 'drizzle-orm/pg-core/db';
import type { PgQueryResultHKT } from 'drizzle-orm/pg-core/session';
import type { AnyPgTable } from 'drizzle-orm/pg-core/table';
import type { StorageAdapter } from 'grammy';

/** A Postgres table with string `key` and `value` columns (JSON in `value`). */
export type PgSessionKeyValueTable = AnyPgTable & {
  key: AnyPgColumn;
  value: AnyPgColumn;
};

/**
 * grammY {@link StorageAdapter} for a Drizzle PG table with `key` (PK) and `value` (JSON text).
 * No DDL — migrate the table in your app.
 *
 * Missing row → `undefined` so grammY lazy session runs `initial()` (only `undefined` means “no session”).
 */
export function drizzleSessionStorage<
  TSession,
  TFullSchema extends Record<string, unknown> = Record<string, unknown>,
>(
  table: PgSessionKeyValueTable,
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
      return JSON.parse(row.value as string) as TSession;
    },

    write: async (key: string, value: TSession) => {
      const encoded = JSON.stringify(value);
      await db
        .insert(table)
        .values({ key, value: encoded } as Record<string, unknown>)
        .onConflictDoUpdate({
          target: table.key,
          set: { value: encoded } as Record<string, unknown>,
        });
    },

    delete: async (key: string) => {
      await db.delete(table).where(eq(table.key, key));
    },
  };
}
