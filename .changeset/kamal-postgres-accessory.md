---
'web-tanstack': patch
---

Add Kamal production destination, `.env.production.enc`, unified `.sops.yaml` dev/prod rules, GET `/up` healthcheck, production container decrypt, and `scripts/kamal-production.sh` (`sops exec-file` → `.kamal/secrets.production` for deploy-time secrets).
