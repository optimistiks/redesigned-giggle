import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { parse } from 'dotenv'

const appRoot = join(dirname(fileURLToPath(import.meta.url)), '..')

function parseEnvFile(path) {
  if (!existsSync(path)) {
    return {}
  }
  return parse(readFileSync(path, 'utf8'))
}

// Precedence (low → high): .env, then .env.local, then existing process.env
// (Kamal / docker run -e). Never overwrite keys already set in the environment.
const merged = {
  ...parseEnvFile(join(appRoot, '.env')),
  ...parseEnvFile(join(appRoot, '.env.local')),
}

for (const [key, value] of Object.entries(merged)) {
  if (process.env[key] === undefined) {
    process.env[key] = value
  }
}

const server = join(appRoot, '.output/server/index.mjs')
const child = spawn(process.execPath, [server], {
  cwd: appRoot,
  env: process.env,
  stdio: 'inherit',
})

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal)
  }
  process.exit(code ?? 1)
})
