import { db } from '@/layers/shared/db/client'
import { todos } from '@/layers/shared/db/schema'
import { normalizeTodoTitle } from '@/layers/shared/lib/normalize-todo-title'

export type InsertTodoInput = {
  title: string
}

export async function insertTodo(input: InsertTodoInput) {
  const title = normalizeTodoTitle(input.title)

  await db.insert(todos).values({ title })

  return { title }
}
