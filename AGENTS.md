# AGENTS.md

## Cursor Cloud specific instructions

This is a **Telegram Mini Apps** template built with **Next.js 16**, **TypeScript**, **pnpm**, and **Turborepo**. It is a frontend-only app with no database or backend services. The repository is structured as a Turborepo monorepo with the Next.js app located in `apps/web/`.

### Services

| Service | Command | Port | Notes |
|---------|---------|------|-------|
| Next.js Dev Server | `pnpm run dev` | 3000 | Only required service; runs via Turborepo (`turbo run dev`); Telegram env is mocked in dev mode via `apps/web/src/mockEnv.ts` |

### Build / Dev / Test

- **Node.js 24** is required (`"engines": { "node": "24.x" }` in root `package.json`). The update script runs `nvm use 24` to activate it.
- All scripts (`dev`, `build`, `start`, `lint`, `test`, `test:e2e`, `format`, `format:check`) are run from the workspace root and dispatched via Turborepo.
- **Environment variables**: `apps/web/.env.local` is pulled from Vercel by the update script (`vercel env pull`). This provides `BOT_TOKEN` and other secrets. The `/api/bot` route throws at module load if `BOT_TOKEN` is unset.
- `pnpm run dev` starts the dev server on port 3000. The Telegram SDK environment is automatically mocked in the browser so no Telegram client is needed for local development.
- **Unit tests**: `pnpm run test` runs Vitest (`vitest run` in `apps/web/`). See `.agents/skills/writing-tests.md` for conventions.
- **E2E tests**: `pnpm run test:e2e` runs Playwright (Chromium only). Playwright auto-starts the dev server via its `webServer` config. Chromium is pre-installed by the update script (`pnpm --filter web exec playwright install chromium`).
- **Lint**: `pnpm run lint` runs ESLint 10 with flat config (`apps/web/eslint.config.mjs`).
- **Format**: `pnpm run format:check` / `pnpm run format` runs Prettier.
- The Next.js app lives in `apps/web/`; workspace packages are discovered via `pnpm-workspace.yaml`.

## Skills

| Skill file | When to use |
|------------|-------------|
| `.agents/skills/writing-tests.md` | Writing or modifying any automated test in this repository |
