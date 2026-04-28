# web-tanstack

Minimal [TanStack Start](https://tanstack.com/start) sample in this monorepo (Nitro Node preset, port **3000**).

## Local dev (host Node)

From the repository root:

```bash
pnpm --filter web-tanstack dev
```

## Docker Compose

Compose lives at the **repository root**: **[`compose.yaml`](/compose.yaml)** (build context **`.`**). Images follow [pnpm’s Docker guidance](https://pnpm.io/docker) (BuildKit store cache, `store-dir` `/pnpm/store`). The Dockerfile only copies **`web-tanstack`** workspace manifests into the image for **`pnpm install`**; **`apps/web`** (Next.js) is **not** part of the image layers (it still appears under **`/repo`** in dev via the bind mount if present on disk).

**Dev** image (`development` stage): **`pnpm install`** (not `--frozen-lockfile`) runs at **image build** time; **`turbo`** is installed **globally** in the image. **`CMD`** is **`turbo run dev --filter=web-tanstack`**. **Production** build runs **`turbo run build --filter=web-tanstack`** with **`pnpm install --frozen-lockfile`** in **`build-deps`**.

**UID/GID** for the **`node`** user default to **`1000` / `1000`** in the **[Dockerfile](./Dockerfile)** (`ARG UID=1000` / `ARG GID=1000`). To override (e.g. bind-mount permissions on Linux/WSL), add gitignored **`compose.override.yaml`** at the repo root with **`build.args`**. Copy **[`compose.override.yaml.example`](/compose.override.yaml.example)** and edit. Compose [merges](https://docs.docker.com/compose/how-tos/multiple-compose-files/merge/) **`compose.yaml`** with **`compose.override.yaml`** when both exist beside each other.

From the **repository root**:

```bash
docker compose up --build
```

After **`pnpm-lock.yaml`** or workspace **`package.json`** files change, rebuild the dev image so **`RUN pnpm install`** runs again:

```bash
docker compose build --no-cache web-tanstack-dev
docker compose up
```

**Prod** (no bind mounts). Pass the **service name** so only prod runs (the `prod` profile also matches dev, and both publish port **3000**):

```bash
docker compose --profile prod up --build web-tanstack-prod
```

With a **Dev Container** or **attached IDE**, open a terminal **in the container** (cwd **`/repo`**) and use **`pnpm`** / **Turbo** like on the host, for example:

```bash
pnpm add -D some-pkg --filter web-tanstack
turbo run dev --filter=web-tanstack
```

## Production build (host)

```bash
pnpm --filter web-tanstack build
node apps/web-tanstack/.output/server/index.mjs
```

There is no root `start` script for this package so `pnpm run start` at the monorepo root keeps targeting only the Next.js app (`web`).

See also: [TanStack Start — Node.js / Docker](https://tanstack.com/start/v0/docs/framework/react/guide/hosting#nodejs--docker).
