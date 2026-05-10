---
"web": patch
"web-tanstack": patch
---

Use `node:24-noble` for the Cursor Cloud agent image, enable Corepack with pnpm 10.32.0, run `pnpm install` from the install hook, and keep `.cursor/install.sh` executable so the hook can run.
