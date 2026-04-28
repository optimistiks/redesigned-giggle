# Monorepo-aware image. Build context must be the repository root.
# See https://pnpm.io/docker (BuildKit cache mount + store-dir).
#
FROM node:24-bookworm-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable \
  && corepack prepare pnpm@10.32.0 --activate \
  && pnpm config set store-dir /pnpm/store

# Full workspace install (devDependencies included) — shared by development + build.
FROM base AS build-deps
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
COPY apps/web-tanstack/package.json apps/web-tanstack/
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
  pnpm install --frozen-lockfile

# Dev: same non-root user as prod. Pre-create mount points and chown so empty named
# volumes can inherit node:node metadata (see Docker volume + bind mount behavior).
FROM build-deps AS development
ENV NODE_ENV=development
RUN mkdir -p /repo/node_modules /pnpm/store \
  && chown -R node:node /repo /pnpm/store
USER node
WORKDIR /repo
EXPOSE 3000
ENTRYPOINT ["sh", "-c", "set -e && pnpm install --frozen-lockfile && exec pnpm --filter web-tanstack dev"]

# Production build artifact (.output via Nitro).
FROM build-deps AS build
COPY apps/web-tanstack apps/web-tanstack
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
  pnpm --filter web-tanstack run build

FROM base AS production
WORKDIR /app
ENV NODE_ENV=production
USER node
COPY --from=build --chown=node:node /repo/apps/web-tanstack/.output ./.output
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
