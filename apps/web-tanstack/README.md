# web-tanstack

Minimal [TanStack Start](https://tanstack.com/start) sample in this monorepo (Nitro Node preset, port **3000**).

## Local dev (host Node)

From the repository root:

```bash
pnpm --filter web-tanstack dev
```

## Docker Compose (profiles required)

Build context is always the **monorepo root** (see [`.dockerignore`](/.dockerignore)). Images follow [pnpm’s Docker guidance](https://pnpm.io/docker) (BuildKit store cache mount, `store-dir` `/pnpm/store`).

**Dev** — bind-mounted repo, named volumes for `node_modules` and pnpm store:

```bash
# from repo root
docker compose -f apps/web-tanstack/docker-compose.yml --profile dev up --build
```

On **first run** (empty volumes), populate deps **inside** the stack (`CI=true` is set in Compose so non-interactive `pnpm` works):

```bash
docker compose -f apps/web-tanstack/docker-compose.yml --profile dev run --rm web-tanstack-dev pnpm install --frozen-lockfile
```

Then start (or restart) **`--profile dev`**. After **lockfile or workspace manifest** changes, rebuild: `docker compose ... build --no-cache` or `up --build`.

Add a package from the host repo:

```bash
docker compose -f apps/web-tanstack/docker-compose.yml --profile dev exec web-tanstack-dev pnpm add <pkg> --filter web-tanstack
```

(or `pnpm add` on the host, then **`run --rm ... pnpm install --frozen-lockfile`** again).

**Prod** — multi-stage image, no bind mounts:

```bash
docker compose -f apps/web-tanstack/docker-compose.yml --profile prod up --build
```

Plain **`docker compose up`** (no profile) starts **nothing** by design.

From **`apps/web-tanstack/`**:

```bash
docker compose --profile dev up --build
docker compose --profile prod up --build
```

## Production build (host)

```bash
pnpm --filter web-tanstack build
node apps/web-tanstack/.output/server/index.mjs
```

There is no root `start` script for this package so `pnpm run start` at the monorepo root keeps targeting only the Next.js app (`web`).

See also: [TanStack Start — Node.js / Docker](https://tanstack.com/start/v0/docs/framework/react/guide/hosting#nodejs--docker).
