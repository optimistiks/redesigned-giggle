---
"web": patch
---

Add grammY lazy session PoC with Postgres storage: per-chat `lastMessageIdByUser` record and reply hint for the previous message id. Sessions use a Drizzle-backed `StorageAdapter` (`grammy_sessions` table); app DB uses `pg` Pool with `attachDatabasePool` for Vercel Fluid. `createBot` is synchronous.
