---
'web-tanstack': patch
---

Add Kamal production destination, `.env.production.enc`, unified `.sops.yaml` dev/prod rules, GET `/up` healthcheck, production container decrypt, and CI deploy (`sops decrypt` → `.kamal/secrets.production`, `.kamal/secrets-common` passthrough).
