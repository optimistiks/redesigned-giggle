import path from 'node:path'
import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'
import devtoolsJson from 'vite-plugin-devtools-json'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

const config = defineConfig(({ mode }) => ({
  resolve: { tsconfigPaths: true },
  ssr: {
    noExternal: ['@telegram-apps/telegram-ui'],
  },
  server: {
    port: Number(process.env.PORT) || 3000,
  },
  plugins: [
    devtoolsJson({ projectRoot: path.resolve(__dirname, '../..') }),
    devtools(),
    nitro({
      preset: mode === 'production' ? 'node_cluster' : undefined,
      rollupConfig: { external: [/^@sentry\//] },
    }),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
}))

export default config
