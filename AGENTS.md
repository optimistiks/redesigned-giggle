# AGENTS.md

Behavioral guidelines (from [andrej-karpathy-skills](https://github.com/forrestchang/andrej-karpathy-skills)) merged with **project-specific** instructions for this repository.

**Tradeoff:** The behavioral section biases toward caution over speed. For trivial tasks, use judgment.

## Behavioral guidelines

### 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:

- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them — don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

### 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

### 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:

- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it — don't delete it.

When your changes create orphans:

- Remove imports/variables/functions that **your** changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

### 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:

- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:

```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

---

## Project-specific guidelines

### Monorepo layout

This repository is a **pnpm** + **Turborepo** monorepo (`pnpm-workspace.yaml`: `apps/*`). Workspace packages live under **`apps/`** (and **`packages/`** if added). **App-specific** build commands, stack details, and architecture boundaries for each app are in **nested `AGENTS.md`** files (see [agents.md — nested files](https://agents.md/)):

| Path                                                         | Focus                                                                                |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| [`apps/web/AGENTS.md`](apps/web/AGENTS.md)                   | Next.js Telegram Mini App, Vercel env, framework entry at **`src/app/`**, Vitest/E2E |
| [`apps/web-tanstack/AGENTS.md`](apps/web-tanstack/AGENTS.md) | TanStack Start sample, Docker Compose                                                |

Agents should read the **nearest `AGENTS.md`** to the files they edit, in addition to this root file.

#### Build / Dev / Test

- **Node.js 24** is required (`"engines": { "node": "24.x" }` in root `package.json`). Installed as the nvm default by the update script — future agents get it automatically.
- **pnpm** is managed via **corepack** (reads `"packageManager": "pnpm@10.32.0"` from root `package.json`). No global pnpm install needed.
- **Root scripts** (`dev`, `build`, `start`, `lint`, `test`, `test:browser`, `test:e2e`, `format`, `format:check`) are run from the **workspace root** and dispatched via **Turborepo** (`turbo.json`). Individual packages opt in via their own `package.json` `scripts`.
- **Format:** `pnpm run format` / `pnpm run format:check` — Prettier across packages that define `format` / `format:check`.

#### Testing

Automated tests are owned by **workspace packages**. From the root, **`pnpm run test`** and **`pnpm run test:browser`** dispatch via Turborepo to packages that define those scripts.

**Vitest — three projects (repository-wide convention):** Any app that uses Vitest should split tests this way unless there is a deliberate exception:

| Project         | File pattern                                    | Runner                                                   | Purpose                                                                               |
| --------------- | ----------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **unit**        | `**/*.test.ts` (excludes integration & browser) | Node                                                     | Fast isolated tests (handlers, pure logic, mocks).                                    |
| **integration** | `**/*.integration.test.ts`                      | Node                                                     | Broader wiring (e.g. DB, PGlite, multi-module).                                       |
| **browser**     | `**/*.browser.test.ts`, `**/*.browser.test.tsx` | Playwright **Chromium** via `@vitest/browser-playwright` | Real DOM; use `vitest-browser-react` + `vitest/browser` locators. Headless in config. |

Typically a single **`vitest run --mode test`** (or equivalent) runs all three projects; env often comes from **`loadEnv`** / **`.env.test`** in the owning package.

- **Patterns, timeouts, and habits:** **`.agents/skills/writing-tests.md`**.
- **Concrete `vitest.config.ts`, paths, and test aliases** per package: that package’s **`AGENTS.md`** (today: **`apps/web`** implements this layout).
- **Playwright for Vitest browser mode:** install Chromium (and system deps) before browser tests — e.g. `pnpm --filter <pkg> exec playwright install chromium` or `playwright install --with-deps chromium`. **CI** should install **chromium** (and **webkit** if E2E uses it) before **`pnpm run test`**.

#### E2E

End-to-end tests are **separate from Vitest**. Root command **`pnpm run test:e2e`** runs package `test:e2e` scripts via Turborepo. **Tooling, spec paths, and browsers** are defined per package — see that package’s **`AGENTS.md`**.

#### Architecture (FSD)

Apps that adopt **Feature-Sliced Design** keep product code under **`src/layers/`**. **`eslint-plugin-boundaries`** defines **elements** (layers, slices, framework shell, and any other architectural buckets you need) and **dependency rules** so static imports respect the intended graph.

- **Layers** (bottom → top): **`shared`** → **`features`** → **`pages`** → **`app`**.
- A layer may import only from **itself** or **layers below** it.
- **`features`** and **`pages`** are **sliced** (slice = child folder under that layer). Cross-slice imports **within the same layer** are forbidden unless you deliberately relax that in local config.
- **`shared`** has no slices; **`app`** has no slices (deeper folders are segments, not alternate slices).
- **Framework entry** sits above `layers`: route modules, router/bootstrap files, framework-specific trees, etc. It is usually modeled as its own element type that **may import** the four `layers` types; exact paths and allowlists live in each package’s **ESLint config**, not here.
- **Tests**, codegen, and other non-product files are often excluded via **`boundaries/ignore`**, or checks are scoped with **`boundaries/include`**, per package.

#### Conventional commits

- Humans: **`pnpm commit`** (interactive). Agents: use **`git commit`** with conventional messages—follow **`.agents/skills/conventional-commit/SKILL.md`**.

#### Changesets

- This repo uses [**Changesets**](https://github.com/changesets/changesets) for release notes and semver bumps on publishable workspace packages (see **`.changeset/`** and each app’s `package.json` / changelog).
- **You MUST add a changeset** for **any** change to the repository that you intend to merge—features, fixes, refactors, docs, config, dependencies, agent instructions, etc. Add a markdown file under **`.changeset/`** with the correct front matter for **every affected package** in the workspace, or run **`pnpm changeset`** interactively.
- **Accumulate** changesets on the branch; they remain until release.
- **Do not** run **`pnpm changeset version`**, **`pnpm version-packages`**, or otherwise bump versions or rewrite package **`CHANGELOG.md`** files unless the user **explicitly** asks for a version bump or release. Maintainers trigger that when ready.

#### Before completing any task

After implementation is done, **you MUST run these checks and fix any failures before pushing**:

```
pnpm run format          # auto-fix formatting
pnpm run lint            # ESLint (packages that define lint)
pnpm run build           # production build
pnpm run test            # Vitest (per package wiring)
pnpm run test:e2e        # Playwright E2E (per package wiring)
```

Also ensure a **changeset** is included when required (see **Changesets** above).

## Skills

The table below lists **every** installed skill under **`.agents/skills/`** (each top-level folder with `SKILL.md`, plus **`writing-tests.md`**). When you add or remove a skill there, update this table so agents stay in sync.

| Skill file                                                    | When to use                                                                                                                                                      |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.agents/skills/writing-tests.md`                             | Writing or modifying any automated test in this repository                                                                                                       |
| `.agents/skills/brainstorming/SKILL.md`                       | Before any creative work — exploring intent, requirements, and design                                                                                            |
| `.agents/skills/conventional-commit/SKILL.md`                 | Conventional commit message format and examples                                                                                                                  |
| `.agents/skills/find-skills/SKILL.md`                         | Discovering available agent skills                                                                                                                               |
| `.agents/skills/grill-me/SKILL.md`                            | Stress-testing a plan or design — interview the user one question at a time until shared understanding; use when the user asks to be grilled or to harden a plan |
| `.agents/skills/design-an-interface/SKILL.md`                 | Exploring multiple radically different API or module interface designs (“design it twice”)                                                                       |
| `.agents/skills/docker-expert/SKILL.md`                       | Docker: optimization, security hardening, multi-stage builds, orchestration patterns, production deployment                                                      |
| `.agents/skills/multi-stage-dockerfile/SKILL.md`              | Efficient multi-stage Dockerfiles — smaller images, layer caching, security, language/framework patterns                                                         |
| `.agents/skills/improve-codebase-architecture/SKILL.md`       | Finding architectural improvements and deeper, more testable modules                                                                                             |
| `.agents/skills/neon-drizzle/SKILL.md`                        | Setting up or modifying Drizzle ORM with Neon database                                                                                                           |
| `.agents/skills/neon-postgres/SKILL.md`                       | Neon Serverless Postgres guidance, connection methods, CLI, APIs                                                                                                 |
| `.agents/skills/next-best-practices/SKILL.md`                 | Next.js best practices — RSC, data patterns, metadata, error handling                                                                                            |
| `.agents/skills/next-cache-components/SKILL.md`               | Next.js 16 Cache Components — PPR, `use cache`, cacheLife, cacheTag                                                                                              |
| `.agents/skills/next-upgrade/SKILL.md`                        | Upgrading Next.js to a new version                                                                                                                               |
| `.agents/skills/playwright-best-practices/SKILL.md`           | Writing or fixing Playwright tests, Page Object Model, CI config                                                                                                 |
| `.agents/skills/playwright-cli/SKILL.md`                      | Automating browser interactions for testing, screenshots, data extraction                                                                                        |
| `.agents/skills/postgres-best-practices/SKILL.md`             | Postgres schema design, indexing, query optimization, migrations                                                                                                 |
| `.agents/skills/tanstack-integration-best-practices/SKILL.md` | Integrating TanStack Query with Router and Start (SSR, caching coordination, full-stack data flow)                                                               |
| `.agents/skills/tanstack-query-best-practices/SKILL.md`       | TanStack Query: fetching, caching, mutations, and server state in React                                                                                          |
| `.agents/skills/tanstack-router-best-practices/SKILL.md`      | TanStack Router: type-safe routing, loaders, search params, navigation                                                                                           |
| `.agents/skills/tanstack-start-best-practices/SKILL.md`       | TanStack Start: server functions, middleware, SSR, auth, deployment                                                                                              |
| `.agents/skills/tdd/SKILL.md`                                 | Test-driven development (red–green–refactor, integration-style tests)                                                                                            |
| `.agents/skills/to-issues/SKILL.md`                           | Break a plan or PRD into vertical-slice GitHub issues (HITL/AFK tracer bullets)                                                                                  |
| `.agents/skills/to-prd/SKILL.md`                              | Turn existing conversation context into a PRD and file it as a GitHub issue                                                                                      |
| `.agents/skills/turborepo/SKILL.md`                           | Turborepo configuration, task pipelines, caching, CI optimization                                                                                                |
| `.agents/skills/ubiquitous-language/SKILL.md`                 | Building a DDD-style ubiquitous language glossary (writes `UBIQUITOUS_LANGUAGE.md`)                                                                              |
| `.agents/skills/vercel-cli-with-tokens/SKILL.md`              | Deploying or managing Vercel projects with token-based auth                                                                                                      |
| `.agents/skills/vercel-composition-patterns/SKILL.md`         | React composition patterns — refactoring boolean-prop components                                                                                                 |
| `.agents/skills/vercel-react-best-practices/SKILL.md`         | React/Next.js performance optimization from Vercel Engineering                                                                                                   |
| `.agents/skills/web-design-guidelines/SKILL.md`               | UI review, accessibility audit, UX/design best practices                                                                                                         |

## Cursor Cloud specific instructions

### Environment bootstrap

The **update script** (runs automatically on VM startup) handles:

1. **Node.js 24** via nvm (installed as nvm default).
2. **corepack** enabled, **pnpm 10.32.0** activated.
3. **`pnpm install`** for all workspace dependencies.
4. **Playwright browsers** (chromium + webkit with system deps).
5. **Vercel env pull** for `apps/web/.env.local` (requires `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` secrets).
6. Copies `.env.local` → `.env.test` so Vitest `--mode test` picks up env.

### Running services

- **`apps/web`** (Next.js) and **`apps/web-tanstack`** (TanStack Start) both use **port 3000** — never run them simultaneously.
- `apps/web` dev server works without a Telegram client; `src/mockEnv.ts` mocks the Telegram SDK in the browser.
- `apps/web` `/api/bot` route **throws at import time** if `BOT_TOKEN` is unset — this is expected behavior, not a bug. The env is provided via Vercel env pull.

### Docker Compose (`apps/web-tanstack`)

Docker and Docker Compose are pre-installed in the Cloud Agent VM. The `web-tanstack` app has a Docker Compose setup at the repo root (`compose.yaml`). **Always pass a profile** — there is no default stack:

```bash
docker compose --profile dev up --build   # dev with Vite HMR
docker compose --profile prod up --build  # production Nitro build
```

- Both profiles expose **port 3000** — do not run simultaneously with each other or with a host dev server on the same port.
- Dev profile uses **named volumes** for `node_modules` and pnpm store. Run `docker compose --profile dev down -v` to clear volumes after dependency changes.
- `/etc/docker/daemon.json` (in the snapshot) sets **`"iptables": false`** and **`"storage-driver": "fuse-overlayfs"`**. Disabling iptables avoids the `DOCKER-ISOLATION-STAGE-*` chain errors that occur when the VM snapshot restores a stale dockerd whose kernel iptables state was lost.

### Dev Containers

This repository includes **`.devcontainer/devcontainer.json`**, which uses **Docker Compose** (root **`compose.yaml`**) per the [Dev Container docker-compose guide](https://containers.dev/guide/dockerfile#docker-compose) and [VS Code: Use Docker Compose](https://code.visualstudio.com/docs/devcontainers/create-dev-container#_use-docker-compose).

**Prerequisites:** Docker (and Docker Compose v2) on the host.

**`pnpm dlx` and `docker`:** **`@devcontainers/cli`** runs the real **`docker`** binary from a **Node** child process. Some shells (including some **Cursor Agent** environments) define **`docker`** as a function that runs **`sudo -g docker docker …`**, which **does not** apply to **`pnpm dlx`**. If **`devcontainer`** fails with **`permission denied … /var/run/docker.sock`**, pass **`--docker-path`** to the repo helper (it tries unprivileged **`docker`** first, then **`sudo -n -g docker docker`**):

```bash
export DEVCONTAINER_DOCKER="$(git rev-parse --show-toplevel)/scripts/devcontainer-docker.sh"
pnpm dlx @devcontainers/cli read-configuration --workspace-folder . --docker-path "$DEVCONTAINER_DOCKER"
pnpm dlx @devcontainers/cli up --workspace-folder . --docker-path "$DEVCONTAINER_DOCKER"
```

If **`docker info`** already works in the **same** non-interactive context as **`pnpm dlx`**, you can omit **`--docker-path`**.

This builds and starts the **`web-tanstack-dev`** service from **`compose.yaml`** (the dev image runs **`turbo run dev --filter=web-tanstack`**). Published ports are defined in Compose (**`3000:3000`** today); when the container is up, open **`http://localhost:3000/`** to verify the app.

Run one-off commands inside the dev container (after **`up`**):

```bash
pnpm dlx @devcontainers/cli exec --workspace-folder . --docker-path "$DEVCONTAINER_DOCKER" -- pnpm --filter web-tanstack test
```

Editor workflows use the same **`.devcontainer/devcontainer.json`** (for example **Dev Containers: Reopen in Container** in VS Code). Prefer **`pnpm dlx @devcontainers/cli`** for CLI use so the **[@devcontainers/cli](https://github.com/devcontainers/cli)** version is fetched on demand and matches the documented entrypoint.

**Port collision:** Do not run this stack alongside **`apps/web`** dev—or any other process—on **port 3000**.

**Tear down:** From the repository root, stop the dev stack with Compose when needed, for example **`docker compose --profile dev down`** (use **`down -v`** to reset named volumes; see the Docker Compose section above). If your shell only reaches Docker through **`sudo -g docker`**, use **`"$DEVCONTAINER_DOCKER" compose --profile dev down`** instead.

**Compose profiles:** **`devcontainer.json`** sets **`runServices`** to **`["web-tanstack-dev"]`** as an anchor so profile-gated services resolve reliably with Dev Containers tooling (background: [vscode-remote-release#5795](https://github.com/microsoft/vscode-remote-release/issues/5795)).

**Docker networking on the host:** If **`compose up`** fails with **`DOCKER-ISOLATION-STAGE-*`** / **iptables** errors, that is the **host Docker daemon** (see the **Docker Compose** note on **`/etc/docker/daemon.json`** above), not **`devcontainer.json`**. Fix or restart **Docker** before retrying **`devcontainer up`**.

### Gotchas

- Unit/integration tests in `apps/web` use **PGlite** (in-process Postgres mock) via Vitest alias — no real `DATABASE_URL` needed for `pnpm run test`.
- E2E tests (`pnpm run test:e2e`) auto-start a dev server via Playwright `webServer` config; they need `.env.local` with `BOT_TOKEN` and `DATABASE_URL`.
- `apps/web-tanstack` has a `test` script (single smoke test) but **no** `test:e2e` script; root `pnpm run test:e2e` only dispatches to `web`.
- Standard commands (`lint`, `test`, `build`, `dev`, `format`) are documented in the root `package.json` and per-app `AGENTS.md` files — refer there for details.
