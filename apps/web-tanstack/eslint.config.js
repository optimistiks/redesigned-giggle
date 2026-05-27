//  @ts-check

import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { tanstackConfig } from '@tanstack/eslint-config'
import boundaries from 'eslint-plugin-boundaries'

const packageRoot = path.dirname(fileURLToPath(import.meta.url))

/**
 * FSD-style layout under `src/layers` (mirrors `apps/web`):
 * - `pages` and `features` use slices; `app` and `shared` have no slice.
 * - TanStack file routes + router bootstrap match `nextjs-app` import rules.
 * - Legacy `src/components`, `src/integrations`, `src/db` stay importable from
 *   routes / router only so existing starter code keeps passing lint until moved
 *   under `src/layers`.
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
      'src/routes/**/*.{ts,tsx}',
      'src/router.tsx',
      'src/routeTree.gen.ts',
      'src/components/**/*.{ts,tsx}',
      'src/integrations/**/*.{ts,tsx}',
      'src/db/**/*.{ts,tsx}',
      'src/load-env.ts',
      'src/styles.css',
    ],
    'boundaries/ignore': ['src/**/*.test.ts'],
    'boundaries/elements': [
      {
        type: 'tanstack-route-tree',
        pattern: 'src/routeTree.gen.ts',
        mode: 'full',
      },
      { type: 'tanstack-router', pattern: 'src/router.tsx', mode: 'full' },
      { type: 'tanstack-routes', pattern: 'src/routes/**/*', mode: 'full' },
      {
        type: 'legacy-components',
        pattern: 'src/components/**/*',
        mode: 'full',
      },
      {
        type: 'legacy-integrations',
        pattern: 'src/integrations/**/*',
        mode: 'full',
      },
      { type: 'legacy-db', pattern: 'src/db/**/*', mode: 'full' },
      { type: 'bootstrap', pattern: 'src/load-env.ts', mode: 'full' },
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
                type: [
                  'shared',
                  'features',
                  'pages',
                  'app',
                  'legacy-components',
                  'legacy-integrations',
                  'legacy-db',
                  'entry-styles',
                ],
              },
            },
          },
          {
            from: { type: 'tanstack-router' },
            allow: {
              to: { type: ['tanstack-route-tree', 'legacy-integrations'] },
            },
          },
          {
            from: { type: 'tanstack-route-tree' },
            allow: { to: { type: ['tanstack-routes', 'tanstack-router'] } },
          },
          {
            from: { type: 'legacy-components' },
            allow: { to: { type: ['legacy-components'] } },
          },
          {
            from: { type: 'legacy-integrations' },
            allow: {
              to: {
                type: ['legacy-integrations', 'legacy-components', 'legacy-db'],
              },
            },
          },
          {
            from: { type: 'legacy-db' },
            allow: { to: { type: ['legacy-db', 'bootstrap'] } },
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
    ignores: [
      'eslint.config.js',
      'prettier.config.js',
      '.output/**',
      'node_modules/.nitro/**',
    ],
  },
]
