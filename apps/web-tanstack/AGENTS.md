# AGENTS.md — `apps/web-tanstack` (TanStack Start)

Package name: **`web-tanstack`**. Minimal **TanStack Start** sample (Nitro Node preset, **port 3000**).

Also read the **root [`AGENTS.md`](../../AGENTS.md)** for monorepo-wide rules, Changesets, and the shared Skills table.

## Local dev (host)

```bash
pnpm --filter web-tanstack dev
```

Listens on **`0.0.0.0:3000`** for Docker compatibility. Do not run alongside **Next** (`apps/web`) on the same port.

## Docker Compose

Compose is at the **repository root** (`compose.yaml`, project **`redesigned-giggle`**). Build context is the monorepo root; **`Dockerfile`** for this app is **`apps/web-tanstack/Dockerfile`**.

**Dev** uses **named volumes** for **`/repo/node_modules`**, **`/repo/apps/web-tanstack/node_modules`**, and **`/pnpm/store`** (not host bind mounts), so the container **`node`** user owns installs. See **`README.md`** for rebuild / **`down -v`** when dependencies change.

Always pass a **profile** (every service is profile-gated):

```bash
docker compose --profile dev up --build
docker compose --profile prod up --build
```

Optional local overrides: **`compose.override.yaml`** (gitignored) next to root **`compose.yaml`** — copy **`compose.override.yaml.example`**. See **`README.md`** in this folder for details.

## Lint / test

- This package has **Prettier** (`format` / `format:check`) but **no** ESLint script; root **`pnpm run lint`** runs **`web`** only unless other packages add `lint`.
- This package has **no** `test` / `test:e2e` scripts; root test commands dispatch to packages that define them.

## Changesets

Changes affecting this package should include a **`.changeset/`** entry with **`"web-tanstack": patch|minor|major`** in the front matter (see root **AGENTS.md**).
