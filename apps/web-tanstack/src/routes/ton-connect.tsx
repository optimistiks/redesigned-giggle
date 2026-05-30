import { createFileRoute } from '@tanstack/react-router'

import { Page } from '@/layers/app/ui/Page'
import { TonConnectPage } from '@/layers/pages/ton-connect/ui/TonConnectPage'

export const Route = createFileRoute('/ton-connect')({
  component: TonConnectRoute,
})

function TonConnectRoute() {
  return (
    <Page>
      <TonConnectPage />
    </Page>
  )
}
