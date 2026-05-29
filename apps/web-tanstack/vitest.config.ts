import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { config as loadEnv } from 'dotenv'
import { playwright } from '@vitest/browser-playwright'
import { configDefaults, defineConfig } from 'vitest/config'

const rootDir = __dirname

loadEnv({ path: resolve(rootDir, '.env'), quiet: true })

export default defineConfig({
  plugins: [react()],
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['**/*.test.ts'],
          exclude: [
            ...configDefaults.exclude,
            'e2e/**',
            '**/*.integration.test.ts',
            '**/*.browser.test.ts',
            '**/*.browser.test.tsx',
          ],
          environment: 'node',
        },
      },
      {
        extends: true,
        test: {
          name: 'integration',
          include: ['**/*.integration.test.ts'],
          exclude: [...configDefaults.exclude, 'e2e/**'],
          environment: 'node',
        },
      },
      {
        extends: true,
        test: {
          name: 'browser',
          include: ['**/*.browser.test.{ts,tsx}'],
          exclude: [...configDefaults.exclude, 'e2e/**'],
          browser: {
            enabled: true,
            provider: playwright(),
            headless: true,
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
  resolve: {
    alias: [
      {
        find: /^@\/layers\/shared\/db\/client$/,
        replacement: resolve(rootDir, './src/__tests__/mocks/db-client.ts'),
      },
      {
        find: '@',
        replacement: resolve(rootDir, './src'),
      },
    ],
  },
})
