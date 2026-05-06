# web-tanstack

## 0.1.1

### Patch Changes

- 5d2c227: Refactor agent docs: root AGENTS.md for monorepo-wide rules; add nested AGENTS.md under apps/web and apps/web-tanstack.
- 5d2c227: Document Vitest three-project layout (unit, integration, browser) in root AGENTS.md for all apps.
- f35f83a: Add Cursor Cloud specific instructions to root AGENTS.md documenting environment bootstrap, service startup caveats, and testing gotchas for cloud agents.
- 5d2c227: Mount apps/web-tanstack node_modules as a named volume in dev Compose; document volume pattern and refresh steps.
- 5d2c227: Fix dev Docker volume seeding and pnpm cache mount ownership; ignore build output in ESLint; add standalone Vitest config and smoke test; fix Drizzle demo no-shadow.
- 5d2c227: Declare Dockerfile UID/GID defaults once before the first FROM; re-declare per stage without repeating defaults.
- 5d2c227: Add TanStack Start sample app (`apps/web-tanstack`) with Nitro Node build, root `compose.yaml` (project `redesigned-giggle`, `dev` / `prod` profiles, optional `compose.override.yaml`), multi-stage Dockerfile, and monorepo wiring.
