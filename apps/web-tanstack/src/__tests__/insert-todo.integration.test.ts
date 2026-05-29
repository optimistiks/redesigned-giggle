import { eq } from 'drizzle-orm'
import { afterEach, describe, expect, test } from 'vitest'

import { insertTodo } from '@/layers/features/todos'
import { db } from '@/layers/shared/db/client'
import { todos } from '@/layers/shared/db/schema'

describe('insertTodo', () => {
  afterEach(async () => {
    await db.delete(todos)
  })

  test('persists normalized title', async () => {
    await insertTodo({ title: '  buy   milk  ' })

    const rows = await db
      .select()
      .from(todos)
      .where(eq(todos.title, 'buy milk'))

    expect(rows).toHaveLength(1)
    expect(rows[0]?.title).toBe('buy milk')
  })
})
