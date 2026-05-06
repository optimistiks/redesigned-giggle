import { createFileRoute } from '@tanstack/react-router'

import { FsdDemoShell } from '@/layers/app/fsd-demo/ui/FsdDemoShell'
import { FsdDemoIntro } from '@/layers/pages/fsd-demo/ui/FsdDemoIntro'

export const Route = createFileRoute('/fsd-demo')({
  component: FsdDemoRoute,
})

function FsdDemoRoute() {
  return (
    <main className="page-wrap px-4 py-12">
      <FsdDemoShell>
        <FsdDemoIntro />
      </FsdDemoShell>
    </main>
  )
}
