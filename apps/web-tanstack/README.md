# web-tanstack

Minimal [TanStack Start](https://tanstack.com/start) sample in this monorepo (Nitro Node preset).

## Environment (dotenvx)

Secrets live in committed **encrypted** [`.env`](/.env) at the repo root (`POSTGRES_*`, `WEB_APP_PORT`). See [`.env.example`](/.env.example). Private key: **`.env.keys`** (gitignored — get `DOTENV_PRIVATE_KEY` from your team).

Overrides: gitignored **`.env.local`**, or ambient env ([dotenvx precedence](https://dotenvx.com/docs/cli/run-environment-variable-precedence)). Load order: [`dotenvx run --convention=flow`](https://dotenvx.com/docs/cli/run-convention-flow).

## Local dev (host Node)

From the repository root (requires **`DOTENV_PRIVATE_KEY`**; **`PORT`** comes from **`WEB_APP_PORT`** in `.env`):

```bash
DOTENV_PRIVATE_KEY=<key> pnpm --filter web-tanstack exec dotenvx run --convention=flow -- pnpm --filter web-tanstack dev
```

## Docker Compose

Compose: **[`compose.yaml`](/compose.yaml)**. Always decrypt on the host, then pass a profile:

```bash
DOTENV_PRIVATE_KEY=<key> pnpm --filter web-tanstack exec dotenvx run --convention=flow -- docker compose --profile dev up --build
DOTENV_PRIVATE_KEY=<key> pnpm --filter web-tanstack exec dotenvx run --convention=flow -- docker compose --profile prod up --build
```

No defaults in `compose.yaml` — every required variable must come from decrypted `.env` (or overrides). **`WEB_APP_PORT`** is published on **`127.0.0.1`** and passed to the app as **`PORT`**. **`DATABASE_URL`** is assembled in Compose from **`POSTGRES_*`** (not stored in `.env`).

### Postgres (Compose)

Both profiles start **`postgres:17-alpine`** (`postgres_data` volume, host **`127.0.0.1:5432`**).

| Variable (in `.env`) | POC value            |
| -------------------- | -------------------- |
| `POSTGRES_USER`      | `postgres`           |
| `POSTGRES_PASSWORD`  | `web_tanstack_local` |
| `POSTGRES_DB`        | `web_tanstack`       |
| `WEB_APP_PORT`       | `3000`               |

**`prod`:** `db:migrate` then `start` on container start. **`dev`:** migrate/seed manually inside the dev container (`cwd` `/repo`):

```bash
pnpm --filter web-tanstack run db:migrate && pnpm --filter web-tanstack run db:seed
```

### Host DB commands (outside Compose)

Compose injects **`DATABASE_URL`** into containers. On the host, set it explicitly, e.g.:

```bash
DATABASE_URL=postgresql://postgres:web_tanstack_local@127.0.0.1:5432/web_tanstack \
  DOTENV_PRIVATE_KEY=<key> pnpm --filter web-tanstack exec dotenvx run --convention=flow -- pnpm --filter web-tanstack db:migrate
```

Structural edits (ports, UID): gitignored **`compose.override.yaml`** — copy **[`compose.override.yaml.example`](/compose.override.yaml.example)**.

See **[`AGENTS.md`](./AGENTS.md)** and root **[`AGENTS.md`](/AGENTS.md)** for monorepo conventions.
