import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig, globalIgnores } from 'eslint/config';
import boundaries from 'eslint-plugin-boundaries';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import eslintConfigPrettier from 'eslint-config-prettier/flat';

const webRoot = path.dirname(fileURLToPath(import.meta.url));

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Playwright artifacts:
    'playwright-report/**',
    'test-results/**',
  ]),
  {
    settings: {
      // Fix for ESLint 10+: eslint-plugin-react uses context.getFilename() (legacy API)
      // which was removed in ESLint 10 flat config. Declaring the version explicitly
      // prevents the plugin from trying to auto-detect it and failing.
      react: { version: '19' },
    },
  },
  {
    plugins: { boundaries },
    settings: {
      'boundaries/root-path': webRoot,
      'boundaries/legacy-templates': false,
      // Include co-located CSS so imports like `./Component.css` resolve as layer files, not
      // as excluded paths (which would trip boundaries/no-ignored).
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
        { type: 'app', pattern: 'src/layers/app/**/*', mode: 'full' },
        // One element per feature slice so same-slice imports are internal (relationship
        // "internal") and skipped with checkInternals: false; cross-slice feature imports
        // are not allowlisted.
        {
          type: 'feature-edit-headsup',
          pattern: 'src/layers/features/edit-headsup',
          mode: 'folder',
        },
        {
          type: 'feature-greeting',
          pattern: 'src/layers/features/greeting',
          mode: 'folder',
        },
        {
          type: 'feature-me',
          pattern: 'src/layers/features/me',
          mode: 'folder',
        },
        {
          type: 'feature-member-status',
          pattern: 'src/layers/features/member-status',
          mode: 'folder',
        },
        {
          type: 'feature-track-reactions',
          pattern: 'src/layers/features/track-reactions',
          mode: 'folder',
        },
        {
          type: 'page-home',
          pattern: 'src/layers/pages/home',
          mode: 'folder',
        },
        {
          type: 'page-init-data',
          pattern: 'src/layers/pages/init-data',
          mode: 'folder',
        },
        {
          type: 'page-launch-params',
          pattern: 'src/layers/pages/launch-params',
          mode: 'folder',
        },
        {
          type: 'page-theme-params',
          pattern: 'src/layers/pages/theme-params',
          mode: 'folder',
        },
        {
          type: 'page-ton-connect',
          pattern: 'src/layers/pages/ton-connect',
          mode: 'folder',
        },
        { type: 'shared', pattern: 'src/layers/shared/**/*', mode: 'full' },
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
              // default: "disallow" blocks app/pages/features; only shared→shared is allowlisted.
              allow: { to: { type: 'shared' } },
            },
            {
              from: { type: 'feature-*' },
              allow: { to: { type: 'shared' } },
            },
            {
              from: { type: 'page-*' },
              allow: { to: { type: ['shared', 'feature-*'] } },
            },
            {
              from: { type: 'app' },
              allow: { to: { type: ['shared', 'feature-*', 'app'] } },
            },
            {
              from: { type: 'nextjs-app' },
              allow: {
                to: { type: ['shared', 'feature-*', 'page-*', 'app'] },
              },
            },
            {
              from: { type: 'nextjs-instrumentation-client' },
              allow: { to: { type: ['shared', 'feature-*', 'app'] } },
            },
          ],
        },
      ],
      'boundaries/no-unknown-files': 'error',
      'boundaries/no-unknown': 'error',
      'boundaries/no-ignored': 'error',
    },
  },
  // Keep this last to turn off rules that conflict with Prettier.
  eslintConfigPrettier,
]);

export default eslintConfig;
