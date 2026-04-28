# Monorepo-aware image. Build context must be the repository root.
# See https://pnpm.io/docker (BuildKit cache mount + store-dir).
#
# Only `web-tanstack` is part of the install graph; `apps/web` (Next.js) is not
# copied into the image (bind mount at /repo still includes it on the host).

FROM node:24-bookworm-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable \
  && corepack prepare pnpm@10.32.0 --activate \
  && pnpm config set store-dir /pnpm/store \
  && npm install -g turbo@2.8.20

# Production-oriented install (reproducible) — used by build → production.
FROM base AS build-deps
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps/web-tanstack/package.json apps/web-tanstack/
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
  pnpm install --frozen-lockfile

# Dev image: full install at build time (not frozen). Separate from build-deps so
# prod stays locked while dev can update lockfile inside the container when needed.
FROM base AS development
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps/web-tanstack/package.json apps/web-tanstack/
ENV NODE_ENV=development
ENV CI=true
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
  pnpm install
RUN mkdir -p /repo/node_modules /pnpm/store \
  && chown -R node:node /repo /pnpm/store
USER node
EXPOSE 3000
CMD ["turbo", "run", "dev", "--filter=web-tanstack"]

# Production build artifact (.output via Nitro).
FROM build-deps AS build
COPY apps/web-tanstack apps/web-tanstack
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
  turbo run build --filter=web-tanstack

FROM base AS production
WORKDIR /app
ENV NODE_ENV=production
USER node
COPY --from=build --chown=node:node /repo/apps/web-tanstack/.output ./.output
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
