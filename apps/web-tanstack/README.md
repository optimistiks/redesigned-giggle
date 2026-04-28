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

The **`node`** user’s **UID/GID** are set at **image build** via **`UID`** / **`GID`** [build args](https://nickjanetakis.com/blog/running-docker-containers-as-a-non-root-user-with-a-custom-uid-and-gid) (defaults **`1000:1000`**, same as many Linux desktops). Compose passes **`${UID:-1000}`** / **`${GID:-1000}`** from **`apps/web-tanstack/.env`** (optional; copy [`.env.example`](./.env.example)). Match your host’s **`id`** so bind-mounted files and named volumes stay writable without broad runtime **`chown`**.

Repo is **bind-mounted** at **`/repo`**; **`node_modules`** and the pnpm store use **named volumes** so Linux binaries stay in-container.

From the **repository root**:

```bash
docker compose -f apps/web-tanstack/docker-compose.yml up --build
```

After **`pnpm-lock.yaml`** or workspace **`package.json`** files change, rebuild the dev image so **`RUN pnpm install`** runs again:

```bash
docker compose -f apps/web-tanstack/docker-compose.yml build --no-cache web-tanstack-dev
docker compose -f apps/web-tanstack/docker-compose.yml up
```

(or `up --build` once Compose detects the Dockerfile/context change).

With a **Dev Container** or **attached IDE**, open a terminal **in the container** (cwd **`/repo`**) and use **`pnpm`** / **Turbo** like on the host, for example:

```bash
pnpm add -D some-pkg --filter web-tanstack
turbo run dev --filter=web-tanstack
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
