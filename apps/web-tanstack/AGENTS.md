# AGENTS.md — `apps/web-tanstack` (TanStack Start)

Package name: **`web-tanstack`**. Minimal **TanStack Start** sample (Nitro Node preset, **port 3000**).

Also read the **root [`AGENTS.md`](../../AGENTS.md)** for monorepo-wide rules, Changesets, and the shared Skills table.

## Local dev (host)

```bash
pnpm --filter web-tanstack dev
```

Listens on **`0.0.0.0:3000`** for Docker compatibility. Do not run alongside **Next** (`apps/web`) on the same port.

## Docker Compose

Compose is at the **repository root** (`compose.yaml`, project **`redesigned-giggle`**). Build context is the monorepo root; **`Dockerfile`** for this app is **`apps/web-tanstack/Dockerfile`**.

**Dev** uses **named volumes** for **`/repo/node_modules`**, **`/repo/apps/web-tanstack/node_modules`**, and **`/pnpm/store`** (not host bind mounts), so the container **`node`** user owns installs. See **`README.md`** for rebuild / **`down -v`** when dependencies change.

Always pass a **profile** (every service is profile-gated):

```bash
docker compose --profile dev up --build
docker compose --profile prod up --build
```

**Postgres:** **`dev`** and **`prod`** both start **`postgres:17-alpine`** (named volume **`postgres_data`**, host bind **`127.0.0.1:5432`**). Web services use **`127.0.0.1:3000`** on the host (override via **`compose.override.yaml`**). Defaults: user **`postgres`**, password **`web_tanstack_local`**, database **`web_tanstack`** — override via **`POSTGRES_*`** / repo-root **`.env`**. **`DATABASE_URL`** on the web services uses nested Compose interpolation (`${DATABASE_URL:-postgresql://…}`) so you can override the full URL or only **`POSTGRES_*`**. **`prod`** runs **`pnpm --filter web-tanstack run db:migrate && pnpm --filter web-tanstack run start`** on container start (**no seed**). For **`dev`**, run **`pnpm --filter web-tanstack run db:migrate && pnpm --filter web-tanstack run db:seed`** when you want migrate + seed, or **`db:migrate`** alone; see **`README.md`** (Compose → Postgres).

Optional local overrides: **`compose.override.yaml`** (gitignored) next to root **`compose.yaml`** — copy **`compose.override.yaml.example`**. See **`README.md`** in this folder for details.

If Docker fails with iptables / **`DOCKER-ISOLATION-STAGE-*`** when creating networks, follow **root [`AGENTS.md`](../../AGENTS.md) → Docker Compose → Docker daemon recovery (iptables)**.

## Lint / test

- **Lint:** **`eslint .`** (`eslint.config.js`). Root **`pnpm run lint`** runs this package via Turborepo alongside **`web`**.
- **Prettier:** `format` / `format:check`.
- **Vitest:** `pnpm --filter web-tanstack test` — root **`pnpm run test`** includes packages that define `test`.

## Changesets

Changes affecting this package should include a **`.changeset/`** entry with **`"web-tanstack": patch|minor|major`** in the front matter (see root **AGENTS.md**).
