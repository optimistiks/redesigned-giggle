---
'web-tanstack': patch
---

Add production Docker entrypoint: decrypt `.env.enc` to `.env.local` at container start (requires `SOPS_AGE_KEY`), merge with committed `.env`, and preserve Kamal / `docker run -e` overrides.
