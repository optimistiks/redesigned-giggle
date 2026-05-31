#!/usr/bin/env bash
# Run Kamal with production secrets from .env.production.enc.
#
# Uses `sops exec-file` (FIFO): decrypted dotenv is copied once into
# .kamal/secrets.production (gitignored), then Kamal runs. Registry + SOPS_AGE_KEY
# are appended from the shell (not stored in the committed enc file).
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

kamal_quoted=$(printf '%q ' "$@")
secrets_file=".kamal/secrets.production"

# exec-file: exactly two positional args (file, command). {} is the decrypted FIFO path.
sops_cmd=$(
  cat <<EOF
bash -c 'set -euo pipefail
mkdir -p .kamal
cp "{}" "$secrets_file"
chmod 600 "$secrets_file"
{
  printf "KAMAL_REGISTRY_USERNAME=%s\n" "\${KAMAL_REGISTRY_USERNAME:-}"
  printf "KAMAL_REGISTRY_PASSWORD=%s\n" "\${KAMAL_REGISTRY_PASSWORD:-}"
  printf "SOPS_AGE_KEY=%s\n" "\${SOPS_AGE_KEY:-}"
} >> "$secrets_file"
trap "rm -f $secrets_file" EXIT INT TERM
exec kamal $kamal_quoted'
EOF
)

sops exec-file --input-type dotenv --output-type dotenv "$enc_file" "$sops_cmd"
