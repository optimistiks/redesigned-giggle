import type { PropsWithChildren } from 'react';
import { getLocale } from 'next-intl/server';

import { AppShell } from '@/layers/app/AppShell';
import { metadata } from '@/layers/app/metadata';

import '@/layers/app/styles';

export { metadata };

export default async function RootLayout({ children }: PropsWithChildren) {
  const locale = await getLocale();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
