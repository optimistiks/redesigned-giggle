import { createFileRoute } from '@tanstack/react-router'

import { handleBotWebhook } from '@/layers/app/bot/bot-webhook'

export const Route = createFileRoute('/api/bot')({
  server: {
    handlers: {
      POST: async ({ request }) => handleBotWebhook(request),
    },
  },
})
