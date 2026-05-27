import '../layers/shared/env/load-env.ts'

import { drizzle } from 'drizzle-orm/node-postgres'
import { reset, seed } from 'drizzle-seed'

import * as schema from './schema.ts'

const url = process.env.DATABASE_URL
if (!url) {
  throw new Error('DATABASE_URL is required to run db:seed')
}

async function main() {
  const db = drizzle(url, { schema })
  await reset(db, schema)
  await seed(db, { todos: schema.todos })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
