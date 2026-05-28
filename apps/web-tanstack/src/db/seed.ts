import 'dotenv/config'
import { drizzle } from 'drizzle-orm/node-postgres'
import { reset, seed } from 'drizzle-seed'

import * as schema from './schema.ts'

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required to run db:seed')
}

const db = drizzle(process.env.DATABASE_URL, { schema })

async function main() {
  await reset(db, schema)
  await seed(db, { todos: schema.todos })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
