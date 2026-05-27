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
- **Root scripts** (`dev`, `build`, `start`, `lint`, `test`, `test:browser`, `test:e2e`, `format`, `format:fix`) are run from the **workspace root** and dispatched via **Turborepo** (`turbo.json`). Individual packages opt in via their own `package.json` `scripts`.
- **Format:** `pnpm run format` / `pnpm run format:fix` — Prettier across packages that define `format` / `format:fix`.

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

Docker and Docker Compose are pre-installed on Cloud Agent VMs. The `web-tanstack` stack lives at the repo root (`compose.yaml`). **Always pass a profile** — there is no default stack.

**Start (decrypt `.env`, then Compose):**

```bash
export DOTENV_PRIVATE_KEY=<from .env.keys>
pnpm exec dotenvx run --convention=flow -- sg docker -c \
  'docker compose --profile dev up --build'
pnpm exec dotenvx run --convention=flow -- sg docker -c \
  'docker compose --profile prod up --build'
```

Use the same `sg docker -c '…'` wrapper for `down`, `logs`, etc. On a normal host where your login session already has the **`docker`** group, `dotenvx run --convention=flow -- docker compose …` is enough.

- Required env is in committed encrypted **`.env`** (`POSTGRES_*`, `WEB_APP_PORT`); see **`.env.example`**. Compose uses **`${VAR:?}`** — no inline defaults.
- **`DOTENV_PRIVATE_KEY`** must be in the environment for Compose interpolation and for web services (not stored in `.env`).
- Web port: **`WEB_APP_PORT`** → container **`PORT`**, published on **`127.0.0.1` only**. Do not run both profiles or **`apps/web`** on the same host port.
- **Postgres** (`postgres:17-alpine`, **`127.0.0.1:5432`**) in both profiles. **`DATABASE_URL`** is built in Compose from **`POSTGRES_*`**. See **`apps/web-tanstack/README.md`**.
- Dev **named volumes** cache `node_modules`; after lockfile changes: `… sg docker -c 'docker compose --profile dev down -v'` then rebuild.
- Storage driver: **`fuse-overlayfs`** in **`.cursor/Dockerfile`** / `/etc/docker/daemon.json`.

#### Cloud Agent: Docker access (no root for Compose)

- **`.cursor/Dockerfile`** adds **`ubuntu`** to the **`docker`** group (`usermod -aG docker ubuntu`).
- Agent shells often show `groups` **without** `docker` even though `getent group docker` lists `ubuntu` — supplementary groups are not refreshed in an existing session.
- **`.cursor/install.sh`** adds a **`docker()`** bash function: `sudo -g docker -E docker "$@"` (runs as the **`docker`** group, preserves env). Use **`docker compose`** in an **interactive** shell so that wrapper applies.
- **`dotenvx run -- docker compose`** invokes **`/usr/bin/docker` directly**, bypassing the wrapper → **permission denied** on the socket. Use **`sg docker -c 'docker compose …'`** instead (no **`sudo -E`**, no root).
- **Do not** run **`sudo -E docker compose`** or **`sudo docker compose`** for this stack — that escalates to **root** and is unnecessary.

#### Docker daemon recovery (iptables / wedged networks)

If **`docker compose up`**, **`docker network create`**, or similar fails with iptables errors (e.g. **`Couldn't load target 'DOCKER-ISOLATION-STAGE-2'`** / missing **`DOCKER-ISOLATION-STAGE-*`**), reset the **daemon** (this is the only step that needs **`sudo`** for service control), then retry Compose:

```bash
sudo service docker stop
sudo pkill -f dockerd
sudo rm -f /var/run/docker*.pid
sudo service docker start
```

**Verify** bridge networking (use **`sg docker`** if your session lacks the group on `id`):

```bash
sg docker -c 'docker network create --driver bridge mynet1'
sg docker -c 'docker network rm mynet1'
```

`service docker stop` may print **`docker-ssd.pid` / “refused to die”**; **`pkill`** and **`rm`** still clear stale pid files so **`service docker start`** can recover.

#### Compose smoke check (agents)

After env changes, confirm both profiles serve the app (port from decrypted **`WEB_APP_PORT`**, usually **3000**):

```bash
export DOTENV_PRIVATE_KEY=<from .env.keys>
pnpm exec dotenvx run --convention=flow -- sg docker -c \
  'docker compose --profile dev up --build -d'
curl -fsS "http://127.0.0.1:${WEB_APP_PORT:-3000}/" >/dev/null
pnpm exec dotenvx run --convention=flow -- sg docker -c 'docker compose --profile dev down'
pnpm exec dotenvx run --convention=flow -- sg docker -c \
  'docker compose --profile prod up --build -d'
curl -fsS "http://127.0.0.1:${WEB_APP_PORT:-3000}/" >/dev/null
pnpm exec dotenvx run --convention=flow -- sg docker -c 'docker compose --profile prod down'
```

Stop any stack before starting **`apps/web`** E2E (also uses port **3000**).

### Gotchas

- Unit/integration tests in `apps/web` use **PGlite** (in-process Postgres mock) via Vitest alias — no real `DATABASE_URL` needed for `pnpm run test`.
- E2E tests (`pnpm run test:e2e`) auto-start a dev server via Playwright `webServer` config; they need `.env.local` with `BOT_TOKEN` and `DATABASE_URL`.
- `apps/web-tanstack` has a `test` script (single smoke test) but **no** `test:e2e` script; root `pnpm run test:e2e` only dispatches to `web`.
- Standard commands (`lint`, `test`, `build`, `dev`, `format`) are documented in the root `package.json` and per-app `AGENTS.md` files — refer there for details.
