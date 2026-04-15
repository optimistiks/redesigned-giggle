import type { PropsWithChildren } from 'react';

import { Root } from '@/components/Root/Root';

import { I18nProvider } from '@/layers/app/i18n/ui/I18nProvider';

import { QueryProvider } from './QueryProvider';

export async function AppShell({ children }: PropsWithChildren) {
  return (
    <I18nProvider>
      <QueryProvider>
        <Root>{children}</Root>
      </QueryProvider>
    </I18nProvider>
  );
}
