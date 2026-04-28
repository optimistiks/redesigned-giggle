#!/usr/bin/env sh
set -e
DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
ENV_FILE="$DIR/.env"
ENV_LOCAL="$DIR/.env.local"
if [ ! -f "$ENV_FILE" ]; then
  echo "docker-compose.sh: missing $ENV_FILE" >&2
  exit 1
fi
if [ -f "$ENV_LOCAL" ]; then
  exec docker compose --env-file "$ENV_FILE" --env-file "$ENV_LOCAL" -f "$DIR/docker-compose.yml" "$@"
else
  exec docker compose --env-file "$ENV_FILE" -f "$DIR/docker-compose.yml" "$@"
fi
