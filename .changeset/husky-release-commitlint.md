---
'web-tanstack': patch
---

Restore the Changesets release workflow on master (Version Packages PR only, no npm publish), ignore Version Packages commits in commitlint, ensure the Husky pre-commit hook is executable, and run `pnpm prepare` in Cloud Agent install so commit hooks are active before agents commit.
