import { InitDataUserDisplay } from '@/layers/pages/home/ui/InitDataUserDisplay';
import { expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';

test('InitDataUserDisplay renders user JSON', async () => {
  const user = {
    id: 1,
    first_name: 'Browser',
    last_name: 'Test',
  };

  render(<InitDataUserDisplay user={user} />);

  await expect
    .element(page.getByText('This is you:', { exact: false }))
    .toBeInTheDocument();
  await expect.element(page.getByText(/Browser/)).toBeInTheDocument();
});
