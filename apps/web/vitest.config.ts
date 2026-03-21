import { configDefaults, defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  test: {
    environment: 'node',
    exclude: [...configDefaults.exclude, 'e2e/**'],
  },
  resolve: {
    alias: [
      {
        find: '@/lib/env',
        replacement: resolve(__dirname, './src/__tests__/mocks/env.ts'),
      },
      { find: '@', replacement: resolve(__dirname, './src') },
    ],
  },
});
