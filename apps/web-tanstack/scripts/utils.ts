import { getTableColumns, getTableName, sql } from 'drizzle-orm'
import type { Table } from 'drizzle-orm'
import type { NodePgDatabase } from 'drizzle-orm/node-postgres'

function getPrimaryKeyColumnName(table: Table) {
  const primaryKeyColumns = Object.values(getTableColumns(table)).filter(
    (column) => column.primary,
  )

  if (primaryKeyColumns.length !== 1) {
    throw new Error(
      `resyncPostgresSerialSequence expects a single-column primary key on ${getTableName(table)}`,
    )
  }

  const [primaryKeyColumn] = primaryKeyColumns
  return primaryKeyColumn.name
}

/**
 * Resync a Postgres serial/identity sequence after drizzle-seed bulk inserts.
 *
 * drizzle-seed does not advance serial sequences, so the next insert can hit
 * duplicate primary key errors until the sequence is corrected.
 *
 * @see https://github.com/drizzle-team/drizzle-orm/issues/3915#issuecomment-2762075363
 */
export async function resyncPostgresSerialSequence(
  db: NodePgDatabase<Record<string, unknown>>,
  table: Table,
) {
  const tableName = getTableName(table)
  const columnName = getPrimaryKeyColumnName(table)

  await db.execute(
    sql.raw(
      `SELECT setval(pg_get_serial_sequence('${tableName}', '${columnName}'), coalesce(max(${columnName}), 0) + 1, false) FROM ${tableName}`,
    ),
  )
}
