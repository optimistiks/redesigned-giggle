---
"web-tanstack": patch
---

Add SOPS/age secrets for local dev: committed public `.env`, encrypted `.env.enc`, `env:decrypt` to `.env.local`, Vite env chain for tooling, Compose dual `env_file`, and CI decrypt plus Vitest.
