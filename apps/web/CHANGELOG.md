# web

## 0.2.0

### Minor Changes

- aca81fd: Persist incoming Telegram message metadata (user, chat, message id, time) to Neon Postgres via Drizzle when the bot handles a message.

### Patch Changes

- 142f466: Add Vercel React, composition, and web design skills; Next.js best practices, cache components, and upgrade skills; Playwright CLI and best practices skills; and Neon Drizzle plus Postgres best practices skills under `.agents/skills/`.
- 38c6da9: Add GitHub Actions workflow for changesets/action on master and set Changesets commit to false for release PRs.
- bed54ec: Add `esbuild` to root `pnpm.onlyBuiltDependencies` so its postinstall runs under pnpm 10 and the `pnpm approve-builds` install warning no longer appears.
- e676371: Run CI-style checks (Vercel dev env pull, format check, lint, build, test, e2e) in the release workflow before the version step.
- 5922db9: Upgrade TypeScript to 6.x and set `compilerOptions.types` to `["node"]` for TS 6 (ambient `@types` are no longer auto-discovered). Bump Next.js to 16.2.x, ESLint to 10.1.x, and patch updates for Turbo, Tailwind, Vite, Vitest, and `@electric-sql/pglite`.
- 61415a9: Make `version-packages` run only `changeset version`; release workflow uses that script so CI validates the Version PR separately.

## 0.1.2

### Patch Changes

- e99278e: Document conventional commits and Changesets workflow in AGENTS.md for agents.

## 0.1.1

### Patch Changes

- Add Changesets for versioning and changelogs, Commitizen for conventional commits, and the conventional-commit agent skill. Remove changeset-conventional-commits (incompatible with private packages).
