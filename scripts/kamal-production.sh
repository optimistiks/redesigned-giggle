#!/usr/bin/env bash
# Run Kamal with production secrets from .env.production.enc (no duplicate POSTGRES_* in GitHub).
# Decrypts via a process substitution (plaintext stays in memory, not on disk).
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"

if [[ -z "${SOPS_AGE_KEY:-}" && -z "${SOPS_AGE_KEY_FILE:-}" ]]; then
  echo "ERROR: SOPS_AGE_KEY or SOPS_AGE_KEY_FILE is required to decrypt apps/web-tanstack/.env.production.enc" >&2
  exit 1
fi

if [[ ! -f apps/web-tanstack/.env.production.enc ]]; then
  echo "ERROR: apps/web-tanstack/.env.production.enc not found" >&2
  exit 1
fi

set -a
# shellcheck disable=SC1090
source <(
  sops decrypt --input-type dotenv --output-type dotenv apps/web-tanstack/.env.production.enc
)
set +a

exec kamal "$@"
