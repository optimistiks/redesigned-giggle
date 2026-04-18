import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig, globalIgnores } from 'eslint/config';
import boundaries from 'eslint-plugin-boundaries';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import eslintConfigPrettier from 'eslint-config-prettier/flat';

const webRoot = path.dirname(fileURLToPath(import.meta.url));

/**
 * FSD-style layout under `src/layers`:
 * - `pages` and `features` are layers; their child folders are slices; deeper folders are segments.
 * - `app` and `shared` have no slice: child folders are segments (see patterns below).
 *
 * Slice is captured from the path (`capture`) so cross-slice imports can be forbidden with
 * templated selectors (https://www.jsboundaries.dev/docs/setup/selectors/#templating-in-selectors)
 * without listing slice names in this file.
 */
const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'playwright-report/**',
    'test-results/**',
  ]),
  {
    settings: {
      react: { version: '19' },
    },
  },
  {
    plugins: { boundaries },
    settings: {
      'boundaries/root-path': webRoot,
      'boundaries/legacy-templates': false,
      'boundaries/include': ['src/**/*.{ts,tsx}', 'src/**/*.css'],
      'boundaries/ignore': [
        'src/**/__tests__/**',
        'src/**/*.test.ts',
        'src/**/*.browser.test.ts',
        'src/**/*.browser.test.tsx',
        'src/**/*.integration.test.ts',
      ],
      'boundaries/elements': [
        {
          type: 'nextjs-instrumentation-client',
          pattern: 'src/instrumentation-client.ts',
          mode: 'full',
        },
        { type: 'nextjs-app', pattern: 'src/app/**/*', mode: 'full' },
        // No slice under `layers/app`: one element for the whole layer so segment↔segment imports are internal.
        { type: 'app', pattern: 'src/layers/app', mode: 'folder' },
        {
          type: 'features',
          // `*` = slice, `**` = segments under slice (folder mode appends `/**/*` — see elements docs)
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
        // No slice under `layers/shared`: one element for the whole layer.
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
            {
              from: { type: 'shared' },
              allow: { to: { type: 'shared' } },
            },
            // features → shared (entire layer below) OR same-slice features (any segment).
            // Cross-slice features→features is only blocked by the following disallow (different `slice`).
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
            // pages → layers below pages, or same-slice pages (any segment).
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
              from: { type: 'nextjs-app' },
              allow: {
                to: { type: ['shared', 'features', 'pages', 'app'] },
              },
            },
            {
              from: { type: 'nextjs-instrumentation-client' },
              allow: { to: { type: ['shared', 'features', 'app'] } },
            },
          ],
        },
      ],
      'boundaries/no-unknown-files': 'error',
      'boundaries/no-unknown': 'error',
      'boundaries/no-ignored': 'error',
    },
  },
  eslintConfigPrettier,
]);

export default eslintConfig;
