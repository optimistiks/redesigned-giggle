import type { PropsWithChildren } from 'react'
import { useEffect, useState } from 'react'

import { initInstrumentationClient } from '@/layers/app/lib/instrumentation-client-init'
import { Root } from '@/layers/app/ui/Root'
import { I18nProvider } from '@/layers/shared/i18n/ui/I18nProvider'

import { QueryProvider } from './QueryProvider'

export function AppProviders({ children }: PropsWithChildren) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    void initInstrumentationClient().then(() => setReady(true))
  }, [])

  if (!ready) {
    return <div className="root__loading">Loading</div>
  }

  return (
    <I18nProvider>
      <QueryProvider>
        <Root>{children}</Root>
      </QueryProvider>
    </I18nProvider>
  )
}
