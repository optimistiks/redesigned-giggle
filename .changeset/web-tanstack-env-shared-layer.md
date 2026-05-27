---
'web-tanstack': patch
---

Move dotenvx load-env to `src/layers/shared/env`, drop ESLint `bootstrap` type, bind Vite via `server.host` for Compose, and declare `@dotenvx/dotenvx` only in `web-tanstack`.
