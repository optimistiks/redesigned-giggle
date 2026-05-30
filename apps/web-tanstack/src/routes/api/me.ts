import { createFileRoute } from '@tanstack/react-router'

import { handleMeGet } from '@/layers/features/me/api/handle-me-get'

export const Route = createFileRoute('/api/me')({
  server: {
    handlers: {
      GET: async ({ request }) => handleMeGet(request),
    },
  },
})
