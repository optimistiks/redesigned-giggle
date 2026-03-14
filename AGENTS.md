# AGENTS.md

## Cursor Cloud specific instructions

This is a **Telegram Mini Apps** template built with **Next.js 16**, **TypeScript**, **pnpm**, and **Turborepo**. It is a frontend-only app with no database or backend services. The repository is structured as a Turborepo monorepo with the Next.js app located in `apps/web/`.

### Services

| Service | Command | Port | Notes |
|---------|---------|------|-------|
| Next.js Dev Server | `pnpm run dev` | 3000 | Only required service; runs via Turborepo (`turbo run dev`); Telegram env is mocked in dev mode via `apps/web/src/mockEnv.ts` |

### Known Issues

- **Lint**: ESLint peer dependency warnings exist because `eslint-config-next` hasn't declared support for ESLint 10 yet; lint still runs fine via `pnpm run lint` (which calls `turbo run lint`).

### Build / Dev / Test

- All scripts (`dev`, `build`, `start`, `lint`) are run from the workspace root and dispatched via Turborepo.
- `pnpm run build` works and produces a production build (`turbo run build`).
- `pnpm run dev` starts the dev server on port 3000 via Turborepo. The Telegram SDK environment is automatically mocked in the browser so no Telegram client is needed for local development.
- `pnpm.onlyBuiltDependencies` in root `package.json` allows `@swc/core` and `sharp` build scripts to run during install (required for Next.js).
- The Next.js app lives in `apps/web/`; workspace packages are discovered via `pnpm-workspace.yaml`.

## Skills

| Skill file | When to use |
|------------|-------------|
| `.cursor/skills/writing-tests.md` | Writing or modifying any automated test in this repository |
