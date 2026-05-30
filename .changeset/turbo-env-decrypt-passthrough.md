---
"web-tanstack": patch
---

Pass `SOPS_AGE_KEY` and `SOPS_AGE_KEY_FILE` through Turbo for `env:decrypt` so CI and local decrypt work when invoked via `pnpm run env:decrypt`. Install `age` and `sops` in the Cursor Cloud Agent image (`.cursor/Dockerfile`). Bump Cursor env cache-bust markers to v23.
