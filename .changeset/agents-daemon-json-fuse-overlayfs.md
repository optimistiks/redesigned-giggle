---
"web-tanstack": patch
---

Align **AGENTS.md** Docker **`daemon.json`** note with the live config (**`fuse-overlayfs` only**); drop the obsolete **`iptables: false`** claim. Comment out the legacy **`daemon.json`** **tee** in **`.cursor/install.sh`** (original **`iptables: false`** / **`vfs`** block kept as comments); **`daemon.json`** is set in **`.cursor/Dockerfile`**.
