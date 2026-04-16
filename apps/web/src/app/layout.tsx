import type { PropsWithChildren } from 'react';
import { getLocale } from 'next-intl/server';

import { AppProviders } from '@/layers/app/ui/AppProviders';
import { metadata } from '@/layers/app/config/metadata';

import '@/layers/app/ui/styles';

export { metadata };

export default async function RootLayout({ children }: PropsWithChildren) {
  const locale = await getLocale();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
