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

### Setup (`beforeAll`)

```ts
beforeAll(async () => {
  // 1. Install transformer FIRST — intercepts all outgoing Telegram API calls.
  bot.api.config.use(async (prev, method, payload) => {
    outgoingRequests.push({ method, payload });
    return { ok: true, result: true as ResultType };
  });

  // 2. Set botInfo directly — makes bot.init() a no-op (no getMe network call).
  bot.botInfo = {
    id: 42,
    first_name: "Test Bot",
    is_bot: true,
    username: "test_bot",
    can_join_groups: true,
    can_read_all_group_messages: false,
    supports_inline_queries: false,
  };
  await bot.init();
});
```

### Reset between tests (`beforeEach`)

```ts
beforeEach(() => {
  outgoingRequests = [];
});
```

### Simulating incoming updates

Use `bot.handleUpdate(update)` with a plain `Update` object — no real webhook needed.
Take update object shapes from the [Telegram webhook docs](https://core.telegram.org/bots/webhooks#testing-your-bot-with-updates).

### Asserting on outgoing API calls

```ts
expect(outgoingRequests).toHaveLength(1);
const { method, payload } = outgoingRequests[0];
expect(method).toBe("sendMessage");
if (!("text" in payload)) throw new Error("not a text payload");
expect(payload.text).toBe("expected reply text");
```

Use the `ApiCallFn` export from grammy to derive correct payload types:

```ts
import { type ApiCallFn } from "grammy";

const bot = createBot("test-token");
type ApiFunction = ApiCallFn<typeof bot.api.raw>;
type ResultType  = Awaited<ReturnType<ApiFunction>>;
type PayloadType = Parameters<ApiFunction>[1];
```
