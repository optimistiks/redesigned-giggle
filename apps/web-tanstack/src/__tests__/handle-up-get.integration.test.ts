import { eq } from 'drizzle-orm'
import { afterEach, describe, expect, test } from 'vitest'

import { handleUpGet } from '@/layers/shared/api/handle-up-get'
import { db } from '@/layers/shared/db/client'
import { todos } from '@/layers/shared/db/schema'

describe('handleUpGet', () => {
  afterEach(async () => {
    await db.delete(todos).where(eq(todos.title, '__kamal_healthcheck__'))
  })

  test('writes, reads, and deletes a healthcheck row', async () => {
    const response = await handleUpGet()

    expect(response.status).toBe(200)
    expect(await response.text()).toBe('ok')

    const rows = await db
      .select()
      .from(todos)
      .where(eq(todos.title, '__kamal_healthcheck__'))

    expect(rows).toHaveLength(0)
  })
})
