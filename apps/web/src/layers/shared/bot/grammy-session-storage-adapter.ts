import { eq } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core/columns/common';
import type { PgDatabase } from 'drizzle-orm/pg-core/db';
import type { PgQueryResultHKT } from 'drizzle-orm/pg-core/session';
import type { AnyPgTable, PgTable } from 'drizzle-orm/pg-core/table';
import type { StorageAdapter } from 'grammy';

import type { SessionData } from '@/layers/shared/bot/bot-types';

/** Every value in `schema` that is a Drizzle table. */
type TablesFromSchema<S extends Record<string, unknown>> = {
  [K in keyof S]: S[K] extends PgTable ? S[K] : never;
}[keyof S];

/** Table must expose `key` and `value` columns (session JSON in `value`). */
type SessionKvTable = PgTable & { key: AnyPgColumn; value: AnyPgColumn };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value != null && typeof value === 'object';
}

function parseStoredSession(json: string): SessionData | undefined {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return undefined;
  }
  if (!isRecord(parsed) || !('lastMessageIdByUser' in parsed)) {
    return undefined;
  }
  const raw = parsed.lastMessageIdByUser;
  if (raw == null || typeof raw !== 'object' || Array.isArray(raw)) {
    return undefined;
  }
  const lastMessageIdByUser: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      return undefined;
    }
    lastMessageIdByUser[k] = v;
  }
  return { lastMessageIdByUser };
}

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
  // Call sites pass `table` with no cast. Drizzle's `.from()` rejects the schema union type — narrow internally only.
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
      return parseStoredSession(raw);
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
