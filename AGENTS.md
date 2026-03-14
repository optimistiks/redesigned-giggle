# AGENTS.md

## Cursor Cloud specific instructions

This is a **Telegram Mini Apps** template built with **Next.js 16**, **TypeScript**, **pnpm**, and **Turborepo**. It is a frontend-only app with no database or backend services. The repository is structured as a Turborepo monorepo with the Next.js app located in `apps/web/`.

### Services

| Service | Command | Port | Notes |
|---------|---------|------|-------|
| Next.js Dev Server | `pnpm run dev` | 3000 | Only required service; runs via Turborepo (`turbo run dev`); Telegram env is mocked in dev mode via `apps/web/src/mockEnv.ts` |

### Known Issues

- **Lint**: `pnpm run lint` runs via Turborepo and ESLint 10 with flat config. It reports pre-existing code errors (mostly `@typescript-eslint/no-explicit-any`) and exits non-zero, but the tooling itself is functional.

### Build / Dev / Test

- All scripts (`dev`, `build`, `start`, `lint`) are run from the workspace root and dispatched via Turborepo.
- **BOT_TOKEN required**: The `/api/bot` route (grammy Telegram bot webhook) throws at module load if `BOT_TOKEN` is unset. For local dev, create `apps/web/.env.local` with `BOT_TOKEN=placeholder_token_for_dev`. Without this, both `build` and `dev` will fail.
- `pnpm run build` produces a production build (`turbo run build`).
- `pnpm run dev` starts the dev server on port 3000 via Turborepo. The Telegram SDK environment is automatically mocked in the browser so no Telegram client is needed for local development.
- `pnpm.onlyBuiltDependencies` in root `package.json` allows `@swc/core`, `sharp`, `@parcel/watcher`, and `unrs-resolver` build scripts to run during install.
- The Next.js app lives in `apps/web/`; workspace packages are discovered via `pnpm-workspace.yaml`.

## Skills

| Skill file | When to use |
|------------|-------------|
| `.agents/skills/writing-tests.md` | Writing or modifying any automated test in this repository |
