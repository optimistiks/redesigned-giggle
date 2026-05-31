---
'web-tanstack': patch
---

Production deploy uses Kamal-injected env only: remove in-container SOPS, `docker-entrypoint.sh`, and `docker-entrypoint.mjs`. List app secrets in `config/deploy.yml`; exclude `.env.production.enc` from the Docker image.
