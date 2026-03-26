import { eq } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core/columns/common';
import type { PgDatabase } from 'drizzle-orm/pg-core/db';
import type { PgQueryResultHKT } from 'drizzle-orm/pg-core/session';
import type { AnyPgTable } from 'drizzle-orm/pg-core/table';
import type { StorageAdapter } from 'grammy';

/**
 * Structural constraint: a Drizzle PG table with `key` and `value` columns (JSON in `value`).
 * Pass your table (e.g. `grammySessions`); `TTable` is inferred, so you get correct `$inferInsert`
 * without importing this table type into the adapter module from app code.
 */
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
  TTable extends PgSessionKeyValueTable,
  TFullSchema extends Record<string, unknown> = Record<string, unknown>,
>(
  table: TTable,
  db: PgDatabase<PgQueryResultHKT, TFullSchema>,
): StorageAdapter<TSession> {
  // Drizzle's `.from()`/`insert()` need the concrete table type; widening to `TTable extends …`
  // loses it, so we use `AnyPgTable` for query builders only (columns stay typed via `table`).
  const tableRef = table as unknown as AnyPgTable;

  return {
    read: async (key: string) => {
      const rows = await db
        .select({ value: table.value })
        .from(tableRef)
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
        .insert(tableRef)
        .values({ key, value: encoded } as TTable['$inferInsert'])
        .onConflictDoUpdate({
          target: table.key,
          set: { value: encoded } as Partial<TTable['$inferInsert']>,
        });
    },

    delete: async (key: string) => {
      await db.delete(tableRef).where(eq(table.key, key));
    },
  };
}
