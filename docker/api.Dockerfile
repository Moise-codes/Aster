# API server. Build from the repository root:
#   docker build -f docker/api.Dockerfile -t umuhanga-api .
FROM node:22-bookworm-slim

# git and a compiler for node-pty (terminals); the docker CLI for RUNTIME_MODE=docker.
RUN apt-get update \
  && apt-get install -y --no-install-recommends git python3 make g++ ca-certificates docker.io util-linux \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json package-lock.json tsconfig.base.json ./
COPY apps/api/package.json apps/api/
COPY packages/db/package.json packages/db/
COPY packages/shared/package.json packages/shared/
RUN npm ci --workspace @umuhanga/api --workspace @umuhanga/db --workspace @umuhanga/shared --include-workspace-root

COPY apps/api apps/api
COPY packages packages

ENV NODE_ENV=production
EXPOSE 4000 4100
# Apply pending migrations, then start.
CMD ["sh", "-c", "npm run db:migrate && npm run start -w @umuhanga/api"]
