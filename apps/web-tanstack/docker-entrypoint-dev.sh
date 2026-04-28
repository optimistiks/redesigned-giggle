#!/bin/sh
set -e
# Named volumes mount over /repo/node_modules and /pnpm/store; ensure node (uid 1000) can write.
if [ "$(id -u)" = 0 ]; then
  mkdir -p /repo/node_modules /pnpm/store
  chown -R node:node /pnpm/store /repo/node_modules
  exec runuser -u node -g node -- "$@"
fi
exec "$@"
