# web

## 0.3.2

### Patch Changes

- a533e8f: Consolidate FSD and eslint-plugin-boundaries guidance in root AGENTS.md; keep framework-specific boundary details in each app’s nested AGENTS.md.
- b0e6cfa: Compose: loopback-only web port, restart policies, web **`curl`** healthchecks (image installs **`curl`**), and header note for rebuild after dependency changes. Production image copies the pnpm workspace from the build stage and runs **`pnpm --filter web-tanstack run db:migrate && pnpm --filter web-tanstack run start`** under **`USER node`** with **`bash`**; **`web-tanstack`** exposes **`start`** for Nitro. Root **`package.json`** **`start`** script is **`turbo run start --filter=web`** so it does not launch **`web-tanstack`** alongside Next. Restore **`db:seed`** / **`drizzle-seed`**. Document prod vs dev migration behavior and compose override port example.

## 0.3.1

### Patch Changes

- 5d2c227: Refactor agent docs: root AGENTS.md for monorepo-wide rules; add nested AGENTS.md under apps/web and apps/web-tanstack.
- 5d2c227: Document Vitest three-project layout (unit, integration, browser) in root AGENTS.md for all apps.
- f35f83a: Add Cursor Cloud specific instructions to root AGENTS.md documenting environment bootstrap, service startup caveats, and testing gotchas for cloud agents.
- b5cf4e9: Remove the `/stream` bot PoC and related grammY plugins (`@grammyjs/stream`, `@grammyjs/auto-retry`).
- e40e813: Add `/stream` PoC using `@grammyjs/stream` and `@grammyjs/auto-retry` (plain text streaming per grammY stream plugin quickstart).

## 0.3.0

### Minor Changes

- ee0d500: Add grammY lazy session PoC with Postgres storage: per-chat `lastMessageIdByUser` record and reply hint for the previous message id. Sessions use a Drizzle-backed `StorageAdapter` (`grammy_sessions` table); app DB uses `pg` Pool with `attachDatabasePool` for Vercel Fluid. `createBot` is synchronous.
- 3dabfb8: Move shared UI, hooks, Telegram utils, env, constants, DB client/schema, and init-data validation into `src/layers/shared/`. Update imports and Vitest db mock alias; drizzle schema path points to shared db.

### Patch Changes

- 3dabfb8: Move app bootstrap modules to `src/layers/app`: mockEnv, init, i18n, QueryProvider, bot create/register-handlers. Update next-intl plugin path.
- 960ba18: Reaction handlers resolve base emoji for `<tg-emoji>` via `getCustomEmojiStickers` (`Sticker.emoji`), then send HTML messages (`parse_mode: "HTML"`; Premium bot owner). Standard emoji reactions are HTML-escaped for safe names.
- 3dabfb8: Allow optional Telegram init data override via sessionStorage for dev and Playwright; add E2E that signs init data and asserts the home user block.
- 79a5e6b: Add `eslint-plugin-boundaries` to enforce FSD-style layer and slice import rules under `src/layers`, classify `src/app` and `src/instrumentation-client.ts`, and enable `no-unknown-files`, `no-unknown`, and `no-ignored` for stricter architecture checks.
- 3dabfb8: Replace the home page with an RSC shell line and client-side user display backed by `/api/me`, which validates Telegram init data via `@tma.js/init-data-node` and returns the parsed user.
- 3dabfb8: Move grammY bot types and session storage from `src/lib/bot` to `src/layers/shared/bot`.
- 3dabfb8: Extract `getValidatedInitDataUser` (only `@tma.js/init-data-node`); `/api/me` applies `meResponseSchema`. Unit tests: valid, invalid signature, expired.
- 3dabfb8: Add Vitest browser project (Playwright Chromium), extract `InitDataUserDisplay`, and sample `*.browser.test.tsx`. Bump Vitest to 4.1.4 for `@vitest/browser-playwright` alignment.
- 1947606: Add the brainstorming Cursor agent skill from obra/superpowers (`.agents/skills/brainstorming`) and record it in `skills-lock.json`.
- 6de9fd4: Restructure the web app around FSD-style `src/layers` (shared, app, pages, features), consolidate Drizzle tables in `shared/db/schema.ts`, and move bot wiring, grammY middleware slices, and UI shells into layer segments.

## 0.2.0

### Minor Changes

- aca81fd: Persist incoming Telegram message metadata (user, chat, message id, time) to Neon Postgres via Drizzle when the bot handles a message.

### Patch Changes

- 142f466: Add Vercel React, composition, and web design skills; Next.js best practices, cache components, and upgrade skills; Playwright CLI and best practices skills; and Neon Drizzle plus Postgres best practices skills under `.agents/skills/`.
- 38c6da9: Add GitHub Actions workflow for changesets/action on master and set Changesets commit to false for release PRs.
- bed54ec: Add `esbuild` to root `pnpm.onlyBuiltDependencies` so its postinstall runs under pnpm 10 and the `pnpm approve-builds` install warning no longer appears.
- e676371: Run CI-style checks (Vercel dev env pull, format check, lint, build, test, e2e) in the release workflow before the version step.
- 5922db9: Upgrade TypeScript to 6.x and set `compilerOptions.types` to `["node"]` for TS 6 (ambient `@types` are no longer auto-discovered). Bump Next.js to 16.2.x, ESLint to 10.1.x, and patch updates for Turbo, Tailwind, Vite, Vitest, and `@electric-sql/pglite`.
- 61415a9: Make `version-packages` run only `changeset version`; release workflow uses that script so CI validates the Version PR separately.

## 0.1.2

### Patch Changes

- e99278e: Document conventional commits and Changesets workflow in AGENTS.md for agents.

## 0.1.1

### Patch Changes

- Add Changesets for versioning and changelogs, Commitizen for conventional commits, and the conventional-commit agent skill. Remove changeset-conventional-commits (incompatible with private packages).
