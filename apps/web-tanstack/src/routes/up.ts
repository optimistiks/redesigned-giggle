import { createFileRoute } from '@tanstack/react-router'

import { handleUpGet } from '@/layers/shared/api/handle-up-get'

export const Route = createFileRoute('/up')({
  server: {
    handlers: {
      GET: async () => handleUpGet(),
    },
  },
})
