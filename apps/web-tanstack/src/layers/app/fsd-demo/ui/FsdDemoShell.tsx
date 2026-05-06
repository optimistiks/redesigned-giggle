import type { ReactNode } from 'react'

import { FsdDemoTag } from '@/layers/features/fsd-demo/ui/FsdDemoTag'

export function FsdDemoShell({ children }: { children: ReactNode }) {
  return (
    <section className="island-shell rounded-2xl p-6 sm:p-8">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <p className="island-kicker m-0">App layer chrome</p>
        <FsdDemoTag />
      </div>
      {children}
    </section>
  )
}
