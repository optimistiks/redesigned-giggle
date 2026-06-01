---
'web-tanstack': patch
---

Run `set-webhook` at the end of the Deploy workflow after Kamal deploy, using the existing sops decrypt for production bot secrets.
