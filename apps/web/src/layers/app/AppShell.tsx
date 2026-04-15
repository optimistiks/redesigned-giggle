import type { PropsWithChildren } from 'react';

import { Root } from '@/components/Root/Root';

import { QueryProvider } from './QueryProvider';
import { I18nProvider } from './i18n/provider';

export async function AppShell({ children }: PropsWithChildren) {
  return (
    <I18nProvider>
      <QueryProvider>
        <Root>{children}</Root>
      </QueryProvider>
    </I18nProvider>
  );
}
