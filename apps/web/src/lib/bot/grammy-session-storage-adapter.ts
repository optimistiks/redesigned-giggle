import { eq } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core/columns/common';
import type { PgDatabase } from 'drizzle-orm/pg-core/db';
import type { PgQueryResultHKT } from 'drizzle-orm/pg-core/session';
import type { AnyPgTable, PgTable } from 'drizzle-orm/pg-core/table';
import type { StorageAdapter } from 'grammy';

import type { SessionData } from '@/lib/bot/bot-types';

/** Every value in `schema` that is a Drizzle table. */
type TablesFromSchema<S extends Record<string, unknown>> = {
  [K in keyof S]: S[K] extends PgTable ? S[K] : never;
}[keyof S];

/** Table must expose `key` and `value` columns (session JSON in `value`). */
type SessionKvTable = PgTable & { key: AnyPgColumn; value: AnyPgColumn };

/**
 * grammY session storage for Postgres (Drizzle). Define `table` in your app (e.g. `pgTable`) and migrate it.
 * `table` must belong to the same `schema` object used to construct `db`.
 */
export function createGrammySessionStorageAdapter<
  S extends Record<string, unknown>,
  QR extends PgQueryResultHKT,
>(
  db: PgDatabase<QR, S>,
  table: TablesFromSchema<S> & SessionKvTable,
): StorageAdapter<SessionData> {
  // Public `table` stays `TablesFromSchema<S> & SessionKvTable` so callers get schema mismatch errors.
  // Internally Drizzle rejects `.from()` on that union — narrow for query builders only.
  const qtable = table as AnyPgTable;

  return {
    read: async (key: string) => {
      const rows = await db
        .select({ value: table.value })
        .from(qtable)
        .where(eq(table.key, key))
        .limit(1);
      const row = rows[0];
      if (row == null) {
        return undefined;
      }
      const raw = row.value;
      if (typeof raw !== 'string') {
        return undefined;
      }
      // We only ever write SessionData-shaped JSON from this adapter.
      return JSON.parse(raw) as SessionData;
    },

    write: async (key: string, value: SessionData) => {
      const encoded = JSON.stringify(value);
      await db
        .insert(qtable)
        .values({ key, value: encoded })
        .onConflictDoUpdate({
          target: table.key,
          set: { value: encoded },
        });
    },

    delete: async (key: string) => {
      await db.delete(qtable).where(eq(table.key, key));
    },
  };
}
