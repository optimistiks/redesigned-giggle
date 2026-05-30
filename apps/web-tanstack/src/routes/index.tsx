import { createFileRoute } from '@tanstack/react-router'

import { Page } from '@/layers/app/ui/Page'
import { HomePage } from '@/layers/pages/home/ui/HomePage'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return (
    <Page back={false}>
      <HomePage />
    </Page>
  )
}
