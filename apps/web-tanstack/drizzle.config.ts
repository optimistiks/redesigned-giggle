import { config as loadDotenv } from 'dotenv'
import { defineConfig } from 'drizzle-kit'

// Ambient process.env wins; then .env.local; then .env (dotenv default: no override).
loadDotenv({ path: '.env.local' })
loadDotenv()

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
