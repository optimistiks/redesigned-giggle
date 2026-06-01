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

| Path                                                         | Focus                                                                            |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| [`apps/web-tanstack/AGENTS.md`](apps/web-tanstack/AGENTS.md) | TanStack Start, FSD layers + eslint boundaries, `scripts/`, dev Postgres compose |

Agents should read the **nearest `AGENTS.md`** to the files they edit, in addition to this root file.

#### Build / Dev / Test

- **Node.js** version is pinned in root **`package.json`** **`engines`**. The update script installs it as the nvm default.
- **pnpm** is managed via **corepack** (reads **`packageManager`** from root **`package.json`**). No global pnpm install needed.
- **Root scripts** are run from the **workspace root** and dispatched via **Turborepo** (`turbo.json`). See root **`package.json`** for the full list; common ones: `dev`, `build`, `start`, `lint`, `lint:fix`, `type-check`, `test`, `e2e`, `fmt`, `fmt:check`, `check`, `env:decrypt`. Individual packages opt in via their own `package.json` `scripts`.
- **Turbo filters:** Most root turbo scripts use **`--filter=!web`** so the legacy **`web`** workspace package is excluded until it is removed. **`start`** uses **`--filter=web-tanstack`** only. After **`web`** is deleted, drop **`--filter=!web`** from root scripts.
- **Format:** `pnpm run fmt` / `pnpm run fmt:check` — Prettier across packages that define `fmt` / `fmt:check`.
- **Lint (auto-fix):** `pnpm run lint:fix` — ESLint **`--fix`** in packages that define `lint:fix`.
- **CI-style batch:** `pnpm run check` — runs **`fmt:check`**, **`lint`**, **`type-check`**, **`build`**, and **`test`** via Turborepo (same **`--filter=!web`**). Does **not** run **`e2e`**; run **`pnpm run e2e`** separately when needed.

#### Testing

Automated tests are owned by **workspace packages**. From the root, **`pnpm run test`** dispatch via Turborepo to packages that define those scripts.

**Vitest — three projects (repository-wide convention):** Any app that uses Vitest should split tests this way unless there is a deliberate exception:

| Project         | File pattern                                    | Runner                                                   | Purpose                                                                               |
| --------------- | ----------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **unit**        | `**/*.test.ts` (excludes integration & browser) | Node                                                     | Fast isolated tests (handlers, pure logic, mocks).                                    |
| **integration** | `**/*.integration.test.ts`                      | Node                                                     | Broader wiring (e.g. DB, PGlite, multi-module).                                       |
| **browser**     | `**/*.browser.test.ts`, `**/*.browser.test.tsx` | Playwright **Chromium** via `@vitest/browser-playwright` | Real DOM; use `vitest-browser-react` + `vitest/browser` locators. Headless in config. |

Typically a single **`vitest run --mode test`** (or equivalent) runs all three projects; env often comes from **`loadEnv`** / **`.env.test`** in the owning package.

- **Patterns, timeouts, and habits:** **`.agents/skills/writing-tests.md`**.
- **Concrete `vitest.config.ts`, paths, and test aliases** per package: that package’s **`AGENTS.md`** (see **`apps/web-tanstack/AGENTS.md`**).
- **Playwright for Vitest browser mode:** install Browsers (and system deps) before browser tests — e.g. `pnpm e2e:install-browsers` or `pnpm e2e:install-browsers --with-deps`.

#### E2E

End-to-end tests are **separate from Vitest**. Root command **`pnpm run e2e`** runs package `e2e` scripts via Turborepo. **Tooling, spec paths, and browsers** are defined per package — see that package’s **`AGENTS.md`**.

#### Architecture (FSD)

Apps that adopt **Feature-Sliced Design** keep product code under **`src/layers/`**. **`eslint-plugin-boundaries`** defines **elements** (layers, slices, framework shell, and any other architectural buckets you need) and **dependency rules** so static imports respect the intended graph.

- **Layers** (bottom → top): **`shared`** → **`features`** → **`pages`** → **`app`**.
- A layer may import only from **itself** or **layers below** it.
- **`features`** and **`pages`** are **sliced** (slice = child folder under that layer). Cross-slice imports **within the same layer** are forbidden unless you deliberately relax that in local config.
- **`shared`** has no slices; **`app`** has no slices (deeper folders are segments, not alternate slices).
- **Framework entry** sits above `layers`: route modules, router/bootstrap files, framework-specific trees, etc. It is usually modeled as its own element type that **may import** the four `layers` types; exact paths and allowlists live in each package’s **ESLint config**, not here.
- **CLI scripts** and other non-layer tooling may live outside **`src/layers/`** (e.g. **`scripts/`** in **`web-tanstack`**). If they participate in boundary checks, each package’s ESLint config defines what they may import.
- **Tests**, codegen, and other non-product files are often excluded via **`boundaries/ignore`**, or checks are scoped with **`boundaries/include`**, per package.

#### Documentation

Agent-facing docs (**`AGENTS.md`**, nested **`apps/*/AGENTS.md`**, and similar) should stay accurate without embedding **pinned versions** of tools, runtimes, or dependencies (e.g. Node, pnpm, framework majors, Docker image tags, library semver).

- **Do** point readers at the source of truth: root **`package.json`** (**`engines`**, **`packageManager`**), each package’s **`package.json`**, lockfiles, **`compose*.yaml`**, and config files.
- **Do** document stable paths, commands, env var **names**, and port numbers when they are part of the workflow.
- **Do not** copy version strings into prose “for convenience” — they drift on every upgrade.
- When bumping dependencies or tooling, update manifests and config; only change docs if behavior, paths, or commands changed.

#### Conventional commits

- Humans: **`pnpm commit`** (interactive). Agents: use **`git commit`** with conventional messages—follow **`.agents/skills/conventional-commit/SKILL.md`** (required reading before any commit or PR).
- **Commitlint** (Husky **`commit-msg`** + CI) enforces **`@commitlint/config-conventional`**; merge commits (`Merge …`) and Changesets version PR commits (`Version Packages …`) are ignored. Config: root **`commitlint.config.mjs`**; hook: **`pnpm run commitlint --edit`**; CI: **`pnpm run commitlint --from … --to …`** and **PR title** lint on pull requests (squash-merge titles become the commit on `master`).
- **Subject case:** the subject after `type(scope):` must **start with a lowercase letter** (`subject-case`). Example that **fails**: `feat(web-tanstack): Kamal production deploy with SOPS`; **passes**: `feat(web-tanstack): kamal production deploy with sops`. Acronyms and product names in the **first word** are still lowercase (`sops`, `kamal`).
- **Validate before commit or PR:** `echo 'feat(scope): your subject' | pnpm exec commitlint` (exit 0 required). Do not use **`--no-verify`** unless the user explicitly asks.

#### Changesets

- This repo uses [**Changesets**](https://github.com/changesets/changesets) for release notes and semver bumps on publishable workspace packages (see **`.changeset/`** and each app’s `package.json` / changelog).
- **You MUST add a changeset** for **any** change to the repository that you intend to merge—features, fixes, refactors, docs, config, dependencies, agent instructions, etc. Add a markdown file under **`.changeset/`** with the correct front matter for **every affected package** in the workspace, or run **`pnpm changeset`** interactively.
- **Accumulate** changesets on the branch; they remain until release.
- **Do not** run **`pnpm changeset version`**, **`pnpm version-packages`**, or otherwise bump versions or rewrite package **`CHANGELOG.md`** files unless the user **explicitly** asks for a version bump or release. Maintainers trigger that when ready.

#### Before completing any task

After implementation is done, **you MUST run these checks and fix any failures before pushing**:

```
pnpm run fmt             # auto-fix formatting
pnpm run lint            # ESLint (packages that define lint)
pnpm run type-check      # TypeScript (packages that define type-check)
pnpm run build           # production build
pnpm run test            # Vitest (per package wiring)
pnpm run e2e             # Playwright E2E (per package wiring)
```

Also ensure a **changeset** is included when required (see **Changesets** above).

## Cursor Cloud specific instructions

### Environment bootstrap

The **update script** (runs automatically on VM startup) handles:

1. **Node.js** via nvm (version from root **`package.json`** **`engines`**, installed as nvm default).
2. **corepack** enabled; **pnpm** activated from root **`package.json`** **`packageManager`**.
3. **`pnpm install`** for all workspace dependencies.
4. **`pnpm prepare`** (Husky: sets **`core.hooksPath`** to **`.husky/_`** for pre-commit / commit-msg hooks).
5. **Playwright browsers** (chromium + webkit with system deps).
6. **`pnpm run env:decrypt`** for **`web-tanstack`** (requires dev **`SOPS_AGE_KEY`** or **`SOPS_AGE_KEY_FILE`**; GitHub CI secret **`SOPS_AGE_KEY_DEV`**, deploy **`SOPS_AGE_KEY_PRODUCTION`**).

### Running services

- **`apps/web-tanstack`** (TanStack Start) listens on **`PORT`** from **`.env`** (default **3000**).

### Docker Compose (dev Postgres)

Docker and Docker Compose are pre-installed on Cloud Agent VMs. Dev Postgres for **`web-tanstack`** lives at **`apps/web-tanstack/compose.dev.yaml`** (Postgres only — the app runs on the host via **`pnpm dev`**).

**Start Postgres:**

```bash
cd apps/web-tanstack
pnpm env:decrypt   # requires SOPS_AGE_KEY or SOPS_AGE_KEY_FILE
docker compose -f compose.dev.yaml up -d
```

If **`SOPS_AGE_KEY`** and **`SOPS_AGE_KEY_FILE`** are unset, **stop and ask the user** to provide an age private key before DB- or Compose-dependent work. Do not copy **`.env.example`** for secrets.

On Cloud Agent VMs, if you see **permission denied** on the Docker socket, see **`sg docker`** below.

- Public env is in committed **`apps/web-tanstack/.env`**; secrets are in **`.env.enc`** (SOPS). **`pnpm env:decrypt`** writes gitignored **`.env.local`**. Compose reads **`.env`** and **`.env.local`** via **`env_file`**.
- **Postgres** on **`127.0.0.1:5432`** (image in **`compose.dev.yaml`**). Run **`pnpm --filter web-tanstack db:migrate`** after Postgres is healthy.
- Storage driver: **`fuse-overlayfs`** in **`.cursor/Dockerfile`** / `/etc/docker/daemon.json`.

#### Cloud Agent: Docker socket (`sg docker`)

On Cloud Agent VMs, **`ubuntu` is in the `docker` group** (see **`.cursor/Dockerfile`**), but the agent shell often does not list **`docker`** in `groups` even though `getent group docker` includes **`ubuntu`**. Interactive shells may use the **`docker()`** wrapper from **`.cursor/install.sh`**; direct **`/usr/bin/docker compose`** calls skip that wrapper.

If **`docker compose`** fails with **permission denied** on **`unix:///var/run/docker.sock`**, run Compose with the **`docker` group** via **`sg`** (switch group — not root, not **`sudo -E`**):

```bash
cd apps/web-tanstack
sg docker -c 'docker compose -f compose.dev.yaml up -d'
```

Use the same **`sg docker -c '…'`** pattern for **`down`**, **`logs`**, and **`config`**. On a normal host where **`groups`** already includes **`docker`**, plain **`docker compose …`** is enough.

#### Docker daemon recovery (iptables / wedged networks)

If **`docker compose up`**, **`docker network create`**, or similar fails with iptables errors (e.g. **`Couldn't load target 'DOCKER-ISOLATION-STAGE-2'`** / missing **`DOCKER-ISOLATION-STAGE-*`**), run these commands **one at a time** (do not chain into a single line):

```bash
sudo service docker stop || true
sudo pkill -f dockerd || true
sudo rm -f /var/run/docker*.pid
sudo service docker start
sleep 3
docker network create --driver bridge mynet1
docker network rm mynet1
```

On Cloud Agent VMs where **`docker`** hits permission denied on the socket, use **`sg docker -c '…'`** for the network steps instead:

```bash
sg docker -c 'docker network create --driver bridge mynet1'
sg docker -c 'docker network rm mynet1'
```

If both network commands succeed, Docker networking is healthy — retry Compose. If either fails, report **`docker networking not ok`** and stop before retrying Compose.

### Gotchas

- Integration tests in **`web-tanstack`** use **PGlite** via a Vitest alias — no real **`DATABASE_URL`** needed for **`pnpm run test`**.
- E2E tests (**`pnpm run e2e`**) auto-start a dev server via Playwright **`webServer`**; they need **`env:decrypt`** and **`DATABASE_URL`** in **`.env.local`** (local: **`compose.dev.yaml`** + **`db:migrate`**).
- **`web-tanstack`** uses the three Vitest projects above plus **`e2e`** (Playwright; DB routes need Postgres).
- Standard commands (`lint`, `type-check`, `test`, `build`, `dev`, `fmt`) are documented in the root **`package.json`** and **`apps/web-tanstack/AGENTS.md`**.
