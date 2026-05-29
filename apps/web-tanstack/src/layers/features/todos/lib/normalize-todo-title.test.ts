import { describe, expect, test } from 'vitest'

import { normalizeTodoTitle } from './normalize-todo-title'

describe('normalizeTodoTitle', () => {
  test('trims and collapses whitespace', () => {
    expect(normalizeTodoTitle('  buy   milk  ')).toBe('buy milk')
  })
})
