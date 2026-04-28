# AGENTS.md

Behavioral guidelines (from [andrej-karpathy-skills](https://github.com/forrestchang/andrej-karpathy-skills)) merged with **project-specific** instructions for this repository.

**Tradeoff:** The behavioral section biases toward caution over speed. For trivial tasks, use judgment.

## Behavioral guidelines

### 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:

- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them — don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

### 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

### 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:

- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it — don't delete it.

When your changes create orphans:

- Remove imports/variables/functions that **your** changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

### 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:

- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:

```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

---

## Project-specific guidelines

### Cursor Cloud / stack

This is a **Telegram Mini Apps** template built with **Next.js 16**, **TypeScript**, **pnpm**, and **Turborepo**. The repository is structured as a Turborepo monorepo with the Next.js app located in `apps/web/`. It uses **Neon Postgres** via **Drizzle ORM** with **`pg` + `attachDatabasePool` from `@vercel/functions`** (Vercel Fluid-friendly TCP pooling per [Neon’s Vercel guide](https://neon.com/docs/guides/vercel-connection-methods)) and **grammY** for the Telegram bot webhook.

#### Services

| Service               | Command                            | Port | Notes                                                                                                                                                                                                 |
| --------------------- | ---------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js Dev Server    | `pnpm run dev`                     | 3000 | Runs via Turborepo (`turbo run dev`); Telegram env is mocked in dev mode via `apps/web/src/mockEnv.ts`                                                                                                |
| TanStack Start sample | `pnpm --filter web-tanstack dev`   | 3000 | `apps/web-tanstack/`; do not run alongside Next on the same port. Docker from repo root: `docker compose -f apps/web-tanstack/docker-compose.yml up --build`                                         |

#### Build / Dev / Test

- **Node.js 24** is required (`"engines": { "node": "24.x" }`). Installed as the nvm default by the update script — future agents get it automatically.
- **pnpm** is managed via **corepack** (reads `"packageManager": "pnpm@10.32.0"` from root `package.json`). No global pnpm install needed.
- All scripts (`dev`, `build`, `start`, `lint`, `test`, `test:e2e`, `format`, `format:check`) are run from the workspace root and dispatched via Turborepo.
- **Environment variables**: The update script runs `vercel env pull apps/web/.env.local` using `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` secrets (no `vercel link` needed). It also copies to `.env.test` for Vitest `--mode test`. The `/api/bot` route throws at module load if `BOT_TOKEN` is unset.
- `pnpm run dev` starts the dev server on port 3000. The Telegram SDK environment is automatically mocked in the browser so no Telegram client is needed for local development.
- **Testing** (Vitest + Playwright): see **Testing** below.
- **Lint**: `pnpm run lint` runs ESLint 10 with flat config (`apps/web/eslint.config.mjs`).
- **Format**: `pnpm run format:check` / `pnpm run format` runs Prettier.
- The Next.js app lives in `apps/web/`; workspace packages are discovered via `pnpm-workspace.yaml`.

#### Testing

All automated tests for the app are configured under **`apps/web/`**. Conventions and commands are also summarized in **`.agents/skills/writing-tests.md`**.

**Vitest** (`apps/web/vitest.config.ts`) uses **three projects** (single `vitest run --mode test`; env from `loadEnv` / `.env.test`):

| Project         | File pattern                                    | Runner                                                   | Purpose                                                                               |
| --------------- | ----------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **unit**        | `**/*.test.ts` (excludes integration & browser) | Node                                                     | Fast isolated tests (e.g. bot handlers, pure logic).                                  |
| **integration** | `**/*.integration.test.ts`                      | Node                                                     | Broader wiring (e.g. DB / PGlite).                                                    |
| **browser**     | `**/*.browser.test.ts`, `**/*.browser.test.tsx` | Playwright **Chromium** via `@vitest/browser-playwright` | Real DOM; use `vitest-browser-react` + `vitest/browser` locators. Headless in config. |

- **Root:** `pnpm run test` → all three Vitest projects.
- **Browser only:** `pnpm run test:browser` → `--project browser`.
- **Playwright browsers for Vitest browser mode:** Chromium (and system deps) must be installed before Vitest browser tests run — e.g. `pnpm --filter web exec playwright install chromium` or `playwright install --with-deps chromium`. **CI** installs **chromium** and **webkit** before `pnpm run test` so Vitest browser + later E2E both work.

**E2E** (separate from Vitest):

- **Tool:** Playwright, **`apps/web/playwright.config.ts`**.
- **Specs:** `apps/web/e2e/**/*.spec.ts`.
- **Project:** one **Mobile Safari** profile — `devices['iPhone 12']` (WebKit).
- **Command:** `pnpm run test:e2e` — starts **`pnpm dev`** via `webServer`, loads `.env.local` / `.env.test` in config for secrets like `BOT_TOKEN`.
- **Browsers:** WebKit for E2E; install e.g. `pnpm --filter web exec playwright install --with-deps webkit` (CI also installs chromium for Vitest as above).

#### Architecture (FSD)

The app uses **Feature-Sliced Design** under `apps/web/src/layers/` with `eslint-plugin-boundaries` enforcing import rules:

- **Layers** (bottom → top): `shared` → `features` → `pages` → `app` → `nextjs-app` (Next.js `src/app/`)
- A layer may only import from itself or layers **below** it.
- `features` and `pages` are sliced — cross-slice imports within the same layer are forbidden.
- `shared` has no slices; `app` has no slices.
- Tests (`__tests__/`, `*.test.ts`, `*.browser.test.ts`, `*.integration.test.ts`) are excluded from boundary checks.

#### Conventional commits

- Humans: **`pnpm commit`** (interactive). Agents: use **`git commit`** with conventional messages—follow **`.agents/skills/conventional-commit/SKILL.md`**.

#### Changesets

- This repo uses [**Changesets**](https://github.com/changesets/changesets) for release notes and semver bumps on **`web`** (`apps/web/`) and **`web-tanstack`** (`apps/web-tanstack/`).
- **You MUST add a changeset** for any code change that affects `apps/web/` or `apps/web-tanstack/` (features, fixes, refactors). Add one by creating a markdown file under **`.changeset/`** with front matter (`"web": patch|minor|major` and/or `"web-tanstack": patch|minor|major`) and a one-line summary, or run `pnpm changeset` interactively.
- **Accumulate** changesets on the branch; they remain until release.
- **Do not** run **`pnpm changeset version`**, **`pnpm version-packages`**, or otherwise bump versions or rewrite **`apps/web/CHANGELOG.md`** unless the user **explicitly** asks for a version bump or release. Maintainers trigger that when ready.

#### Before completing any task

After implementation is done, **you MUST run these checks and fix any failures before pushing**:

```
pnpm run format          # auto-fix formatting
pnpm run lint            # ESLint
pnpm run build           # production build
pnpm run test            # Vitest (unit + integration + browser)
pnpm run test:e2e        # Playwright E2E
```

Also ensure a **changeset** is included (see above) for any code change to `apps/web/`.

## Skills

The table below lists **every** installed skill under **`.agents/skills/`** (each top-level folder with `SKILL.md`, plus **`writing-tests.md`**). When you add or remove a skill there, update this table so agents stay in sync.

| Skill file                                                    | When to use                                                                                                                                                      |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.agents/skills/writing-tests.md`                             | Writing or modifying any automated test in this repository                                                                                                       |
| `.agents/skills/brainstorming/SKILL.md`                       | Before any creative work — exploring intent, requirements, and design                                                                                            |
| `.agents/skills/conventional-commit/SKILL.md`                 | Conventional commit message format and examples                                                                                                                  |
| `.agents/skills/find-skills/SKILL.md`                         | Discovering available agent skills                                                                                                                               |
| `.agents/skills/grill-me/SKILL.md`                            | Stress-testing a plan or design — interview the user one question at a time until shared understanding; use when the user asks to be grilled or to harden a plan |
| `.agents/skills/design-an-interface/SKILL.md`                 | Exploring multiple radically different API or module interface designs (“design it twice”)                                                                       |
| `.agents/skills/docker-compose-orchestration/SKILL.md`        | Docker Compose: multi-service stacks, networking, volumes, health checks, dev/staging/prod orchestration                                                       |
| `.agents/skills/docker-expert/SKILL.md`                       | Docker: optimization, security hardening, multi-stage builds, orchestration patterns, production deployment                                                      |
| `.agents/skills/multi-stage-dockerfile/SKILL.md`              | Efficient multi-stage Dockerfiles — smaller images, layer caching, security, language/framework patterns                                                        |
| `.agents/skills/improve-codebase-architecture/SKILL.md`       | Finding architectural improvements and deeper, more testable modules                                                                                             |
| `.agents/skills/neon-drizzle/SKILL.md`                        | Setting up or modifying Drizzle ORM with Neon database                                                                                                           |
| `.agents/skills/neon-postgres/SKILL.md`                       | Neon Serverless Postgres guidance, connection methods, CLI, APIs                                                                                                 |
| `.agents/skills/next-best-practices/SKILL.md`                 | Next.js best practices — RSC, data patterns, metadata, error handling                                                                                            |
| `.agents/skills/next-cache-components/SKILL.md`               | Next.js 16 Cache Components — PPR, `use cache`, cacheLife, cacheTag                                                                                              |
| `.agents/skills/next-upgrade/SKILL.md`                        | Upgrading Next.js to a new version                                                                                                                               |
| `.agents/skills/playwright-best-practices/SKILL.md`           | Writing or fixing Playwright tests, Page Object Model, CI config                                                                                                 |
| `.agents/skills/playwright-cli/SKILL.md`                      | Automating browser interactions for testing, screenshots, data extraction                                                                                        |
| `.agents/skills/postgres-best-practices/SKILL.md`             | Postgres schema design, indexing, query optimization, migrations                                                                                                 |
| `.agents/skills/tanstack-integration-best-practices/SKILL.md` | Integrating TanStack Query with Router and Start (SSR, caching coordination, full-stack data flow)                                                               |
| `.agents/skills/tanstack-query-best-practices/SKILL.md`       | TanStack Query: fetching, caching, mutations, and server state in React                                                                                          |
| `.agents/skills/tanstack-router-best-practices/SKILL.md`      | TanStack Router: type-safe routing, loaders, search params, navigation                                                                                           |
| `.agents/skills/tanstack-start-best-practices/SKILL.md`       | TanStack Start: server functions, middleware, SSR, auth, deployment                                                                                              |
| `.agents/skills/tdd/SKILL.md`                                 | Test-driven development (red–green–refactor, integration-style tests)                                                                                            |
| `.agents/skills/to-issues/SKILL.md`                           | Break a plan or PRD into vertical-slice GitHub issues (HITL/AFK tracer bullets)                                                                                  |
| `.agents/skills/to-prd/SKILL.md`                              | Turn existing conversation context into a PRD and file it as a GitHub issue                                                                                      |
| `.agents/skills/turborepo/SKILL.md`                           | Turborepo configuration, task pipelines, caching, CI optimization                                                                                                |
| `.agents/skills/ubiquitous-language/SKILL.md`                 | Building a DDD-style ubiquitous language glossary (writes `UBIQUITOUS_LANGUAGE.md`)                                                                              |
| `.agents/skills/vercel-cli-with-tokens/SKILL.md`              | Deploying or managing Vercel projects with token-based auth                                                                                                      |
| `.agents/skills/vercel-composition-patterns/SKILL.md`         | React composition patterns — refactoring boolean-prop components                                                                                                 |
| `.agents/skills/vercel-react-best-practices/SKILL.md`         | React/Next.js performance optimization from Vercel Engineering                                                                                                   |
| `.agents/skills/web-design-guidelines/SKILL.md`               | UI review, accessibility audit, UX/design best practices                                                                                                         |
