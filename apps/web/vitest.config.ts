import { resolve } from 'path';
import { loadEnv } from 'vite';
import { configDefaults, defineConfig } from 'vitest/config';

const rootDir = __dirname;

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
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
            ],
            environment: 'node',
            env,
            setupFiles: [resolve(rootDir, './src/__tests__/setup-unit.ts')],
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
      ],
    },
    resolve: {
      alias: [
        {
          find: /^@\/lib\/db\/client$/,
          replacement: resolve(rootDir, './src/__tests__/mocks/db-client.ts'),
        },
        {
          find: /^@\/lib\/grammy-storage$/,
          replacement: resolve(
            rootDir,
            './src/__tests__/mocks/grammy-storage.ts',
          ),
        },
        {
          find: '@',
          replacement: resolve(rootDir, './src'),
        },
        {
          find: 'server-only',
          replacement: resolve(rootDir, './src/__tests__/mocks/server-only.ts'),
        },
      ],
    },
  };
});
