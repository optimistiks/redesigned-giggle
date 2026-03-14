# Skill: Writing Tests

Use this skill whenever writing or modifying automated tests in this repository.

## Test runner

Vitest. Run all tests from the workspace root:

```
pnpm run test
```

This dispatches via Turborepo (`turbo run test`), which runs `vitest run` inside `apps/web/`.

## Timeouts

**Never hardcode test timeouts** unless absolutely unavoidable.

Priority order:

1. **Rely on the default timeout** (Vitest default: 5000 ms per test / hook). This should be sufficient for all unit and integration tests in this repo, since all network calls are mocked via transformer functions.
2. **Override globally in `vitest.config.ts`** (e.g. `test: { testTimeout: 10000 }`) if the default causes widespread flakiness — requires a comment explaining why.
3. **Hardcode a per-test/hook timeout** only as a last resort when neither of the above is possible — must include a comment explaining why the custom value is necessary.

## grammy bot tests

Follow the pattern from [PavloPoliakov/grammy-with-tests](https://github.com/PavloPoliakov/grammy-with-tests).
For a working example in this repo, see `apps/web/src/__tests__/bot.test.ts`.
