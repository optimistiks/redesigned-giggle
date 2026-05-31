# Monorepo-aware production image. Build context must be the repository root.
# See https://pnpm.io/docker (BuildKit cache mount + store-dir).
#
# Only `web-tanstack` is part of the install graph; `apps/web` (Next.js) is not
# copied into the image.

FROM node:26.2-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN apt-get update \
  && apt-get install -y --no-install-recommends curl \
  && rm -rf /var/lib/apt/lists/* \
  && npm install -g corepack \
  && pnpm config set store-dir /pnpm/store \
  && mkdir -p /pnpm/store

FROM base AS deps
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps/web-tanstack/package.json apps/web-tanstack/
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
  pnpm install --frozen-lockfile

FROM deps AS build
COPY apps/web-tanstack apps/web-tanstack
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
  pnpm --filter web-tanstack run build

FROM base AS production
RUN apt-get update \
  && apt-get install -y --no-install-recommends age ca-certificates \
  && curl -fsSL "https://github.com/getsops/sops/releases/download/v3.13.1/sops-v3.13.1.linux.amd64" -o /usr/local/bin/sops \
  && chmod 755 /usr/local/bin/sops \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /repo/apps/web-tanstack
ENV NODE_ENV=production
COPY apps/web-tanstack/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod 755 /usr/local/bin/docker-entrypoint.sh
COPY --from=build --chown=node:node /repo/package.json /repo/pnpm-lock.yaml /repo/pnpm-workspace.yaml /repo/turbo.json /repo/
COPY --from=build --chown=node:node /repo/node_modules /repo/node_modules
COPY --from=build --chown=node:node /repo/apps/web-tanstack ./
# WORKDIR was created as root; ensure node can write runtime .env.local
RUN chown -R node:node /repo/apps/web-tanstack
USER node
EXPOSE 3000
ENTRYPOINT ["docker-entrypoint.sh"]
