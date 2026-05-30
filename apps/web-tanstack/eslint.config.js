//  @ts-check

import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { tanstackConfig } from '@tanstack/eslint-config'
import boundaries from 'eslint-plugin-boundaries'

const packageRoot = path.dirname(fileURLToPath(import.meta.url))

/**
 * FSD-style layout under `src/layers`:
 * - `pages` and `features` use slices; `app` and `shared` have no slice.
 * - TanStack file routes + router bootstrap import from FSD layers only.
 * - One-off CLI scripts live under `scripts/` (may import `shared` only).
 */
const fsdBoundaries = {
  plugins: { boundaries },
  settings: {
    'import/resolver': {
      typescript: {
        alwaysTryTypes: true,
        project: path.join(packageRoot, 'tsconfig.json'),
      },
    },
    'boundaries/root-path': packageRoot,
    'boundaries/legacy-templates': false,
    'boundaries/include': [
      'src/layers/**/*.{ts,tsx}',
      'src/layers/**/*.css',
      'src/layers/**/*.json',
      'src/routes/**/*.{ts,tsx}',
      'src/router.tsx',
      'src/routeTree.gen.ts',
      'scripts/**/*.{ts}',
      'src/styles.css',
    ],
    'boundaries/ignore': [
      'src/**/*.test.ts',
      'src/**/*.browser.test.ts',
      'src/**/*.browser.test.tsx',
      'src/**/*.integration.test.ts',
      'src/__tests__/**',
      'e2e/**',
    ],
    'boundaries/elements': [
      {
        type: 'tanstack-route-tree',
        pattern: 'src/routeTree.gen.ts',
        mode: 'full',
      },
      { type: 'tanstack-router', pattern: 'src/router.tsx', mode: 'full' },
      { type: 'tanstack-routes', pattern: 'src/routes/**/*', mode: 'full' },
      { type: 'scripts', pattern: 'scripts/**/*', mode: 'full' },
      { type: 'entry-styles', pattern: 'src/styles.css', mode: 'full' },
      { type: 'app', pattern: 'src/layers/app', mode: 'folder' },
      {
        type: 'features',
        pattern: 'src/layers/features/*/**',
        mode: 'folder',
        capture: ['slice', 'segment', 'file'],
      },
      {
        type: 'pages',
        pattern: 'src/layers/pages/*/**',
        mode: 'folder',
        capture: ['slice', 'segment', 'file'],
      },
      { type: 'shared', pattern: 'src/layers/shared', mode: 'folder' },
    ],
  },
  rules: {
    'boundaries/dependencies': [
      'error',
      {
        default: 'disallow',
        checkUnknownLocals: true,
        rules: [
          { from: { type: 'shared' }, allow: { to: { type: 'shared' } } },
          {
            from: { type: 'features' },
            allow: {
              to: [
                { type: 'shared' },
                {
                  type: 'features',
                  captured: { slice: '{{ from.captured.slice }}' },
                },
              ],
            },
          },
          {
            from: { type: 'features' },
            disallow: {
              to: {
                type: 'features',
                captured: { slice: '!{{ from.captured.slice }}' },
              },
            },
          },
          {
            from: { type: 'pages' },
            allow: {
              to: [
                { type: 'shared' },
                { type: 'features' },
                {
                  type: 'pages',
                  captured: { slice: '{{ from.captured.slice }}' },
                },
              ],
            },
          },
          {
            from: { type: 'pages' },
            disallow: {
              to: {
                type: 'pages',
                captured: { slice: '!{{ from.captured.slice }}' },
              },
            },
          },
          {
            from: { type: 'app' },
            allow: { to: { type: ['shared', 'features', 'app'] } },
          },
          {
            from: { type: 'tanstack-routes' },
            allow: {
              to: {
                type: ['shared', 'features', 'pages', 'app', 'entry-styles'],
              },
            },
          },
          {
            from: { type: 'tanstack-router' },
            allow: {
              to: { type: ['tanstack-route-tree', 'app'] },
            },
          },
          {
            from: { type: 'tanstack-route-tree' },
            allow: { to: { type: ['tanstack-routes', 'tanstack-router'] } },
          },
          {
            from: { type: 'scripts' },
            allow: { to: { type: ['shared', 'scripts'] } },
          },
        ],
      },
    ],
    'boundaries/no-unknown-files': 'error',
    'boundaries/no-unknown': 'error',
    'boundaries/no-ignored': 'error',
  },
}

export default [
  ...tanstackConfig,
  {
    rules: {
      'import/no-cycle': 'off',
      'import/order': 'off',
      'sort-imports': 'off',
      '@typescript-eslint/array-type': 'off',
      '@typescript-eslint/require-await': 'off',
      'pnpm/json-enforce-catalog': 'off',
    },
  },
  fsdBoundaries,
  {
    files: [
      'src/layers/shared/hooks/**/*.{ts,tsx}',
      'src/layers/shared/lib/**/*.{ts,tsx}',
      'src/layers/shared/ui/**/*.{ts,tsx}',
      'src/layers/features/greeting/**/*.{ts,tsx}',
      'src/layers/features/track-reactions/**/*.{ts,tsx}',
      'src/layers/features/edit-headsup/**/*.{ts,tsx}',
      'src/layers/features/member-status/**/*.{ts,tsx}',
      'src/layers/features/me/**/*.{ts,tsx}',
      'src/layers/pages/home/**/*.{ts,tsx}',
      'src/layers/pages/init-data/**/*.{ts,tsx}',
      'src/layers/pages/launch-params/**/*.{ts,tsx}',
      'src/layers/pages/theme-params/**/*.{ts,tsx}',
      'src/layers/pages/ton-connect/**/*.{ts,tsx}',
      'src/layers/app/bot/**/*.{ts,tsx}',
      'src/layers/app/lib/mockEnv.ts',
      'src/layers/app/lib/init.ts',
      'src/layers/app/lib/instrumentation-client-init.ts',
      'src/layers/app/ui/Header.tsx',
      'src/layers/app/ui/Footer.tsx',
      'src/layers/app/ui/ThemeToggle.tsx',
      'src/layers/app/ui/Root.tsx',
      'src/layers/app/ui/Page.tsx',
    ],
    rules: {
      '@typescript-eslint/naming-convention': 'off',
      '@typescript-eslint/no-unnecessary-condition': 'off',
      'import/no-duplicates': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'no-shadow': 'off',
    },
  },
  {
    files: [
      'src/layers/shared/bot/**/*.{ts,tsx}',
      'src/__tests__/**/*.{ts,tsx}',
    ],
    rules: {
      '@typescript-eslint/naming-convention': 'off',
      '@typescript-eslint/no-unnecessary-condition': 'off',
    },
  },
  {
    ignores: [
      'eslint.config.js',
      'prettier.config.js',
      '.output/**',
      'node_modules/.nitro/**',
      'src/__tests__/**',
    ],
  },
]
