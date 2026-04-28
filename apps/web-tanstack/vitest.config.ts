import { defineConfig } from 'vitest/config'
import viteReact from '@vitejs/plugin-react'

// Keep tests separate from `vite.config.ts` (Nitro + TanStack Start) so Vitest
// does not boot the full app pipeline and hang or mis-resolve React in Node.
export default defineConfig({
  plugins: [viteReact()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
})
