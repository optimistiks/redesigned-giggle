import { config } from 'dotenv'
import { defineConfig, devices } from '@playwright/test'

config({ path: '.env' })
config({ path: '.env.local' })
config({ path: '.env.test' })

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      BOT_TOKEN: process.env.BOT_TOKEN ?? '',
      BOT_WEBHOOK_SECRET: process.env.BOT_WEBHOOK_SECRET ?? '',
      DATABASE_URL: process.env.DATABASE_URL ?? '',
    },
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: 'chromium' },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
  ],
})
