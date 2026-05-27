import { config } from '@dotenvx/dotenvx'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = resolve(
  fileURLToPath(new URL('.', import.meta.url)),
  '../../..',
)

config({ convention: 'flow', path: repoRoot })

if (process.env.WEB_APP_PORT && !process.env.PORT) {
  process.env.PORT = process.env.WEB_APP_PORT
}
