#!/usr/bin/env bash
set -euo pipefail

# devcontainers/cli invokes the real `docker` binary (not your interactive shell's
# `docker` function). In some environments the shell wraps Docker with
# `sudo -g docker`, but child processes lose that wrapper — use this script via
# `devcontainer ... --docker-path .../scripts/devcontainer-docker.sh` when needed.
if docker info >/dev/null 2>&1; then
  exec docker "$@"
fi

exec sudo -n -g docker docker "$@"
