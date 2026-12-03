# Web app. Build from the repository root:
#   docker build -f docker/web.Dockerfile --build-arg API_ORIGIN=http://api:4000 -t umuhanga-web .
FROM node:22-bookworm-slim AS build
WORKDIR /app
ENV ELECTRON_SKIP_BINARY_DOWNLOAD=1
COPY package.json package-lock.json tsconfig.base.json ./
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
RUN npm ci --workspace @umuhanga/web --workspace @umuhanga/shared --include-workspace-root
COPY apps/web apps/web
COPY packages/shared packages/shared
# Rewrites to the API are fixed at build time.
ARG API_ORIGIN=http://api:4000
ENV API_ORIGIN=$API_ORIGIN STANDALONE=1 NEXT_TELEMETRY_DISABLED=1
RUN npm run build -w @umuhanga/web

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build /app/apps/web/.next/standalone ./
COPY --from=build /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build /app/apps/web/public ./apps/web/public
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
