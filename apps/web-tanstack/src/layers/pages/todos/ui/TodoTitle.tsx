import { normalizeTodoTitle } from '@/layers/shared/lib/normalize-todo-title'

type TodoTitleProps = {
  title: string
}

export function TodoTitle({ title }: TodoTitleProps) {
  return <span data-testid="todo-title">{normalizeTodoTitle(title)}</span>
}
