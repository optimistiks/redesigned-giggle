import { expect, test } from '@playwright/test';

test('homepage loads successfully', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/Your Application Title Goes Here/);
  await expect(
    page.getByRole('heading', { name: 'Features', exact: true }),
  ).toBeVisible();
});
