// @ts-check

import { defineConfig, globalIgnores } from 'eslint/config';

/** Ignore non-JS/TS paths when lint-staged passes every staged file to ESLint. */
export default defineConfig([
  globalIgnores([
    '**/*.{md,json,yaml,yml,css,html,svg,sh,ico,png,jpg,jpeg,gif,webp,woff,woff2,txt}',
    'pnpm-lock.yaml',
    '.husky/**',
  ]),
]);
