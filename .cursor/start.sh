#!/bin/bash

# https://cursor.com/docs/cloud-agent/setup#startup-commands

echo ".cursor/start.sh@v18"

set -euxo pipefail

# Start Docker
sudo service docker start

echo ".cursor/start.sh completed successfully"