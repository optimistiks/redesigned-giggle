#!/bin/sh
set -eu

cd /repo/apps/web-tanstack

if [ -z "${SOPS_AGE_KEY:-}" ] && [ -z "${SOPS_AGE_KEY_FILE:-}" ]; then
  echo "ERROR: SOPS_AGE_KEY or SOPS_AGE_KEY_FILE is required to decrypt .env.production.enc" >&2
  exit 1
fi

if [ ! -f .env.production.enc ]; then
  echo "ERROR: .env.production.enc not found in /repo/apps/web-tanstack" >&2
  exit 1
fi

cat .env.production.enc | sops --config .sops.production.yaml decrypt --input-type dotenv --output-type dotenv > .env.local
chmod 600 .env.local

exec node ./scripts/docker-entrypoint.mjs
