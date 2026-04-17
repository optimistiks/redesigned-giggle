---
"web": patch
---

Restructure the web app around FSD-style `src/layers` (shared, app, pages, features), consolidate Drizzle tables in `shared/db/schema.ts`, move bot wiring and UI shells into layer segments, and add `eslint-plugin-boundaries` to enforce import rules between layers.
