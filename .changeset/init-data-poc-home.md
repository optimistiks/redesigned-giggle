---
"web": patch
---

Replace the home page with an RSC shell line and client-side user display backed by `/api/me`, which validates Telegram init data via `@tma.js/init-data-node` and returns the parsed user.
