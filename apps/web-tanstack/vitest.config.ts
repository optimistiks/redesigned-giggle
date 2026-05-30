import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { playwright } from '@vitest/browser-playwright'
import { loadEnv } from 'vite'
import { configDefaults, defineConfig } from 'vitest/config'

const rootDir = __dirname

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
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
            env,
          },
        },
        {
          extends: true,
          test: {
            name: 'integration',
            include: ['**/*.integration.test.ts'],
            exclude: [...configDefaults.exclude, 'e2e/**'],
            environment: 'node',
            env,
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
              headless: true,
              provider: playwright({
                launchOptions: {
                  channel: 'chromium',
                },
              }),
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
          find: 'server-only',
          replacement: resolve(rootDir, './src/__tests__/mocks/server-only.ts'),
        },
        {
          find: '@',
          replacement: resolve(rootDir, './src'),
        },
      ],
    },
  }
})
