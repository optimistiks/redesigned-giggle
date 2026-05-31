---
'web-tanstack': patch
---

Add Kamal production destination, `.env.production.enc`, unified `.sops.yaml` dev/prod rules, GET `/up` healthcheck, production container decrypt, and `scripts/kamal-production.sh` (in-memory SOPS decrypt + `.kamal/secrets-common` for deploy-time Postgres secrets).
