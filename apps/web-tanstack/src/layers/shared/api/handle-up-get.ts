import { eq } from 'drizzle-orm'

import { db } from '@/layers/shared/db/client'
import { todos } from '@/layers/shared/db/schema'

const HEALTHCHECK_TITLE = '__kamal_healthcheck__'

export async function handleUpGet(): Promise<Response> {
  const [inserted] = await db
    .insert(todos)
    .values({ title: HEALTHCHECK_TITLE })
    .returning({ id: todos.id })

  const [row] = await db
    .select({ title: todos.title })
    .from(todos)
    .where(eq(todos.id, inserted.id))

  if (row.title !== HEALTHCHECK_TITLE) {
    return new Response('read failed', { status: 503 })
  }

  await db.delete(todos).where(eq(todos.id, inserted.id))

  return new Response('ok', { status: 200 })
}
