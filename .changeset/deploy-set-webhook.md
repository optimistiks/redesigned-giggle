---
'web-tanstack': patch
---

Run `set-webhook` at the end of the Deploy workflow after Kamal deploy, using the existing sops decrypt for production bot secrets.

Add explicit `src/server.ts` with production-only `FastResponse`, Nitro `node_cluster` preset for production builds, and `NITRO_CLUSTER_WORKERS` (default 2) in Kamal env.
