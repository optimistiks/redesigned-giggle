---
"web": patch
---

Move shared UI, hooks, Telegram utils, env, constants, DB client/schema, and init-data validation into `src/layers/shared/`. Update imports and Vitest db mock alias; drizzle schema path points to shared db.
