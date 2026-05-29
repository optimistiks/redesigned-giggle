import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { desc } from 'drizzle-orm'

import { TodoTitle } from '@/layers/pages/todos/ui/TodoTitle'
import { db } from '@/layers/shared/db/client'
import { todos } from '@/layers/shared/db/schema'

const getTodos = createServerFn({
  method: 'GET',
}).handler(async () => {
  return await db.query.todos.findMany({
    orderBy: [desc(todos.createdAt)],
  })
})

export const Route = createFileRoute('/demo/todos')({
  component: DemoTodos,
  loader: async () => await getTodos(),
})

function DemoTodos() {
  const todoRows = Route.useLoaderData()

  return (
    <main className="page-wrap px-4 py-12">
      <h1 className="text-2xl font-bold text-[var(--sea-ink)]">Todos</h1>
      <ul className="mt-4 space-y-2">
        {todoRows.map((todo) => (
          <li key={todo.id}>
            <TodoTitle title={todo.title} />
          </li>
        ))}
        {todoRows.length === 0 && (
          <li className="text-sm text-[var(--sea-ink-soft)]">No todos yet.</li>
        )}
      </ul>
    </main>
  )
}
