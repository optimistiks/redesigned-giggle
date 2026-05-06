#!/bin/bash

# From https://github.com/amacneil/cursor-cloud-agent-dind/blob/main/.cursor/install.sh
# This script is run inside the Cursor agent container
# It must be idempotent as Cursor will snapshot the container after running it

set -euxo pipefail

echo ".cursor/install.sh@v16"

# Configure Docker-in-Docker (DinD) to work in the Cursor agent environment
# sudo mkdir -p /etc/docker
# sudo tee /etc/docker/daemon.json > /dev/null <<EOF
# {
#   "iptables": false,
#   "storage-driver": "vfs"
# }
# EOF

# Restart Docker to pick up new configuration
sudo service docker stop || true

# Cursor init doesn't properly reap zombie processes
sudo pkill -f dockerd || true
sudo rm -f /var/run/docker*.pid

# Start Docker (do it in start.sh script instead) because that's what the docs say at https://cursor.com/docs/cloud-agent/setup#startup-commands
# sudo service docker start

# For some reason the agent shell isn't picking up group membership
# Force docker command to run with the correct group
grep -q 'docker()' ~/.bashrc || echo 'docker() { sudo -g docker docker "$@"; }' >> ~/.bashrc

# ensure Node is on PATH by using nvm script
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"

# check node & npm
node -v && npm -v && pnpm -v

pnpm install
# playwright without system deps, install them in Dockerfile instead
pnpm --filter web exec playwright install chromium webkit

npm i -g vercel
vercel link --repo --yes && vercel env pull --environment=production apps/web/.env.local
cp apps/web/.env.local apps/web/.env.test

echo ".cursor/install.sh completed successfully"