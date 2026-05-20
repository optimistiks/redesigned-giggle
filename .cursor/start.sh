#!/bin/bash

# https://cursor.com/docs/cloud-agent/setup#startup-commands

echo ".cursor/start.sh@v21"

set -euxo pipefail

# Restart Docker to pick up new configuration
sudo service docker stop || true

# Cursor init doesn't properly reap zombie processes
sudo pkill -f dockerd || true
sudo rm -f /var/run/docker*.pid

# Start Docker (do it in start.sh script instead) because that's what the docs say at https://cursor.com/docs/cloud-agent/setup#startup-commands
sudo service docker start

echo ".cursor/start.sh completed successfully"