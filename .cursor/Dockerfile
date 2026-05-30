FROM ubuntu:noble
# must be full version number <major>.<minor>.<patch>
ARG NODE_VERSION=26.2.0

RUN echo ".cursor/Dockerfile@v24"

# source: https://github.com/amacneil/cursor-cloud-agent-dind/blob/main/.cursor/Dockerfile
# Install development tools
RUN apt-get update && apt-get install -y \
        build-essential \
        git \
        git-lfs \
        less \
        python3 \
        python3-pip \
        ripgrep \
        sudo \
        tmux \
        unzip \
        wget \
        zip \
        openssh-client \
        curl \
        age

# SOPS CLI for pnpm env:decrypt (binary install matches .github/workflows/ci.yml)
RUN curl -fsSL "https://github.com/getsops/sops/releases/download/v3.13.1/sops-v3.13.1.linux.amd64" -o /usr/local/bin/sops \
    && chmod 755 /usr/local/bin/sops

# act — run GitHub Actions locally (https://nektosact.com/installation/index.html#bash-script)
RUN curl --proto '=https' --tlsv1.2 -sSf https://raw.githubusercontent.com/nektos/act/master/install.sh | bash -s -- -b /usr/local/bin

# Docker setup for Cursor Cloud agents
# source: https://cursor.com/docs/cloud-agent/setup#running-docker
########################################################
# DOCKER INSTALLATION
########################################################
# Install Docker
RUN install -m 0755 -d /etc/apt/keyrings && \
    curl --retry 3 --retry-delay 5 -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg && \
    chmod a+r /etc/apt/keyrings/docker.gpg && \
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
    $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null && \
    apt-get update && \
    apt-get install -y \
    docker-ce=5:28.5.2-1~ubuntu.24.04~noble \
    docker-ce-cli=5:28.5.2-1~ubuntu.24.04~noble \
    containerd.io \
    docker-buildx-plugin \
    docker-compose-plugin \
    && rm -rf /var/lib/apt/lists/*
RUN apt-get update && apt-get install -y fuse-overlayfs && rm -rf /var/lib/apt/lists/*
RUN mkdir -p /etc/docker && \
    printf '%s\n' '{' \
    '  "storage-driver": "fuse-overlayfs"' \
    '}' > /etc/docker/daemon.json
RUN apt-get update && apt-get install -y iptables && rm -rf /var/lib/apt/lists/*
RUN update-alternatives --set iptables /usr/sbin/iptables-legacy && \
    update-alternatives --set ip6tables /usr/sbin/ip6tables-legacy
########################################################
# CONFIG UBUNTU USER
########################################################
# ensure no password authentication
RUN mkdir -p /etc/ssh/sshd_config.d
RUN echo 'PasswordAuthentication no\nChallengeResponseAuthentication no\nUsePAM no' > /etc/ssh/sshd_config.d/disable_password_auth.conf
# Create non-root user (only if it doesn't exist)
RUN id -u ubuntu &>/dev/null || useradd -m -s /bin/bash ubuntu
# Create docker group if it doesn't exist and add ubuntu user to it
RUN groupadd -f docker && usermod -aG docker ubuntu
RUN usermod -aG sudo ubuntu
# Configure passwordless sudo for ubuntu user
RUN echo "ubuntu ALL=(ALL) NOPASSWD:ALL" > /etc/sudoers.d/ubuntu
# Set a password for ubuntu user
RUN echo "ubuntu:ubuntu" | chpasswd
# End of Docker setup for Cursor Cloud Agents

# source: https://github.com/amacneil/cursor-cloud-agent-dind/blob/main/.cursor/Dockerfile
# Switch user and configure environment
USER ubuntu
WORKDIR /home/ubuntu

# source: https://gist.github.com/remarkablemark/aacf14c29b3f01d6900d13137b21db3a?permalink_comment_id=4279765#gistcomment-4279765
# install nvm
RUN mkdir -p /home/ubuntu/.nvm
ENV NVM_DIR=/home/ubuntu/.nvm
RUN curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.4/install.sh | bash \
    && . $NVM_DIR/nvm.sh \
    && nvm install $NODE_VERSION \
    && nvm alias default $NODE_VERSION \
    && nvm use default
ENV NODE_PATH=$NVM_DIR/v$NODE_VERSION/lib/node_modules
ENV PATH=$NVM_DIR/versions/node/v$NODE_VERSION/bin:$PATH
# source: https://github.com/nvm-sh/nvm#installing-in-docker-for-cicd-jobs
# set ENTRYPOINT for reloading nvm-environment
ENTRYPOINT ["bash", "-c", "source $NVM_DIR/nvm.sh && exec \"$@\"", "--"]
# check node & npm
RUN node -v && npm -v
# end of nvm install

# corepack & pnpm
RUN npm i -g corepack

# playwright system deps
RUN npx playwright install-deps

CMD ["/bin/bash"]