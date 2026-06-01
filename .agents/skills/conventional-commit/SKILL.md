---
name: conventional-commit
description: Write git commit messages and PR titles that pass commitlint (@commitlint/config-conventional). Use before every git commit and when setting a pull request title (squash merges use the PR title as the commit on master).
---

# Conventional commits (commitlint)

This repository enforces [**Conventional Commits**](https://www.conventionalcommits.org/) via **commitlint** (Husky `commit-msg` locally, CI on PRs and pushes to `master`). Config: root `commitlint.config.mjs` (extends `@commitlint/config-conventional`).

## Header format

```
<type>(<optional-scope>): <subject>
```

- **type** (required, lowercase): one of `build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `revert`, `style`, `test`
- **scope** (optional, lowercase): e.g. `web-tanstack`, `ci`, `deploy`
- **subject** (required): short summary, **no period** at the end, max **100** characters for the full header

## Subject case (most common agent failure)

**The subject must start with a lowercase letter.**

Commitlint’s `subject-case` rule rejects subjects that begin in sentence-case, Title Case, PascalCase, or ALL CAPS. Capital letters **later** in the subject are allowed.

| Fails                                                   | Passes                                                  |
| ------------------------------------------------------- | ------------------------------------------------------- |
| `feat(web-tanstack): Kamal production deploy with SOPS` | `feat(web-tanstack): kamal production deploy with sops` |
| `feat(web-tanstack): SOPS decrypt at container start`   | `feat(web-tanstack): sops decrypt at container start`   |
| `fix(ci): Run migrations in pre-deploy hook`            | `fix(ci): run migrations in pre-deploy hook`            |

Use lowercase for the first word even when it is an acronym or product name: `sops`, `kamal`, `ghcr`, not `SOPS`, `Kamal`, `GHCR`.

## Pull request titles (squash merge)

GitHub **squash merges** use the **PR title** as the single commit on `master`. That commit is **not** created on your machine, so the Husky hook does not run. CI validates it on push to `master` — a Title Case PR title breaks `master` CI after merge.

**PR title must be a valid commitlint header** (same rules as above). Before opening or updating a PR:

```bash
echo 'feat(web-tanstack): kamal production deploy with sops' | pnpm exec commitlint
```

Exit code `0` means the header passes.

## Local commits

Before `git commit`:

```bash
echo 'feat(scope): your subject in lowercase' | pnpm exec commitlint
```

Do **not** use `git commit --no-verify` to skip hooks unless the user explicitly asks.

Humans can use interactive **`pnpm commit`** (Commitizen).

## Body and footer

- Prefer a blank line between header and body.
- Body/footer lines must be **≤ 100** characters (`body-max-line-length`, `footer-max-line-length`).
- Merge commits (`Merge …`) and Changesets **`Version Packages`** commits are ignored by commitlint.

## Examples

```
feat(web-tanstack): add kamal production destination
fix(deploy): use registry-relative image name for ghcr
docs(web-tanstack): document github secrets for deploy workflow
chore(ci): validate pull request titles with commitlint
```

## Checklist

1. Pick the right **type** and optional **scope**.
2. Subject starts with a **lowercase** letter; no trailing period.
3. Full header ≤ **100** characters.
4. Run `echo '<header>' | pnpm exec commitlint` before commit **and** before setting the PR title.
5. Add a **changeset** when the repo change requires one (see root `AGENTS.md`).
