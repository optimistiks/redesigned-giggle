# AGENTS.md — `apps/web-tanstack` (TanStack Start)

Package name: **`web-tanstack`**. Minimal **TanStack Start** sample (Nitro Node preset).

Also read the **root [`AGENTS.md`](../../AGENTS.md)** for monorepo-wide rules, Changesets, and the shared Skills table.

## Local dev (host)

Requires **`PORT`** (set **`WEB_APP_PORT`** in root `.env` / `.env.local`, or export **`PORT`**) and **`DOTENV_PRIVATE_KEY`** (from team store / `.env.keys`):

```bash
DOTENV_PRIVATE_KEY=<key> pnpm --filter web-tanstack exec dotenvx run --convention=flow -- pnpm --filter web-tanstack dev
```

`src/layers/shared/env/load-env.ts` runs from **`vite.config.ts`** (and Drizzle scripts). Do not run alongside **Next** (`apps/web`) on the same host port.

Host **`db:migrate`** / **`db:seed`** need **`DATABASE_URL`** (Compose sets this in containers). Example for local Postgres on **`127.0.0.1:5432`**:

```bash
DATABASE_URL=postgresql://postgres:web_tanstack_local@127.0.0.1:5432/web_tanstack \
  DOTENV_PRIVATE_KEY=<key> pnpm --filter web-tanstack exec dotenvx run --convention=flow -- pnpm --filter web-tanstack db:migrate
```

## Docker Compose

Compose is at the **repository root** (`compose.yaml`). Decrypt env, then start a profile:

```bash
export DOTENV_PRIVATE_KEY=<key>
pnpm --filter web-tanstack exec dotenvx run --convention=flow -- sg docker -c \
  'docker compose --profile dev up --build'
pnpm --filter web-tanstack exec dotenvx run --convention=flow -- sg docker -c \
  'docker compose --profile prod up --build'
```

On Cloud Agent VMs, **`sg docker`** is required because **`dotenvx run -- docker compose`** calls `/usr/bin/docker` directly (see root **`AGENTS.md`** → Docker access). On a normal host in the **`docker`** group, omit **`sg docker -c`**.

Required keys are in committed encrypted **`.env`** (see **`.env.example`**). Overrides: gitignored **`.env.local`** or ambient env. **`WEB_APP_PORT`** maps to container **`PORT`**; **`DATABASE_URL`** is built in Compose from **`POSTGRES_*`**.

**`prod`** runs **`db:migrate`** then **`start`** on container start (**no seed**). For **`dev`**, run migrate/seed manually — see **`README.md`**.

If Docker fails with iptables / **`DOCKER-ISOLATION-STAGE-*`**, follow **root [`AGENTS.md`](../../AGENTS.md) → Docker Compose → Docker daemon recovery**.

## Lint / test

- **Lint:** **`eslint .`**. Root **`pnpm run lint`** includes this package via Turborepo.
- **Vitest:** **`pnpm --filter web-tanstack test`**.

## Changesets

Include **`"web-tanstack": patch|minor|major`** in **`.changeset/`** when this package changes.
