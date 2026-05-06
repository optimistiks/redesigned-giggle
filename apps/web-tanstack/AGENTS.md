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

- **ESLint:** `eslint.config.js` extends **`@tanstack/eslint-config`** and adds **`eslint-plugin-boundaries`** for FSD-style rules under **`src/layers/`** (see **Architecture**). **`pnpm run lint`** from the repo root runs this package’s **`lint`** script (`eslint .`) via Turborepo alongside **`web`**.
- **Prettier:** `format` / `format:check`.
- **Vitest:** `pnpm --filter web-tanstack test` — root **`pnpm run test`** includes this package when it defines `test`.

## Architecture (FSD + TanStack Start)

Feature-Sliced Design lives under **`src/layers/`**, aligned with **`apps/web`**:

**`shared` → `features` → `pages` → `app` → TanStack framework shell**

- **Framework shell** (same dependency idea as Next’s **`nextjs-app`**): **`src/routes/**`**, **`src/router.tsx`**, **`src/routeTree.gen.ts`**. Those files may import **`shared`**, **`features`**, **`pages`**, and **`app`\*\*.
- **Legacy** starter paths (**`src/components`**, **`src/integrations`**, **`src/db`**, **`src/styles.css`**) remain importable from **routes** and **router** only so existing demos keep working until they move under **`layers`**.
- **`src/routeTree.gen.ts`** is generated with a file-level **`eslint-disable`**; TanStack’s template conflicts with strict import-order rules. Boundary rules are not applied to that file while the disable is present.
- Example vertical slice: route **`/fsd-demo`** composes **`app`** + **`pages`**; **`pages`** composes **`features`** + **`shared`**.

## Changesets

Changes affecting this package should include a **`.changeset/`** entry with **`"web-tanstack": patch|minor|major`** in the front matter (see root **AGENTS.md**).
