---
"web-tanstack": patch
---

Add TanStack Start sample app (`apps/web-tanstack`) with Nitro Node build, Docker Compose (dev default, prod profile), multi-stage Dockerfile (global `turbo`, `turbo run` with `--filter=web-tanstack`, `turbo.json` in COPY layer, pnpm store cache), and monorepo wiring.
