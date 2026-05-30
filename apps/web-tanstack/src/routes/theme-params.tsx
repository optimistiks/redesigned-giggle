import { createFileRoute } from '@tanstack/react-router'

import { Page } from '@/layers/app/ui/Page'
import { ThemeParamsPage } from '@/layers/pages/theme-params/ui/ThemeParamsPage'

export const Route = createFileRoute('/theme-params')({
  component: ThemeParamsRoute,
})

function ThemeParamsRoute() {
  return (
    <Page>
      <ThemeParamsPage />
    </Page>
  )
}
