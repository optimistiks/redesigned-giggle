# web-tanstack

## 0.4.1

### Patch Changes

- 1027289: Replace the custom conventional-commit agent skill with the github/awesome-copilot skill from skills.sh.
- b82ac65: Run `kamal accessory boot all` in the production deploy workflow so new Kamal accessories start on the next CI deploy; document reboot for config changes.
- 02df9a9: Set Kamal accessory data directory owners for Prometheus (65534) and Grafana (472) so TSDB and Grafana data paths are writable.
- efc6b32: Run Prometheus and Grafana Kamal accessories as UID 1000 so bind-mounted data dirs owned by the SSH user are writable.
- 988ca08: Remove filesystem mount-points-exclude from Kamal node_exporter cmd to avoid bash syntax errors over SSH.
- 080ed75: List Grafana provisioning files explicitly for Kamal accessory upload; run deploy on push to master and CI on pull requests only.
- 941fd30: Add mattpocock agent skills for engineering without an issue tracker (tdd, grill-with-docs, diagnose, zoom-out).
- b82ac65: Add Prometheus, Grafana, and node_exporter for local dev compose and Kamal production accessories with a shared host-overview dashboard, 7-day Prometheus TSDB retention, and explicit compose env vars with `--env-file .env --env-file .env.local`.
- 941fd30: Remove issue-tracker-dependent mattpocock agent skills (setup, triage, to-issues, to-prd).
- 67dfc0f: Remove legacy Next.js `apps/web` package, manual Vercel legacy workflows, and root turbo `--filter=!web` exclusions. Replace `nitro-nightly` with the stable `nitro` npm package.

## 0.4.0

### Minor Changes

- 54e1496: Add Kamal production deploy: GHCR image, Postgres accessory, `.env.production.enc`, unified `.sops.yaml`, `GET /up` healthcheck, `.kamal/hooks/pre-deploy` for migrations before boot, CI deploy workflow (`SOPS_AGE_KEY_DEV` / `SOPS_AGE_KEY_PRODUCTION`), and Kamal-injected runtime env (no in-container SOPS).

### Patch Changes

- b5adda2: Run `set-webhook` at the end of the Deploy workflow after Kamal deploy, using the existing sops decrypt for production bot secrets.

  Add explicit `src/server.ts` with production-only `FastResponse`, Nitro `node_cluster` preset for production builds, and `NITRO_CLUSTER_WORKERS` (default 2) in Kamal env.

- 54e1496: Simplify Kamal pre-deploy hook: bash with a single `kamal app exec` migrate, no retries or extra logging.

## 0.3.0

### Minor Changes

- 852d760: Port the Telegram Mini App and grammY bot feature set from `apps/web`: webhook bot handlers, TMA pages, `/api/me`, TON Connect, react-i18next, mock env, Vitest and Playwright coverage.
- 5f89154: Add three-project Vitest setup (unit, PGlite integration, browser), Playwright E2E (Chromium + Mobile Safari), and a `/demo/todos` FSD vertical slice with one passing test per type.

### Patch Changes

- 7e46ae6: Document Docker daemon recovery in root AGENTS.md as explicit step-by-step commands instead of a one-line script.
- f93483d: Remove legacy `apps/web` references from agent docs; document web-tanstack-only bootstrap, root `check`/`lint:fix`, and `--filter=!web`.
- 852d760: Add `BOT_TOKEN` and `BOT_WEBHOOK_SECRET` to SOPS `.env.enc`.
- bde33cd: Add a dependent CI job that runs Playwright E2E tests against a Postgres GitHub Actions service container, with job-level `DATABASE_URL` overriding decrypted env.
- 5f89154: Replace auto-run GitHub workflows with a slim CI job (format, lint, type-check, build) that excludes `apps/web`. Previous workflows moved to `.github/workflows/legacy/` and are manual-only.
- 7e46ae6: Add Commitlint with Husky commit-msg hook and CI validation for conventional commits on pull requests and pushes to master.
- bde33cd: Install nektos/act in the Cursor Cloud Agent image for local GitHub Actions workflow testing.
- 3bc705b: Add Husky and lint-staged at the repo root with per-package lint-staged configs to run Prettier and ESLint on staged files before commit.
- f8cf04e: Restore the Changesets release workflow on master (Version Packages PR only, no npm publish), ignore Version Packages commits in commitlint, ensure the Husky pre-commit hook is executable, and run `pnpm prepare` in Cloud Agent install so commit hooks are active before agents commit.
- abc27af: Pass `SOPS_AGE_KEY` and `SOPS_AGE_KEY_FILE` through Turbo for `env:decrypt` so CI and local decrypt work when invoked via `pnpm run env:decrypt`. Install `age` and `sops` in the Cursor Cloud Agent image (`.cursor/Dockerfile`). Bump Cursor env cache-bust markers to v23.
- bb96de1: Add production Docker entrypoint: decrypt `.env.enc` to `.env.local` at container start (requires `SOPS_AGE_KEY`), merge with committed `.env`, and preserve Kamal / `docker run -e` overrides. Fix app WORKDIR ownership so the `node` user can write `.env.local`. Move Postgres config into `.env.enc`; `.env` keeps `PORT` only.
- b74c255: Inline dotenv (`.env` + `.env.local`) in Drizzle config and db-seed only; gitignore ephemeral `secrets.env`.
- b74c255: Add SOPS/age secrets for local dev: committed public `.env`, encrypted `.env.enc`, `env:decrypt` to `.env.local`, Vite env chain for tooling, Compose dual `env_file`, and CI decrypt plus Vitest.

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
