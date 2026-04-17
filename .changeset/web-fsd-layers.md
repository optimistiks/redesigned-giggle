---
"web": patch
---

Restructure the web app around FSD-style `src/layers` (shared, app, pages, features), consolidate Drizzle tables in `shared/db/schema.ts`, and move bot wiring, grammY middleware slices, and UI shells into layer segments.
