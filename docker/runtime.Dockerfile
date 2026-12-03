# The image project terminals run in when RUNTIME_MODE=docker.
#   docker build -f docker/runtime.Dockerfile -t umuhanga-runtime:latest docker
FROM node:22-bookworm

RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 python3-pip python3-venv git curl less nano \
  && rm -rf /var/lib/apt/lists/* \
  && corepack enable

ENV PIP_BREAK_SYSTEM_PACKAGES=1 \
    NPM_CONFIG_UPDATE_NOTIFIER=false \
    PS1="\w \$ "
WORKDIR /workspace
CMD ["sleep", "infinity"]
