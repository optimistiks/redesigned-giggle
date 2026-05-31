---
'web-tanstack': patch
---

Colocate Postgres config in SOPS `.env.enc` (`POSTGRES_*`, `DATABASE_URL`); committed `.env` keeps `PORT` only. Dev Compose reads `.env.local` for the Postgres service.
