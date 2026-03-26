import type { StorageAdapter } from 'grammy';

/** Neon's `neon()` HTTP query function (one-shot). */
export type NeonHttpSqlClient = {
  query(
    queryWithPlaceholders: string,
    params?: unknown[],
  ): Promise<Record<string, unknown>[]>;
};

export type NeonHttpSessionStorageOptions = {
  tableName?: string;
};

/**
 * grammY StorageAdapter over Neon's HTTP `neon()` client (one-shot queries, no pool).
 * Ensures the sessions table on first use (same shape as @grammyjs/storage-psql).
 */
export function neonHttpSessionStorage<T>(
  sql: NeonHttpSqlClient,
  options: NeonHttpSessionStorageOptions = {},
): StorageAdapter<T> {
  const tableName = options.tableName ?? 'grammy_sessions';
  const quotedTable = `"${tableName.replace(/"/g, '""')}"`;

  let ensureTable: Promise<void> | undefined;

  function ensureSessionsTable(): Promise<void> {
    if (ensureTable === undefined) {
      ensureTable = (async () => {
        await sql.query(
          `CREATE TABLE IF NOT EXISTS ${quotedTable} (
            "key" VARCHAR NOT NULL,
            "value" TEXT
          )`,
        );
        await sql.query(
          `CREATE UNIQUE INDEX IF NOT EXISTS IDX_${tableName.replace(/[^a-zA-Z0-9_]/g, '_')} ON ${quotedTable} ("key")`,
        );
      })();
    }
    return ensureTable;
  }

  return {
    read: async (key: string) => {
      await ensureSessionsTable();
      const rows = await sql.query(
        `SELECT value FROM ${quotedTable} WHERE key = $1`,
        [key],
      );
      const row = rows[0] as { value: string } | undefined;
      if (row === undefined) {
        return undefined;
      }
      return JSON.parse(row.value) as T;
    },

    write: async (key: string, value: T) => {
      await ensureSessionsTable();
      await sql.query(
        `INSERT INTO ${quotedTable} (key, value) VALUES ($1, $2)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
        [key, JSON.stringify(value)],
      );
    },

    delete: async (key: string) => {
      await ensureSessionsTable();
      await sql.query(`DELETE FROM ${quotedTable} WHERE key = $1`, [key]);
    },
  };
}
