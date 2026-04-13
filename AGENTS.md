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

| Service            | Command       | Port | Notes                                                                                          |
| ------------------ | ------------- | ---- | ---------------------------------------------------------------------------------------------- |
| Next.js Dev Server | `pnpm run dev` | 3000 | Only required service; runs via Turborepo (`turbo run dev`); Telegram env is mocked in dev mode via `apps/web/src/mockEnv.ts` |

#### Build / Dev / Test

- **Node.js 24** is required (`"engines": { "node": "24.x" }`). Installed as the nvm default by the update script — future agents get it automatically.
- **pnpm** is managed via **corepack** (reads `"packageManager": "pnpm@10.32.0"` from root `package.json`). No global pnpm install needed.
- All scripts (`dev`, `build`, `start`, `lint`, `test`, `test:e2e`, `format`, `format:check`) are run from the workspace root and dispatched via Turborepo.
- **Environment variables**: The update script runs `vercel env pull apps/web/.env.local` using `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` secrets (no `vercel link` needed). It also copies to `.env.test` for Vitest `--mode test`. The `/api/bot` route throws at module load if `BOT_TOKEN` is unset.
- `pnpm run dev` starts the dev server on port 3000. The Telegram SDK environment is automatically mocked in the browser so no Telegram client is needed for local development.
- **Unit / integration / browser tests**: `pnpm run test` runs Vitest (`vitest run --mode test` in `apps/web/`) — **unit** (`*.test.ts`), **integration** (`*.integration.test.ts`), and **browser** (`*.browser.test.ts(x)` with Playwright Chromium via `@vitest/browser-playwright`). Run only browser tests: `pnpm run test:browser`. See `.agents/skills/writing-tests.md` for conventions.
- **E2E tests**: `pnpm run test:e2e` runs Playwright (Mobile Safari / WebKit, **iPhone 12** device profile). Playwright auto-starts the dev server via its `webServer` config. Install browsers with `pnpm --filter web exec playwright install webkit` and host deps with `pnpm --filter web exec playwright install-deps webkit` (or `playwright install --with-deps webkit`).
- **Lint**: `pnpm run lint` runs ESLint 10 with flat config (`apps/web/eslint.config.mjs`).
- **Format**: `pnpm run format:check` / `pnpm run format` runs Prettier.
- The Next.js app lives in `apps/web/`; workspace packages are discovered via `pnpm-workspace.yaml`.

#### Conventional commits

- Humans: **`pnpm commit`** (interactive). Agents: use **`git commit`** with conventional messages—follow **`.agents/skills/conventional-commit/SKILL.md`**.

#### Changesets

- This repo uses [**Changesets**](https://github.com/changesets/changesets) for release notes and semver bumps on **`web`** (`apps/web/`).
- After changes that should appear in the app changelog or trigger a version bump, run **`pnpm changeset`** from the repo root and complete the prompts, **or** add a new markdown file under **`.changeset/`** with the usual front matter (package name + bump type) and a summary body—same as Changesets would generate.
- **Accumulate** changesets on the branch; they remain until release.
- **Do not** run **`pnpm changeset version`**, **`pnpm version-packages`**, or otherwise bump versions or rewrite **`apps/web/CHANGELOG.md`** unless the user **explicitly** asks for a version bump or release. Maintainers trigger that when ready.
