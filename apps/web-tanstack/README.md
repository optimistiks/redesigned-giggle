# web-tanstack

Minimal [TanStack Start](https://tanstack.com/start) sample in this monorepo (Nitro Node preset, port **3000**).

## Local dev (host Node)

From the repository root:

```bash
pnpm --filter web-tanstack dev
```

## Docker Compose (default = dev)

Build context is the **monorepo root** (see [`.dockerignore`](/.dockerignore)). Images follow [pnpm’s Docker guidance](https://pnpm.io/docker) (BuildKit store cache, `store-dir` `/pnpm/store`). The Dockerfile only copies **`web-tanstack`** workspace manifests into the image for **`pnpm install`**; **`apps/web`** (Next.js) is **not** part of the image layers (it still appears under **`/repo`** in dev via the bind mount if present on disk).

**Dev** image (`development` stage): **`pnpm install`** (not `--frozen-lockfile`) runs at **image build** time; **`turbo`** is installed **globally** in the image (pinned to the repo’s major line). **`CMD`** is **`turbo run dev --filter=web-tanstack`**. **`turbo.json`** is copied with the workspace manifests. **Production** build runs **`turbo run build --filter=web-tanstack`** and still uses **`pnpm install --frozen-lockfile`** in **`build-deps`**.

**UID/GID** for the **`node`** user are set at **image build** via [build args](https://nickjanetakis.com/blog/running-docker-containers-as-a-non-root-user-with-a-custom-uid-and-gid). Committed **[`.env`](./.env)** defaults **`UID=1000`** and **`GID=1000`**. For a different host user, add a gitignored **`.env.local`** next to it (see [`.env.example`](./.env.example)) and use **`./docker-compose.sh`** or **`pnpm docker:up`** so Compose loads **both** files (later values win). Plain **`docker compose`** only auto-loads **one** `.env` from the **current working directory**, so from the **monorepo root** it will **not** see `apps/web-tanstack/.env` unless you pass **`--env-file`** or use the wrapper.

Repo is **bind-mounted** at **`/repo`**; **`node_modules`** and the pnpm store use **named volumes** so Linux binaries stay in-container.

From **`apps/web-tanstack/`** (defaults **`1000:1000`**):

```bash
docker compose up --build
```

With **`.env.local`** overrides:

```bash
./docker-compose.sh up --build
# or from repo root:
pnpm --filter web-tanstack docker:up
```

From the **repository root** (use the wrapper so `apps/web-tanstack/.env` is loaded):

```bash
./apps/web-tanstack/docker-compose.sh up --build
```

After **`pnpm-lock.yaml`** or workspace **`package.json`** files change, rebuild the dev image so **`RUN pnpm install`** runs again:

```bash
./docker-compose.sh build --no-cache web-tanstack-dev
./docker-compose.sh up
```

(or `up --build` once Compose detects the Dockerfile/context change).

With a **Dev Container** or **attached IDE**, open a terminal **in the container** (cwd **`/repo`**) and use **`pnpm`** / **Turbo** like on the host, for example:

```bash
pnpm add -D some-pkg --filter web-tanstack
turbo run dev --filter=web-tanstack
```

**Prod** (no bind mounts):

```bash
docker compose --profile prod up --build
```

(from **`apps/web-tanstack/`**), or:

```bash
./docker-compose.sh --profile prod up --build
```

## Production build (host)

```bash
pnpm --filter web-tanstack build
node apps/web-tanstack/.output/server/index.mjs
```

There is no root `start` script for this package so `pnpm run start` at the monorepo root keeps targeting only the Next.js app (`web`).

See also: [TanStack Start — Node.js / Docker](https://tanstack.com/start/v0/docs/framework/react/guide/hosting#nodejs--docker).
