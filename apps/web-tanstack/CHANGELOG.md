# web-tanstack

## 0.2.0

### Minor Changes

- a4e1db2: Remove dotenvx and root Compose; add app-scoped plain `.env`, host-only dev via root `pnpm dev`, Postgres-only `compose.dev.yaml`, and a production-only Dockerfile (no migrate on start).

### Patch Changes

- 8ccd206: Document Cloud Agent Docker access (`sg docker`, no root `sudo` for Compose) and iptables daemon recovery in AGENTS.md. Preserve env in `.cursor/install.sh` docker wrapper (`sudo -g docker -E`).
- 0e6b2a5: Document no pinned versions in AGENTS.md and related agent docs; point to package.json and config instead.
- 0e6b2a5: Update AGENTS.md for FSD layout, boundaries, and scripts; remove pinned tool versions from agent docs.
- a4e1db2: Require `pnpm run type-check` from the repo root in AGENTS.md pre-push checks.
- 8ccd206: Add dotenvx-encrypted root `.env` for Compose (`POSTGRES_*`, `WEB_APP_PORT`), required interpolation, and in-app `load-env` with `convention=flow`. Document `dotenvx run -- docker compose` workflow.
- 8ccd206: Add `@dotenvx/dotenvx` to root `devDependencies` for `pnpm exec dotenvx` when running Compose from the repo root.
- 8ccd206: Move dotenvx load-env to `src/layers/shared/env`, drop ESLint `bootstrap` type, bind Vite via `server.host` for Compose, and declare `@dotenvx/dotenvx` only in `web-tanstack`.
- 0e6b2a5: Migrate legacy `src/components`, `src/integrations`, and `src/db` into FSD layers (`app`, `shared`) and `scripts/`; remove legacy eslint boundary elements and standardize on `@/` imports.
- 8ccd206: Simplify load-env to app-scoped flow config; use dotenvx on start only; remove start-server wrapper.
- 0e6b2a5: Resync Postgres serial sequences after `db:seed` so inserts work immediately (drizzle-orm#3915).

## 0.1.2

### Patch Changes

- b0e6cfa: Align **AGENTS.md** Docker **`daemon.json`** note with the live config (**`fuse-overlayfs` only**); drop the obsolete **`iptables: false`** claim. Comment out the legacy **`daemon.json`** **tee** in **`.cursor/install.sh`** (original **`iptables: false`** / **`vfs`** block kept as comments); **`daemon.json`** is set in **`.cursor/Dockerfile`**.
- b0e6cfa: Document Docker iptables / `DOCKER-ISOLATION-STAGE-*` recovery for agents in root **AGENTS.md** and cross-reference in **apps/web-tanstack/AGENTS.md**.
- a533e8f: Consolidate FSD and eslint-plugin-boundaries guidance in root AGENTS.md; keep framework-specific boundary details in each app’s nested AGENTS.md.
- b0e6cfa: Use nested Compose interpolation for `DATABASE_URL` so the full URL can be overridden while keeping `POSTGRES_*` defaults; clarify docs (Compose interpolation, not a Compose bug).
- b0e6cfa: Add a Postgres service to root Docker Compose (dev and prod profiles), loopback-only host port, named volume, healthchecks, and `DATABASE_URL` for the TanStack app; document defaults and manual migrations.
- b0e6cfa: Compose: loopback-only web port, restart policies, web **`curl`** healthchecks (image installs **`curl`**), and header note for rebuild after dependency changes. Production image copies the pnpm workspace from the build stage and runs **`pnpm --filter web-tanstack run db:migrate && pnpm --filter web-tanstack run start`** under **`USER node`** with **`bash`**; **`web-tanstack`** exposes **`start`** for Nitro. Root **`package.json`** **`start`** script is **`turbo run start --filter=web`** so it does not launch **`web-tanstack`** alongside Next. Restore **`db:seed`** / **`drizzle-seed`**. Document prod vs dev migration behavior and compose override port example.
- a533e8f: Add FSD-style `src/layers` scaffold with eslint-plugin-boundaries (plus TypeScript import resolver), a `/fsd-demo` vertical slice, and ESLint deps; document architecture in AGENTS.md.

## 0.1.1

### Patch Changes

- 5d2c227: Refactor agent docs: root AGENTS.md for monorepo-wide rules; add nested AGENTS.md under apps/web and apps/web-tanstack.
- 5d2c227: Document Vitest three-project layout (unit, integration, browser) in root AGENTS.md for all apps.
- f35f83a: Add Cursor Cloud specific instructions to root AGENTS.md documenting environment bootstrap, service startup caveats, and testing gotchas for cloud agents.
- 5d2c227: Mount apps/web-tanstack node_modules as a named volume in dev Compose; document volume pattern and refresh steps.
- 5d2c227: Fix dev Docker volume seeding and pnpm cache mount ownership; ignore build output in ESLint; add standalone Vitest config and smoke test; fix Drizzle demo no-shadow.
- 5d2c227: Declare Dockerfile UID/GID defaults once before the first FROM; re-declare per stage without repeating defaults.
- 5d2c227: Add TanStack Start sample app (`apps/web-tanstack`) with Nitro Node build, root `compose.yaml` (project `redesigned-giggle`, `dev` / `prod` profiles, optional `compose.override.yaml`), multi-stage Dockerfile, and monorepo wiring.
