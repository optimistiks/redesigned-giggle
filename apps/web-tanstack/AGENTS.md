# AGENTS.md — `apps/web-tanstack` (TanStack Start)

Package name: **`web-tanstack`**. **TanStack Start** app with **Telegram Mini App** UI and **grammY** bot webhook (ported from `apps/web`).

Also read the **root [`AGENTS.md`](../../AGENTS.md)** for monorepo-wide rules, Changesets, and FSD layer semantics.

Environment variable reference: **[`README.md`](./README.md)**.

## Local dev (host)

From the repository root:

```bash
pnpm install
pnpm --filter web-tanstack env:decrypt   # requires SOPS_AGE_KEY or SOPS_AGE_KEY_FILE
pnpm dev
```

Committed **`apps/web-tanstack/.env`** holds non-secrets; **`env:decrypt`** writes secrets to gitignored **`.env.local`**. Vite merges the standard env chain (`.env` → `.env.local` → mode files). Dev server uses **`PORT`** from **`.env`** (default **3000**).

### Postgres (optional)

```bash
cd apps/web-tanstack
pnpm env:decrypt
docker compose -f compose.dev.yaml up -d
pnpm --filter web-tanstack db:migrate
pnpm --filter web-tanstack db:seed   # optional
```

Without Postgres, **`pnpm dev`** still starts; DB routes fail until the container is up and migrated.

### DB commands

Drizzle CLI and **`db:seed`** load **`.env`** + **`.env.local`** via inline **`dotenv`** in **`drizzle.config.ts`** / **`scripts/db-seed.ts`**. Schema: **`src/layers/shared/db/schema.ts`**.

```bash
pnpm --filter web-tanstack db:migrate
pnpm --filter web-tanstack db:seed
pnpm --filter web-tanstack db:studio
```

## Production Docker image

**`Dockerfile`** at package root. Build from the **repository root**:

```bash
docker build -f apps/web-tanstack/Dockerfile -t web-tanstack .
```

The production image ships **`.env`**, **`.env.production.enc`**, **`.sops.production.yaml`**, and **`.sops.yaml`** (dev only; **`.env.enc`** is not in the image). At start, **`docker-entrypoint.sh`** decrypts **`.env.production.enc`** with **`sops --config .sops.production.yaml`** → **`.env.local`**, then merges env and runs the Nitro server. **`SOPS_AGE_KEY`** at runtime must be a production age private key (recipients in **`.sops.production.yaml`**). **Kamal** / **`docker run -e`** vars already in the environment win over file values. Local **`env:decrypt`** still targets **`.env.enc`** for dev/CI. Migrations are **not** run on container start.

```bash
docker run --rm -e SOPS_AGE_KEY -p 3000:3000 web-tanstack
# Optional overrides (beat .env / decrypted secrets):
docker run --rm -e SOPS_AGE_KEY -e DATABASE_URL=postgresql://... -p 3000:3000 web-tanstack
```

## Architecture (FSD + TanStack Start)

Shared layer and slice rules: **Architecture (FSD)** in the root **[`AGENTS.md`](../../AGENTS.md)**.

| Area        | Path                                     | Role                                                                |
| ----------- | ---------------------------------------- | ------------------------------------------------------------------- |
| **Layers**  | `src/layers/`                            | FSD product code (`shared`, `features`, `pages`, `app`)             |
| **DB**      | `src/layers/shared/db/`                  | Drizzle **`client.ts`**, **`schema.ts`**                            |
| **Routes**  | `src/routes/**`                          | TanStack file routes (framework shell)                              |
| **Router**  | `src/router.tsx`, `src/routeTree.gen.ts` | Router bootstrap + generated route tree                             |
| **Scripts** | `scripts/`                               | CLI entrypoints outside FSD (e.g. **`db-seed.ts`**, **`utils.ts`**) |
| **Styles**  | `src/styles.css`                         | Global stylesheet (entry asset)                                     |

**Import alias:** **`@/*`** → **`./src/*`** only (`tsconfig.json`; Vite **`resolve.tsconfigPaths`**). Layer imports use **`@/layers/...`**.

**`eslint-plugin-boundaries`** (`eslint.config.js`) adds framework elements on top of the four FSD layers:

- **`tanstack-routes`** → may import **`shared`**, **`features`**, **`pages`**, **`app`**, **`entry-styles`**
- **`tanstack-router`** → may import **`app`**, **`tanstack-route-tree`**
- **`scripts`** → may import **`shared`** and other **`scripts`** (co-located helpers)

Tests (`**/*.test.ts`**, `**/_.browser.test.ts`**, `\*\*/_.browser.test.tsx`**, `**/\*.integration.test.ts`**, `src/__tests__/**`, `e2e/**`) are excluded from boundary checks.

Telegram routes: **`/`**, **`/init-data`**, **`/launch-params`**, **`/theme-params`**, **`/ton-connect`**. API: **`POST /api/bot`**, **`GET /api/me`**. Demo layer code (`todos`, `fsd-demo`) remains under **`src/layers/`** without routes.

Env: dev **`BOT_*`** / **`DATABASE_URL`** in **`.env.enc`**; production in **`.env.production.enc`** (`DATABASE_URL` host **`web-tanstack-db`**). Webhook: **`scripts/set-webhook.ts`** (manual or local). Kamal: **`kamal deploy -d production`**; healthcheck **`GET /up`**.

## Testing (Vitest)

This package implements the **three Vitest projects** (unit / integration / browser) described in the root **[`AGENTS.md`](../../AGENTS.md)**. Config: **`vitest.config.ts`**. Single command: **`vitest run`** (Vitest loads env; run **`env:decrypt`** first for secrets in **`.env.local`**).

**This package only:** Vitest aliases **`@/layers/shared/db/client`** to **`src/__tests__/mocks/db-client.ts`** in tests (PGlite in-memory Postgres for integration tests).

**Browser / Playwright (this package):** `pnpm e2e:install-browsers` or `pnpm e2e:install-browsers --with-deps`.

## E2E (Playwright)

- **Config:** `playwright.config.ts`
- **Specs:** `e2e/**/*.spec.ts`
- **Projects:** **Desktop Chrome** (`channel: 'chromium'` — new headless mode) and **Mobile Safari** (`devices['iPhone 12']`)
- **Command:** `pnpm run e2e` from repo root starts **`pnpm dev`** via `webServer` (requires **`env:decrypt`** + **`DATABASE_URL`** in **`.env.local`** — local: **`compose.dev.yaml`** + **`db:migrate`**).
- **WebKit install:** e.g. `pnpm e2e:install-browsers`

## Lint / type-check

- **Lint:** **`eslint .`** — root **`pnpm run lint`** includes this package via Turborepo.
- **Type-check:** **`tsc --noEmit`** — root **`pnpm run type-check`**.

## Changesets

Include **`"web-tanstack": patch|minor|major`** in **`.changeset/`** when this package changes.
