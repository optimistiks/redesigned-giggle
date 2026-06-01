---
'web-tanstack': minor
---

Add Kamal production deploy: GHCR image, Postgres accessory, `.env.production.enc`, unified `.sops.yaml`, `GET /up` healthcheck, `.kamal/hooks/pre-deploy` for migrations before boot, CI deploy workflow (`SOPS_AGE_KEY_DEV` / `SOPS_AGE_KEY_PRODUCTION`), and Kamal-injected runtime env (no in-container SOPS).
