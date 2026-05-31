#!/usr/bin/env bash
# Run Kamal with production secrets from .env.production.enc (no duplicate POSTGRES_* in GitHub).
#
# Uses `sops exec-env`, which injects decrypted keys into the child process environment
# (no plaintext file on disk). SOPS 3.13.1 chooses the input store from the filename
# extension; `.enc` is treated as JSON, so we use a short-lived symlink ending in `.env`.
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"

if [[ -z "${SOPS_AGE_KEY:-}" && -z "${SOPS_AGE_KEY_FILE:-}" ]]; then
  echo "ERROR: SOPS_AGE_KEY or SOPS_AGE_KEY_FILE is required to decrypt apps/web-tanstack/.env.production.enc" >&2
  exit 1
fi

enc_file="apps/web-tanstack/.env.production.enc"
if [[ ! -f $enc_file ]]; then
  echo "ERROR: $enc_file not found" >&2
  exit 1
fi

env_link="apps/web-tanstack/.env.production.sops.env"
ln -sf .env.production.enc "$env_link"
trap 'rm -f "$root/$env_link"' EXIT

# exec-env requires exactly two positional args: file and a single command string.
kamal_cmd=$(printf 'exec kamal %q ' "$@")
sops exec-env "$env_link" "$kamal_cmd"
