# AGENTS.md — `apps/web` (Next.js)

Package name: **`web`**. Telegram Mini Apps template app built with **Next.js 16**, **TypeScript**, **Neon Postgres** via **Drizzle ORM**, **`pg` + `attachDatabasePool` from `@vercel/functions`** (Vercel Fluid-friendly TCP pooling per [Neon’s Vercel guide](https://neon.com/docs/guides/vercel-connection-methods)), and **grammY** for the Telegram bot webhook.

Also read the **root [`AGENTS.md`](../../AGENTS.md)** for monorepo-wide rules, Changesets, and the shared Skills table.

## Dev server

| Command                 | Port | Notes                                                                                                                                                            |
| ----------------------- | ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm run dev`          | 3000 | From repo root; Turborepo runs this package’s `dev`. Telegram SDK env is mocked in the browser via `src/mockEnv.ts` — no Telegram client required for local dev. |
| `pnpm --filter web dev` | 3000 | Same, explicit filter.                                                                                                                                           |

Do not run **Next** and **`web-tanstack`** dev servers on **port 3000** at the same time.

## Environment variables

- The update script runs **`vercel env pull apps/web/.env.local`** using **`VERCEL_TOKEN`**, **`VERCEL_ORG_ID`**, and **`VERCEL_PROJECT_ID`** (no `vercel link` required). It also copies env for Vitest **`--mode test`** (e.g. **`.env.test`**).
- The **`/api/bot`** route throws at module load if **`BOT_TOKEN`** is unset.

## Lint

- **`pnpm run lint`** (from root) runs **`eslint .`** in this package (`eslint.config.mjs`).

## Architecture (FSD + Next.js)

Feature-Sliced Design lives under **`src/layers/`** with **`eslint-plugin-boundaries`**. Full layer stack for this app:

**`shared` → `features` → `pages` → `app` → `nextjs-app`**

- **`nextjs-app`** is the Next.js App Router: **`src/app/`** (route handlers, layouts, RSC boundaries).
- Import rules: a layer may only import from itself or layers **below** it. Tests under `__tests__/` and `*.test.ts` / `*.browser.test.ts` / `*.integration.test.ts` are excluded from boundary checks.

## Testing (Vitest)

All **Vitest** configuration for this repo’s unit / integration / browser projects is in **`vitest.config.ts`** here. Conventions: **`.agents/skills/writing-tests.md`**.

**Vitest** uses **three projects** (single `vitest run --mode test`; env from `loadEnv` / `.env.test`):

| Project         | File pattern                                    | Runner                                                   | Purpose                                                                               |
| --------------- | ----------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **unit**        | `**/*.test.ts` (excludes integration & browser) | Node                                                     | Fast isolated tests (e.g. bot handlers, pure logic).                                  |
| **integration** | `**/*.integration.test.ts`                      | Node                                                     | Broader wiring (e.g. DB / PGlite).                                                    |
| **browser**     | `**/*.browser.test.ts`, `**/*.browser.test.tsx` | Playwright **Chromium** via `@vitest/browser-playwright` | Real DOM; use `vitest-browser-react` + `vitest/browser` locators. Headless in config. |

- **Browser / Playwright install:** Chromium (and system deps) for Vitest browser mode — e.g. `pnpm --filter web exec playwright install chromium` or `playwright install --with-deps chromium`. **CI** installs **chromium** and **webkit** before `pnpm run test` so Vitest browser + E2E both work.

Vitest aliases **`@/layers/shared/db/client`** to **`src/__tests__/mocks/db-client.ts`** in tests (see `vitest.config.ts`).

## E2E (Playwright)

- **Config:** `playwright.config.ts`
- **Specs:** `e2e/**/*.spec.ts`
- **Project:** **Mobile Safari** — `devices['iPhone 12']` (WebKit)
- **Command:** `pnpm run test:e2e` from repo root starts **`pnpm dev`** via `webServer` and loads **`.env.local` / `.env.test`** for secrets (e.g. **`BOT_TOKEN`**).
- **WebKit install:** e.g. `pnpm --filter web exec playwright install --with-deps webkit`

## Changesets

Changes affecting this package should include a **`.changeset/`** entry with **`"web": patch|minor|major`** in the front matter (see root **AGENTS.md**).
