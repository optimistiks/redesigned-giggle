import { expect, test } from '@playwright/test'

test('todos demo page loads', async ({ page }) => {
  await page.goto('/demo/todos')

  await expect(page.getByRole('heading', { name: 'Todos' })).toBeVisible()
})
