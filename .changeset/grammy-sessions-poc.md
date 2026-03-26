---
"web": patch
---

Add grammY lazy session PoC with Postgres storage: per-chat `lastMessageIdByUser` record and reply hint for the previous message id. Sessions use a custom Neon HTTP `StorageAdapter` (shared `neon()` client with Drizzle); `createBot` is synchronous.
