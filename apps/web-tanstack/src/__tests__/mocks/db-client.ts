import { resolve } from 'node:path'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'

import * as schema from '@/layers/shared/db/schema'

const client = new PGlite()
export const db = drizzle({ client, schema })

await migrate(db, {
  migrationsFolder: resolve(process.cwd(), 'drizzle'),
})
