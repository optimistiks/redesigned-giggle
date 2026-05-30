---
'web-tanstack': patch
---

Add a dependent CI job that runs Playwright E2E tests against a Postgres GitHub Actions service container, with job-level `DATABASE_URL` overriding decrypted env.
