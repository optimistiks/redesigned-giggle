import { config as loadDotenv } from 'dotenv'
import { defineConfig } from 'drizzle-kit'

// Ambient process.env wins; then .env.local (Postgres + DATABASE_URL from SOPS).
loadDotenv({ path: '.env.local' })
loadDotenv({ path: '.env' })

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
