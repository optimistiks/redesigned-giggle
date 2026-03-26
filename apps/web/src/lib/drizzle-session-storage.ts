import type { AnyColumn, AnyTable } from 'drizzle-orm';
import { sql, type SQL } from 'drizzle-orm';
import type { StorageAdapter } from 'grammy';

/**
 * "AnyTableWithColumns" pattern from
 * https://github.com/drizzle-team/drizzle-orm/discussions/442 — table type that carries `key` / `value` columns.
 */
type SessionKvColumns = {
  key: AnyColumn<{ data: string; notNull: true }>;
  value: AnyColumn<{ data: string; notNull: true }>;
};

type SessionKvPartial = {
  columns: SessionKvColumns;
};

export type SessionKeyValueTable = AnyTable<SessionKvPartial> & SessionKvColumns;

/** Minimal DB surface: anything with `execute` for raw SQL (Drizzle node-postgres, pglite, etc.). */
export type DrizzleSqlExecutor = {
  execute(query: SQL): Promise<unknown>;
};

function rowsFromExecuteResult(result: unknown): Record<string, unknown>[] {
  if (
    result != null &&
    typeof result === 'object' &&
    'rows' in result &&
    Array.isArray((result as { rows: unknown }).rows)
  ) {
    return (result as { rows: Record<string, unknown>[] }).rows;
  }
  return [];
}

/**
 * grammY session storage over Drizzle `sql` + `db.execute`.
 * Table must have columns named **`key`** and **`value`** (identifiers are fixed in SQL).
 */
export function drizzleSessionStorage(
  table: SessionKeyValueTable,
  db: DrizzleSqlExecutor,
): StorageAdapter<unknown> {
  return {
    read: async (key: string) => {
      const result = await db.execute(
        sql`select ${table.value} from ${table} where ${sql.identifier('key')} = ${key} limit 1`,
      );
      const rows = rowsFromExecuteResult(result);
      const row = rows[0];
      if (row == null) {
        return undefined;
      }
      const raw = row.value;
      if (typeof raw !== 'string') {
        return undefined;
      }
      return JSON.parse(raw) as unknown;
    },

    write: async (key: string, value: unknown) => {
      const encoded = JSON.stringify(value);
      await db.execute(
        sql`
          insert into ${table} (${sql.identifier('key')}, ${sql.identifier('value')})
          values (${key}, ${encoded})
          on conflict (${sql.identifier('key')}) do update set ${sql.identifier('value')} = ${encoded}
        `,
      );
    },

    delete: async (key: string) => {
      await db.execute(
        sql`delete from ${table} where ${sql.identifier('key')} = ${key}`,
      );
    },
  };
}
