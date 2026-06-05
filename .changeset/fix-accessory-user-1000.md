---
'web-tanstack': patch
---

Run Prometheus and Grafana Kamal accessories as UID 1000 so bind-mounted data dirs owned by the SSH user are writable.
