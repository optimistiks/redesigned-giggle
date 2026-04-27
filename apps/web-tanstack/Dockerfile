# Monorepo-aware image: build context must be the repository root.
# See apps/web-tanstack/docker-compose.yml

FROM node:24-bookworm-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

FROM base AS build
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web-tanstack/package.json apps/web-tanstack/
COPY apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile
COPY apps/web-tanstack apps/web-tanstack
RUN pnpm --filter web-tanstack run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /repo/apps/web-tanstack/.output ./.output
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
