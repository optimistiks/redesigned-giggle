#!/bin/bash

# From https://github.com/amacneil/cursor-cloud-agent-dind/blob/main/.cursor/install.sh
# This script is run inside the Cursor agent container
# It must be idempotent as Cursor will snapshot the container after running it

set -euxo pipefail

echo ".cursor/install.sh@v21"

# Configure Docker-in-Docker (DinD) to work in the Cursor agent environment
# Disabled: /etc/docker/daemon.json is provisioned in .cursor/Dockerfile (see RUN … daemon.json).
# Original DinD defaults from upstream install.sh (kept for reference):
# sudo mkdir -p /etc/docker
# sudo tee /etc/docker/daemon.json > /dev/null <<EOF
# {
#   "iptables": false,
#   "storage-driver": "vfs"
# }
# EOF

# For some reason the agent shell isn't picking up group membership
# Force docker command to run with the correct group (-E preserves env e.g. DOTENV_PRIVATE_KEY for Compose)
grep -q 'docker()' ~/.bashrc || echo 'docker() { sudo -g docker -E docker "$@"; }' >> ~/.bashrc

# ensure Node is on PATH by using nvm script
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"

# check node & npm
node -v && npm -v && pnpm -v

pnpm install
# playwright without system deps, install them in Dockerfile instead
pnpm exec playwright install chromium webkit

npm i -g vercel
vercel link --repo --yes && vercel env pull --environment=production apps/web/.env.local
cp apps/web/.env.local apps/web/.env.test

echo ".cursor/install.sh completed successfully"