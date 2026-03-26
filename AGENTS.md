# AGENTS.md

## Cursor Cloud specific instructions

This is a **Telegram Mini Apps** template built with **Next.js 16**, **TypeScript**, **pnpm**, and **Turborepo**. The repository is structured as a Turborepo monorepo with the Next.js app located in `apps/web/`. It uses **Neon Postgres** via **Drizzle ORM** with **`pg` + `attachDatabasePool` from `@vercel/functions`** (Vercel Fluid-friendly TCP pooling per [Neon’s Vercel guide](https://neon.com/docs/guides/vercel-connection-methods)) and **grammY** for the Telegram bot webhook.

### Services

| Service | Command | Port | Notes |
|---------|---------|------|-------|
| Next.js Dev Server | `pnpm run dev` | 3000 | Only required service; runs via Turborepo (`turbo run dev`); Telegram env is mocked in dev mode via `apps/web/src/mockEnv.ts` |

### Build / Dev / Test

- **Node.js 24** is required (`"engines": { "node": "24.x" }`). Installed as the nvm default by the update script — future agents get it automatically.
- **pnpm** is managed via **corepack** (reads `"packageManager": "pnpm@10.32.0"` from root `package.json`). No global pnpm install needed.
- All scripts (`dev`, `build`, `start`, `lint`, `test`, `test:e2e`, `format`, `format:check`) are run from the workspace root and dispatched via Turborepo.
- **Environment variables**: The update script runs `vercel env pull apps/web/.env.local` using `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` secrets (no `vercel link` needed). It also copies to `.env.test` for Vitest `--mode test`. The `/api/bot` route throws at module load if `BOT_TOKEN` is unset.
- `pnpm run dev` starts the dev server on port 3000. The Telegram SDK environment is automatically mocked in the browser so no Telegram client is needed for local development.
- **Unit tests**: `pnpm run test` runs Vitest (`vitest run --mode test` in `apps/web/`). See `.agents/skills/writing-tests.md` for conventions.
- **E2E tests**: `pnpm run test:e2e` runs Playwright (Chromium only). Playwright auto-starts the dev server via its `webServer` config. Chromium is pre-installed by the update script.
- **Lint**: `pnpm run lint` runs ESLint 10 with flat config (`apps/web/eslint.config.mjs`).
- **Format**: `pnpm run format:check` / `pnpm run format` runs Prettier.
- The Next.js app lives in `apps/web/`; workspace packages are discovered via `pnpm-workspace.yaml`.

### Conventional commits

- Humans: **`pnpm commit`** (interactive). Agents: use **`git commit`** with conventional messages—follow **`.agents/skills/conventional-commit/SKILL.md`**.

### Changesets

- This repo uses [**Changesets**](https://github.com/changesets/changesets) for release notes and semver bumps on **`web`** (`apps/web/`).
- After changes that should appear in the app changelog or trigger a version bump, run **`pnpm changeset`** from the repo root and complete the prompts, **or** add a new markdown file under **`.changeset/`** with the usual front matter (package name + bump type) and a summary body—same as Changesets would generate.
- **Accumulate** changesets on the branch; they remain until release.
- **Do not** run **`pnpm changeset version`**, **`pnpm version-packages`**, or otherwise bump versions or rewrite **`apps/web/CHANGELOG.md`** unless the user **explicitly** asks for a version bump or release. Maintainers trigger that when ready.

## Skills

| Skill file | When to use |
|------------|-------------|
| `.agents/skills/writing-tests.md` | Writing or modifying any automated test in this repository |
| `.agents/skills/conventional-commit/SKILL.md` | Conventional commit message format and examples |
| `.agents/skills/find-skills/SKILL.md` | Discovering available agent skills |
| `.agents/skills/neon-drizzle/SKILL.md` | Setting up or modifying Drizzle ORM with Neon database |
| `.agents/skills/neon-postgres/SKILL.md` | Neon Serverless Postgres guidance, connection methods, CLI, APIs |
| `.agents/skills/next-best-practices/SKILL.md` | Next.js best practices — RSC, data patterns, metadata, error handling |
| `.agents/skills/next-cache-components/SKILL.md` | Next.js 16 Cache Components — PPR, `use cache`, cacheLife, cacheTag |
| `.agents/skills/next-upgrade/SKILL.md` | Upgrading Next.js to a new version |
| `.agents/skills/playwright-best-practices/SKILL.md` | Writing or fixing Playwright tests, Page Object Model, CI config |
| `.agents/skills/playwright-cli/SKILL.md` | Automating browser interactions for testing, screenshots, data extraction |
| `.agents/skills/postgres-best-practices/SKILL.md` | Postgres schema design, indexing, query optimization, migrations |
| `.agents/skills/turborepo/SKILL.md` | Turborepo configuration, task pipelines, caching, CI optimization |
| `.agents/skills/vercel-cli-with-tokens/SKILL.md` | Deploying or managing Vercel projects with token-based auth |
| `.agents/skills/vercel-composition-patterns/SKILL.md` | React composition patterns — refactoring boolean-prop components |
| `.agents/skills/vercel-react-best-practices/SKILL.md` | React/Next.js performance optimization from Vercel Engineering |
| `.agents/skills/web-design-guidelines/SKILL.md` | UI review, accessibility audit, UX/design best practices |
