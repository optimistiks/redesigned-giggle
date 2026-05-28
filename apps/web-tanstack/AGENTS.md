# AGENTS.md — `apps/web-tanstack` (TanStack Start)

Package name: **`web-tanstack`**. Minimal **TanStack Start** sample (Nitro Node preset).

Also read the **root [`AGENTS.md`](../../AGENTS.md)** for monorepo-wide rules, Changesets, and the shared Skills table.

## Local dev (host)

From the repository root:

```bash
cp apps/web-tanstack/.env.example apps/web-tanstack/.env
pnpm install
pnpm dev
```

TanStack Start / Vite load **`apps/web-tanstack/.env`** automatically. Required vars: **`PORT`**, **`DATABASE_URL`**, and **`POSTGRES_*`** (for dev Postgres compose). Do not run alongside **Next** (`apps/web`) on the same host port.

### Postgres (optional)

Start a local Postgres container when you need the database:

```bash
cd apps/web-tanstack
docker compose -f compose.dev.yaml up -d
pnpm --filter web-tanstack db:migrate
```

Without Postgres running, **`pnpm dev`** still starts the app; DB calls fail until the container is up.

### DB commands

Drizzle CLI scripts load **`.env`** via **`dotenv`** (`drizzle.config.ts`, `db:seed`):

```bash
pnpm --filter web-tanstack db:migrate
pnpm --filter web-tanstack db:seed
```

## Production Docker image

Production-only **`Dockerfile`** at **`apps/web-tanstack/Dockerfile`**. Build from the **repository root**:

```bash
docker build -f apps/web-tanstack/Dockerfile -t web-tanstack .
```

Runtime expects **`DATABASE_URL`** and **`PORT`** from the container environment (Kamal later). Migrations are **not** run on container start.

## Lint / test

- **Lint:** **`eslint .`**. Root **`pnpm run lint`** includes this package via Turborepo.
- **Vitest:** **`pnpm --filter web-tanstack test`**.

## Changesets

Include **`"web-tanstack": patch|minor|major`** in **`.changeset/`** when this package changes.
