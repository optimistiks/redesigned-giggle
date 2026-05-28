# web-tanstack

Minimal [TanStack Start](https://tanstack.com/start) sample in this monorepo (Nitro Node preset).

## Environment

Copy the example env file before first run:

```bash
cp apps/web-tanstack/.env.example apps/web-tanstack/.env
```

Variables live in gitignored **`apps/web-tanstack/.env`**. See **`.env.example`** for defaults. TanStack Start / Vite load env automatically for **`pnpm dev`**; Drizzle CLI scripts load **`.env`** via **`dotenv`**.

| Variable            | Example                                                                |
| ------------------- | ---------------------------------------------------------------------- |
| `PORT`              | `3000`                                                                 |
| `DATABASE_URL`      | `postgresql://postgres:web_tanstack_local@127.0.0.1:5432/web_tanstack` |
| `POSTGRES_USER`     | `postgres`                                                             |
| `POSTGRES_PASSWORD` | `web_tanstack_local`                                                   |
| `POSTGRES_DB`       | `web_tanstack`                                                         |

## Local dev

From the repository root:

```bash
pnpm install
pnpm dev
```

Root **`pnpm dev`** runs all workspace **`dev`** scripts except legacy **`apps/web`** (Next.js).

## Postgres (dev compose)

Optional local Postgres via **[`compose.dev.yaml`](./compose.dev.yaml)**:

```bash
cd apps/web-tanstack
docker compose -f compose.dev.yaml up -d
pnpm --filter web-tanstack db:migrate
pnpm --filter web-tanstack db:seed   # optional
```

Postgres publishes **`127.0.0.1:5432`**. Stop with **`docker compose -f compose.dev.yaml down`**.

## Production Docker image

Build from the **repository root** (monorepo context):

```bash
docker build -f apps/web-tanstack/Dockerfile -t web-tanstack .
```

Pass **`DATABASE_URL`** and **`PORT`** at runtime. Migrations are not run on container start.

See **[`AGENTS.md`](./AGENTS.md)** and root **[`AGENTS.md`](/AGENTS.md)** for monorepo conventions.
