# Monorepo-aware image. Build context must be the repository root.
# See https://pnpm.io/docker (BuildKit cache mount + store-dir).
# UID/GID: https://nickjanetakis.com/blog/running-docker-containers-as-a-non-root-user-with-a-custom-uid-and-gid
#
# Only `web-tanstack` is part of the install graph; `apps/web` (Next.js) is not
# copied into the image (bind mount at /repo still includes it on the host).

ARG UID=1000
ARG GID=1000

FROM node:24-bookworm-slim AS base
ARG UID
ARG GID
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN apt-get update \
  && apt-get install -y --no-install-recommends curl \
  && rm -rf /var/lib/apt/lists/* \
  && corepack enable \
  && corepack prepare pnpm@10.32.0 --activate \
  && pnpm config set store-dir /pnpm/store \
  && npm install -g turbo@2.8.20 \
  && groupmod -g "${GID}" node \
  && usermod -u "${UID}" -g "${GID}" node \
  && mkdir -p /pnpm/store \
  && chown -R node:node /pnpm

# Production-oriented install (reproducible) — used by build → production.
# Re-declare `ARG UID` / `ARG GID` per stage (no default) to inherit from the
# top-level defaults or from `build.args` (e.g. compose.override.yaml.example).
FROM base AS build-deps
ARG UID
ARG GID
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps/web-tanstack/package.json apps/web-tanstack/
RUN --mount=type=cache,id=pnpm,target=/pnpm/store,uid=${UID},gid=${GID} \
  pnpm install --frozen-lockfile

# Dev image: full install at build time (not frozen). Separate from build-deps so
# prod stays locked while dev can update lockfile inside the container when needed.
# Pre-create paths that Compose overlays with named volumes so they exist in the
# image with node:node ownership (first-use volume population + runtime writes).
FROM base AS development
ARG UID
ARG GID
WORKDIR /repo
RUN mkdir -p /repo/node_modules /repo/apps/web-tanstack/node_modules /pnpm/store \
  && chown -R node:node /repo
COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY --chown=node:node apps/web-tanstack/package.json apps/web-tanstack/
ENV NODE_ENV=development
ENV CI=true
USER node
RUN --mount=type=cache,id=pnpm,target=/pnpm/store,uid=${UID},gid=${GID} \
  pnpm install
EXPOSE 3000
CMD ["turbo", "run", "dev", "--filter=web-tanstack"]

# Production build artifact (.output via Nitro).
FROM build-deps AS build
ARG UID
ARG GID
COPY apps/web-tanstack apps/web-tanstack
RUN --mount=type=cache,id=pnpm,target=/pnpm/store,uid=${UID},gid=${GID} \
  turbo run build --filter=web-tanstack

# Runtime uses the same pnpm workspace + `db:migrate` (drizzle-kit) as dev; only Compose
# wires migrations to run automatically before `start`.
FROM base AS production
WORKDIR /repo
ENV NODE_ENV=production
USER node
COPY --from=build --chown=node:node /repo/package.json /repo/pnpm-lock.yaml /repo/pnpm-workspace.yaml /repo/turbo.json ./
COPY --from=build --chown=node:node /repo/node_modules ./node_modules
COPY --from=build --chown=node:node /repo/apps/web-tanstack ./apps/web-tanstack
EXPOSE 3000
CMD ["bash", "-c", "pnpm --filter web-tanstack run db:migrate && pnpm --filter web-tanstack run start"]
