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

**UID/GID** for the **`node`** user in the image come from **`build.args`** (defaults **`1000` / `1000`** in committed **[`compose.yaml`](./compose.yaml)**). To override (e.g. match your Linux/WSL user for bind-mount permissions), add a gitignored **`compose.override.yaml`** next to **`compose.yaml`**. Copy **[`compose.override.yaml.example`](./compose.override.yaml.example)** and edit. Compose [merges](https://docs.docker.com/compose/how-tos/multiple-compose-files/merge/) **`compose.yaml`** with **`compose.override.yaml`** when both exist in the same directory.

Repo is **bind-mounted** at **`/repo`**; **`node_modules`** and the pnpm store use **named volumes** so Linux binaries stay in-container.

From **`apps/web-tanstack/`** (auto-merges **`compose.override.yaml`** if present):

```bash
docker compose up --build
# or:
pnpm docker:up
```

From the **repository root**, Compose does not discover **`apps/web-tanstack/compose.yaml`** automatically; pass **`-f`** explicitly. If you use an override file, pass it as a second **`-f`** (Compose errors if the file is missing, so only add it when it exists):

```bash
docker compose -f apps/web-tanstack/compose.yaml up --build

docker compose \
  -f apps/web-tanstack/compose.yaml \
  -f apps/web-tanstack/compose.override.yaml \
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

(from **`apps/web-tanstack/`**), or from repo root with **`-f apps/web-tanstack/compose.yaml`** as above.

## Production build (host)

```bash
pnpm --filter web-tanstack build
node apps/web-tanstack/.output/server/index.mjs
```

There is no root `start` script for this package so `pnpm run start` at the monorepo root keeps targeting only the Next.js app (`web`).

See also: [TanStack Start — Node.js / Docker](https://tanstack.com/start/v0/docs/framework/react/guide/hosting#nodejs--docker).
