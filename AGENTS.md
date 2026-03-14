# AGENTS.md

## Cursor Cloud specific instructions

This is a **Telegram Mini Apps** template built with **Next.js 16**, **TypeScript**, and **pnpm**. It is a frontend-only app with no database or backend services.

### Services

| Service | Command | Port | Notes |
|---------|---------|------|-------|
| Next.js Dev Server | `pnpm run dev` | 3000 | Only required service; Telegram env is mocked in dev mode via `src/mockEnv.ts` |

### Known Issues

- **Lint**: The `pnpm run lint` script calls `next lint`, which was removed in Next.js 16. ESLint 9 also requires flat config (`eslint.config.js`) but the repo only has `.eslintrc.json`. Lint is non-functional until the repo migrates its ESLint config.

### Build / Dev / Test

- See `README.md` for standard scripts (`dev`, `build`, `start`, `lint`).
- `pnpm run build` works and produces a production build.
- `pnpm run dev` starts the dev server on port 3000. The Telegram SDK environment is automatically mocked in the browser so no Telegram client is needed for local development.
- `pnpm.onlyBuiltDependencies` in `package.json` allows `@swc/core` and `sharp` build scripts to run during install (required for Next.js).
