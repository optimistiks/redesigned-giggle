import { sign } from '@tma.js/init-data-node'
import { test as base } from '@playwright/test'
import type { Page } from '@playwright/test'

import { DEV_TG_INIT_DATA_SESSION_KEY } from '../src/layers/shared/config/constants'

export const test = base.extend<{ initDataPage: Page }>({
  initDataPage: async ({ page, context }, providePage) => {
    const token = process.env.BOT_TOKEN
    if (!token) {
      throw new Error(
        'BOT_TOKEN is required for init-data E2E (set in env or apps/web-tanstack/.env.local)',
      )
    }

    const raw = sign(
      {
        user: {
          id: 424_242,
          first_name: 'E2EUser',
          last_name: 'Fixture',
        },
      },
      token,
      new Date(),
    )

    await context.addInitScript(
      ({ key, value }: { key: string; value: string }) => {
        sessionStorage.setItem(key, value)
      },
      { key: DEV_TG_INIT_DATA_SESSION_KEY, value: raw },
    )

    await providePage(page)

    for (const p of context.pages()) {
      try {
        await p.evaluate(
          (key) => sessionStorage.removeItem(key),
          DEV_TG_INIT_DATA_SESSION_KEY,
        )
      } catch {
        // Page may already be closed.
      }
    }
  },
})

export { expect } from '@playwright/test'
