---
'web-tanstack': patch
---

Add production Docker entrypoint: decrypt `.env.enc` to `.env.local` at container start (requires `SOPS_AGE_KEY`), merge with committed `.env`, and preserve Kamal / `docker run -e` overrides. Fix app WORKDIR ownership so the `node` user can write `.env.local`. Move Postgres config into `.env.enc`; `.env` keeps `PORT` only.
