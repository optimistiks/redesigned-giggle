import { createFileRoute } from '@tanstack/react-router'

import { Page } from '@/layers/app/ui/Page'
import { LaunchParamsPage } from '@/layers/pages/launch-params/ui/LaunchParamsPage'

export const Route = createFileRoute('/launch-params')({
  component: LaunchParamsRoute,
})

function LaunchParamsRoute() {
  return (
    <Page>
      <LaunchParamsPage />
    </Page>
  )
}
