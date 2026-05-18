---
"web-tanstack": patch
"web": patch
---

Compose: loopback-only web port, restart policies, web healthchecks, and header note for rebuild after dependency changes. Production image runs SQL migrations on start (runtime migrator + `drizzle/`); add `start:server` / `start:prod` / `db:migrate:runtime` scripts. Document prod vs dev migration behavior and compose override port example. Playwright E2E only reuses an existing dev server when `PW_REUSE_SERVER=1` so port 3000 is not accidentally shared with another app.
