import type { PropsWithChildren } from 'react';
import { getLocale } from 'next-intl/server';

import { AppShell } from '@/layers/app/providers/ui/AppShell';
import { metadata } from '@/layers/app/metadata/config/metadata';

import '@/layers/app/styles/lib/styles';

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
