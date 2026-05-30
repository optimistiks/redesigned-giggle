import { createFileRoute } from '@tanstack/react-router'

import { Page } from '@/layers/app/ui/Page'
import { InitDataPage } from '@/layers/pages/init-data/ui/InitDataPage'

export const Route = createFileRoute('/init-data')({
  component: InitDataRoute,
})

function InitDataRoute() {
  return (
    <Page>
      <InitDataPage />
    </Page>
  )
}
