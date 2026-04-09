import { expect, test } from './fixtures';

test('home shows validated user from mocked init data', async ({
  page,
  withSignedInitData,
}) => {
  void withSignedInitData;

  await page.goto('/');

  await expect(page.getByText('This is a shell')).toBeVisible();
  await expect(page.getByText('This is you:', { exact: false })).toBeVisible();
  await expect(page.getByText(/E2EUser/)).toBeVisible();
});
