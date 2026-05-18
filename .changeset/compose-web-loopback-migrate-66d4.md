---
"web-tanstack": patch
"web": patch
---

Compose: loopback-only web port, restart policies, web healthchecks, and header note for rebuild after dependency changes. Production image copies the pnpm workspace from the build stage and runs **`pnpm --filter web-tanstack db:migrate`** (same **`drizzle-kit migrate`** as dev) under **`USER node`** before **`start:server`**; add **`start:server`** / **`start:prod`**. Restore **`db:seed`** / **`db:setup`** / **`drizzle-seed`**. Document prod vs dev migration behavior and compose override port example. Playwright E2E only reuses an existing dev server when **`PW_REUSE_SERVER=1`** so port 3000 is not accidentally shared with another app.
