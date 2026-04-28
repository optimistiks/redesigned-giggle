# Skill: Writing Tests

Use this skill whenever writing or modifying automated tests in this repository.

## Test runner

The **three-project** split (unit / integration / browser) is the **repository-wide** convention — see **root [`AGENTS.md`](../../AGENTS.md)** (Testing). **`apps/web`** implements it in **`vitest.config.ts`**; see **[`apps/web/AGENTS.md`](../../apps/web/AGENTS.md)** for aliases. Summary:

| Project       | Files                                      | Environment                               |
| ------------- | ------------------------------------------ | ----------------------------------------- |
| `unit`        | `**/*.test.ts` (not integration / browser) | Node                                      |
| `integration` | `**/*.integration.test.ts`                 | Node                                      |
| `browser`     | `**/*.browser.test.ts(x)`                  | Playwright Chromium (Vitest browser mode) |

Run all from the workspace root:

```
pnpm run test
```

Browser project only:

```
pnpm run test:browser
```

This dispatches via Turborepo (`turbo run test` / `test:browser`), which runs Vitest inside `apps/web/`.

Vitest aliases **`@/layers/shared/db/client`** to **`src/__tests__/mocks/db-client.ts`** in tests (see `vitest.config.ts`).

## Timeouts

**Never hardcode test timeouts** unless absolutely unavoidable.

Priority order:

1. **Rely on the default timeout** (Vitest default: 5000 ms per test / hook). This should be sufficient for all unit and integration tests in this repo, since all network calls are mocked via transformer functions.
2. **Override globally in `vitest.config.ts`** (e.g. `test: { testTimeout: 10000 }`) if the default causes widespread flakiness — requires a comment explaining why.
3. **Hardcode a per-test/hook timeout** only as a last resort when neither of the above is possible — must include a comment explaining why the custom value is necessary.
