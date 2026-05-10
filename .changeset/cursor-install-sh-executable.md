---
"web": patch
"web-tanstack": patch
---

Mark `.cursor/install.sh` as executable so Cursor Cloud’s `environment.json` install hook can run (fixes “Permission denied” when the platform executes the script path directly).
