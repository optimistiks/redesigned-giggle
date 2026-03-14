import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import tseslint from 'typescript-eslint'

export default defineConfig([
  ...nextVitals,
  {
    // Override the Babel parser (next/dist/compiled/babel/eslint-parser) for
    // ALL files with @typescript-eslint/parser, which correctly implements
    // the ESLint 10 ScopeManager#addGlobals() API.
    // The Babel parser bundled in Next.js does not implement addGlobals, causing
    // a crash with ESLint 10. Tracked at: https://github.com/vercel/next.js/issues/89764
    languageOptions: {
      parser: tseslint.parser,
    },
    settings: {
      // Explicit version bypasses eslint-plugin-react auto-detection, which calls
      // context.getFilename() — an API removed in ESLint 10.
      react: { version: '19' },
    },
  },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
])
