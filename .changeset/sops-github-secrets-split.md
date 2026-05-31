---
'web-tanstack': patch
---

Split GitHub Actions SOPS age keys: CI uses `SOPS_AGE_KEY_DEV` for `.env.enc`; deploy uses `SOPS_AGE_KEY_PRODUCTION` for Kamal and `.env.production.enc`.
