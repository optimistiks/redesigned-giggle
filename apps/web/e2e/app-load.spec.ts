import { expect, test } from '@playwright/test';

test('homepage loads successfully', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/Your Application Title Goes Here/);
  await expect(page.getByText('This is a shell')).toBeVisible();
});
