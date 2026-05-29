import { TodoTitle } from '@/layers/pages/todos/ui/TodoTitle'
import { expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'

test('TodoTitle renders normalized title', async () => {
  render(<TodoTitle title="  buy   milk  " />)

  await expect
    .element(page.getByTestId('todo-title'))
    .toHaveTextContent('buy milk')
})
