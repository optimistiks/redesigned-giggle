---
'web-tanstack': minor
---

Remove dotenvx and root Compose; add app-scoped plain `.env`, host-only dev via root `pnpm dev`, Postgres-only `compose.dev.yaml`, and a production-only Dockerfile (no migrate on start).
