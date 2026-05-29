# AGENTS.md — `apps/web-tanstack` (TanStack Start)

Package name: **`web-tanstack`**. Minimal **TanStack Start** sample (Nitro Node preset).

Also read the **root [`AGENTS.md`](../../AGENTS.md)** for monorepo-wide rules, Changesets, and FSD layer semantics.

Environment variable reference: **[`README.md`](./README.md)**.

## Local dev (host)

From the repository root:

```bash
cp apps/web-tanstack/.env.example apps/web-tanstack/.env
pnpm install
pnpm dev
```

TanStack Start / Vite load **`apps/web-tanstack/.env`** automatically. Do not run alongside **Next** (`apps/web`) on the same host port (both default to **`PORT=3000`**).

### Postgres (optional)

```bash
cd apps/web-tanstack
docker compose -f compose.dev.yaml up -d
pnpm --filter web-tanstack db:migrate
pnpm --filter web-tanstack db:seed   # optional
```

Without Postgres, **`pnpm dev`** still starts; DB routes fail until the container is up and migrated.

### DB commands

Drizzle CLI and **`db:seed`** load **`.env`** via **`dotenv`** (`drizzle.config.ts`, **`scripts/db-seed.ts`**). Schema: **`src/layers/shared/db/schema.ts`**.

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

Runtime expects **`DATABASE_URL`** and **`PORT`** from the container environment. Migrations are **not** run on container start.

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

Tests (`**/*.test.ts`) are excluded from boundary checks.

Demo vertical slice: **`/fsd-demo`** (`src/layers/*/fsd-demo/`).

## Lint / type-check / test

- **Lint:** **`eslint .`** — root **`pnpm run lint`** includes this package via Turborepo.
- **Type-check:** **`tsc --noEmit`** — root **`pnpm run type-check`**.
- **Vitest:** **`vitest run`** — single smoke test (`src/smoke.test.ts`); not the three-project layout (see root **AGENTS.md**; only **`apps/web`** uses that today).

## Changesets

Include **`"web-tanstack": patch|minor|major`** in **`.changeset/`** when this package changes.
