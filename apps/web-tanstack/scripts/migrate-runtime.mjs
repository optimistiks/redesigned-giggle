/**
 * Applies SQL migrations from ./drizzle (sibling of ../ from scripts/).
 * Used in production Docker before starting Nitro; devs can run `pnpm run db:migrate:runtime`.
 */
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import pg from 'pg'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const migrationsFolder = path.join(__dirname, '..', 'drizzle')

if (!process.env.DATABASE_URL) {
  console.error('migrate-runtime: DATABASE_URL is required')
  process.exit(1)
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const db = drizzle(pool)

try {
  await migrate(db, { migrationsFolder })
} finally {
  await pool.end()
}
