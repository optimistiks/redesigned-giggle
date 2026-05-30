import { expect, test } from './fixtures'

test('home shows validated user from mocked init data', async ({
  initDataPage,
}) => {
  await initDataPage.goto('/')

  await expect(initDataPage.getByText('This is a shell')).toBeVisible({
    timeout: 30_000,
  })
  await expect(
    initDataPage.getByText('This is you:', { exact: false }),
  ).toBeVisible()
  await expect(initDataPage.getByText(/E2EUser/)).toBeVisible()
})
