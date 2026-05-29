---
"web-tanstack": patch
---

Replace auto-run GitHub workflows with a slim CI job (format, lint, type-check, build) that excludes `apps/web`. Previous workflows moved to `.github/workflows/legacy/` and are manual-only.
