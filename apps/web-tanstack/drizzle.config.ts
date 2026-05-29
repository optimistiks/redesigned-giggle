import { defineConfig } from 'drizzle-kit'

import { loadPackageEnv } from './scripts/load-package-env.ts'

loadPackageEnv('development')

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set')
}

export default defineConfig({
  out: './drizzle',
  schema: './src/layers/shared/db/schema.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
})
