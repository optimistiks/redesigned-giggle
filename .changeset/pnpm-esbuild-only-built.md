---
"web": patch
---

Add `esbuild` to root `pnpm.onlyBuiltDependencies` so its postinstall runs under pnpm 10 and the `pnpm approve-builds` install warning no longer appears.
