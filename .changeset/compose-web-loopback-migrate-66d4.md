---
"web-tanstack": patch
"web": patch
---

Compose: loopback-only web port, restart policies, web **`curl`** healthchecks (image installs **`curl`**), and header note for rebuild after dependency changes. Production image copies the pnpm workspace from the build stage and runs **`pnpm --filter web-tanstack run db:migrate && pnpm --filter web-tanstack run start`** under **`USER node`** with **`bash`**; **`web-tanstack`** exposes **`start`** for Nitro. Root **`package.json`** **`start`** script is **`turbo run start --filter=web`** so it does not launch **`web-tanstack`** alongside Next. Restore **`db:seed`** / **`drizzle-seed`**. Document prod vs dev migration behavior and compose override port example.
