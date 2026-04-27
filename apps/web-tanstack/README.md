# web-tanstack

Minimal [TanStack Start](https://tanstack.com/start) sample in this monorepo (Nitro Node preset, port **3000**).

## Local dev

From the repository root:

```bash
pnpm --filter web-tanstack dev
```

## Production build

```bash
pnpm --filter web-tanstack build
node apps/web-tanstack/.output/server/index.mjs
```

There is no root `start` script for this package so `pnpm run start` at the monorepo root keeps targeting only the Next.js app (`web`).

## Docker

Build context is the **monorepo root** so `pnpm-lock.yaml` stays authoritative. A root [`.dockerignore`](/.dockerignore) keeps the image lean.

From `apps/web-tanstack/`:

```bash
docker compose up --build
```

From the repository root:

```bash
docker compose -f apps/web-tanstack/docker-compose.yml up --build
```

Then open [http://localhost:3000](http://localhost:3000).

See also: [TanStack Start — Node.js / Docker](https://tanstack.com/start/v0/docs/framework/react/guide/hosting#nodejs--docker).
