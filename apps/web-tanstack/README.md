# web-tanstack

Minimal [TanStack Start](https://tanstack.com/start) sample in this monorepo (Nitro Node preset, port **3000**).

## Local dev (host Node)

From the repository root:

```bash
pnpm --filter web-tanstack dev
```

## Docker Compose (default = dev)

Build context is the **monorepo root** (see [`.dockerignore`](/.dockerignore)). Images follow [pnpm’s Docker guidance](https://pnpm.io/docker) (BuildKit store cache, `store-dir` `/pnpm/store`).

**Dev** runs with the repo **bind-mounted** at `/repo` and named volumes for **`node_modules`** and the **pnpm store**. On each start it runs **`pnpm install --frozen-lockfile`** against the mounted lockfile, then **`pnpm --filter web-tanstack dev`** (no extra steps). The **development** image pre-creates **`/repo/node_modules`** and **`/pnpm/store`** and **`chown`s them to `node`** so **empty** named volumes can pick up the same ownership (same **`USER node`** as production).

From the **repository root**:

```bash
docker compose -f apps/web-tanstack/docker-compose.yml up --build
```

After **Dockerfile** or image changes, or when you want a clean image rebuild:

```bash
docker compose -f apps/web-tanstack/docker-compose.yml up --build --force-recreate
```

If you only pulled **lockfile / package.json** changes, a normal **`up`** (or restart) is enough—the entrypoint **`pnpm install`** runs again automatically.

With a **Dev Container** or **attached IDE**, open a terminal **in the container** (cwd `/repo`) and use **`pnpm`** as usual, for example:

```bash
pnpm add -D some-pkg --filter web-tanstack
```

**Prod** (no bind mounts):

```bash
docker compose -f apps/web-tanstack/docker-compose.yml --profile prod up --build
```

From **`apps/web-tanstack/`**:

```bash
docker compose up --build
docker compose --profile prod up --build
```

## Production build (host)

```bash
pnpm --filter web-tanstack build
node apps/web-tanstack/.output/server/index.mjs
```

There is no root `start` script for this package so `pnpm run start` at the monorepo root keeps targeting only the Next.js app (`web`).

See also: [TanStack Start — Node.js / Docker](https://tanstack.com/start/v0/docs/framework/react/guide/hosting#nodejs--docker).
