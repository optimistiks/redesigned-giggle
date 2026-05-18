# web-tanstack

Minimal [TanStack Start](https://tanstack.com/start) sample in this monorepo (Nitro Node preset, port **3000**).

## Local dev (host Node)

From the repository root:

```bash
pnpm --filter web-tanstack dev
```

## Docker Compose

Compose lives at the **repository root**: **[`compose.yaml`](/compose.yaml)** (build context **`.`**). Images follow [pnpm’s Docker guidance](https://pnpm.io/docker) (BuildKit store cache, `store-dir` `/pnpm/store`). The Dockerfile only copies **`web-tanstack`** workspace manifests into the image for **`pnpm install`**; **`apps/web`** (Next.js) is **not** part of the image layers (it still appears under **`/repo`** in dev via the bind mount if present on disk).

**Dev** mounts **named volumes** for **`/repo/node_modules`**, **`/repo/apps/web-tanstack/node_modules`**, and **`/pnpm/store`** so dependency trees are not bind-mounted from the host (avoids UID mismatches and Vite writing under **`node_modules`**). After lockfile or dependency changes, rebuild the dev image and optionally recreate those volumes (see below).

**Dev** image (`development` stage): **`pnpm install`** (not `--frozen-lockfile`) runs at **image build** time; **`turbo`** is installed **globally** in the image. **`CMD`** is **`turbo run dev --filter=web-tanstack`**. **Production** build runs **`turbo run build --filter=web-tanstack`** with **`pnpm install --frozen-lockfile`** in **`build-deps`**.

**UID/GID** for the **`node`** user default to **`1000` / `1000`** in the **[Dockerfile](./Dockerfile)** (`ARG UID=1000` / `ARG GID=1000`). To override (e.g. bind-mount permissions on Linux/WSL), add gitignored **`compose.override.yaml`** at the repo root with **`build.args`**. Copy **[`compose.override.yaml.example`](/compose.override.yaml.example)** and edit. Compose [merges](https://docs.docker.com/compose/how-tos/multiple-compose-files/merge/) **`compose.yaml`** with **`compose.override.yaml`** when both exist beside each other.

From the **repository root**, always pass **`--profile dev`** or **`--profile prod`** (every service is behind a profile; plain `up` does nothing useful):

```bash
docker compose --profile dev up --build
docker compose --profile prod up --build
```

### Postgres (Compose)

Both **`dev`** and **`prod`** profiles start a **`postgres:17-alpine`** service with a **named volume** (`postgres_data`) so data survives container restarts. The database listens on the host at **`127.0.0.1:5432`** only (not LAN-wide).

Default credentials (override with **`POSTGRES_USER`**, **`POSTGRES_PASSWORD`**, **`POSTGRES_DB`** in the environment or a repo-root **`.env`** loaded by Compose):

| Variable            | Default              |
| ------------------- | -------------------- |
| `POSTGRES_USER`     | `postgres`           |
| `POSTGRES_PASSWORD` | `web_tanstack_local` |
| `POSTGRES_DB`       | `web_tanstack`       |

The web containers receive **`DATABASE_URL`**: by default it is built from the same **`POSTGRES_*`** values against the **`postgres`** service hostname. You can set **`DATABASE_URL`** in the shell or repo-root **`.env`** to override the whole URL (see [Compose interpolation](https://docs.docker.com/reference/compose-file/interpolation/)); keep it aligned with the **`postgres`** service credentials. Passwords with reserved URL characters must be percent-encoded.

For structural Compose edits (ports, extra services), use **`compose.override.yaml`**.

The web services publish **port 3000 on the host at `127.0.0.1` only** (same pattern as Postgres on **`127.0.0.1:5432`**). To listen on all interfaces, uncomment the **`ports`** override in **`compose.override.yaml.example`**.

**Compose `prod` profile:** the **`web-tanstack-prod`** entrypoint runs **`pnpm --filter web-tanstack run db:migrate && pnpm --filter web-tanstack run start`** (same **`drizzle-kit migrate`** as dev, then Nitro; no seed). For **`dev`**, run migrations (and optional seed) yourself — for example from the **dev** container (cwd **`/repo`**):

```bash
pnpm --filter web-tanstack run db:migrate && pnpm --filter web-tanstack run db:seed
```

That runs **`db:migrate`** then **`db:seed`**. Run **`pnpm --filter web-tanstack db:migrate`** alone if you only need schema without reseeding.

To generate new SQL migrations after editing **`src/db/schema.ts`**:

```bash
pnpm --filter web-tanstack db:generate
```

From the **host** (same defaults), you can use:

`postgresql://postgres:web_tanstack_local@127.0.0.1:5432/web_tanstack`

**`docker compose … down -v`** removes **all** named volumes for this project, including **`postgres_data`** (wiping the database). Use **`down`** without **`-v`** to keep Postgres data while stopping containers.

After **`pnpm-lock.yaml`** or workspace **`package.json`** files change, rebuild the dev image so **`RUN pnpm install`** runs again. If installs still look stale, remove dev volumes ( **`down -v`** ) so **`node_modules`** re-seeds from the image:

```bash
docker compose --profile dev down -v
docker compose --profile dev build --no-cache web-tanstack-dev
docker compose --profile dev up
```

With a **Dev Container** or **attached IDE**, open a terminal **in the container** (cwd **`/repo`**) and use **`pnpm`** / **Turbo** like on the host, for example:

```bash
pnpm add -D some-pkg --filter web-tanstack
turbo run dev --filter=web-tanstack
```

## Production build (host)

```bash
pnpm --filter web-tanstack build
pnpm --filter web-tanstack start
```

To migrate then serve locally (mirrors the production container entrypoint):

```bash
pnpm --filter web-tanstack run db:migrate && pnpm --filter web-tanstack start
```

At the monorepo root, **`pnpm run start`** runs **`turbo run start --filter=web`** (Next.js only). Use **`pnpm --filter web-tanstack start`** for this app’s Nitro server.

See also: [TanStack Start — Node.js / Docker](https://tanstack.com/start/v0/docs/framework/react/guide/hosting#nodejs--docker).
