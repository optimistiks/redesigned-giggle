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

**UID/GID** for the **`node`** user are **build args** from [Nick Janetakis’s pattern](https://nickjanetakis.com/blog/running-docker-containers-as-a-non-root-user-with-a-custom-uid-and-gid). Values come from **Compose interpolation** only: the **shell**, an **`.env` file next to this compose file** (when that directory is the [project working directory](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/)), or **`--env-file`**. The service-level **`env_file`** key injects the **container** environment; it does **not** define variables for **`${UID}` / `${GID}`** in the YAML (see [variable interpolation](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/)).

Committed **[`.env`](./.env)** sets **`UID=1000`** and **`GID=1000`**. Optional gitignored **`.env.local`** can override; use **multiple `--env-file` flags** (later overrides earlier), as in the [interpolation docs](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/#substitute-with---env-file). **`pnpm docker:up`** (from **`apps/web-tanstack/`**) does that when **`.env.local`** exists.

Repo is **bind-mounted** at **`/repo`**; **`node_modules`** and the pnpm store use **named volumes** so Linux binaries stay in-container.

From **`apps/web-tanstack/`**:

```bash
docker compose up --build
# or (loads .env then .env.local when present):
pnpm docker:up
```

From the **repository root**:

```bash
docker compose -f apps/web-tanstack/docker-compose.yml --env-file apps/web-tanstack/.env up --build
```

With **`.env.local`**, add a second **`--env-file`** (only if that file exists):

```bash
docker compose -f apps/web-tanstack/docker-compose.yml \
  --env-file apps/web-tanstack/.env \
  --env-file apps/web-tanstack/.env.local \
  up --build
```

After **`pnpm-lock.yaml`** or workspace **`package.json`** files change, rebuild the dev image so **`RUN pnpm install`** runs again:

```bash
docker compose build --no-cache web-tanstack-dev
docker compose up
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

(from **`apps/web-tanstack/`**), or from repo root with **`--env-file apps/web-tanstack/.env`** as above.

## Production build (host)

```bash
pnpm --filter web-tanstack build
node apps/web-tanstack/.output/server/index.mjs
```

There is no root `start` script for this package so `pnpm run start` at the monorepo root keeps targeting only the Next.js app (`web`).

See also: [TanStack Start — Node.js / Docker](https://tanstack.com/start/v0/docs/framework/react/guide/hosting#nodejs--docker).
