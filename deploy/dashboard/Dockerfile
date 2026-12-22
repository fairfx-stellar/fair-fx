# The dashboard: the Next.js server, which reads the public API.
# Build from the repo root, which is the build context:
#   docker build --platform linux/amd64 --file deploy/dashboard/Dockerfile --tag fairfx-dashboard .

FROM node:26-slim AS build
WORKDIR /app
# CI=true lets pnpm replace node_modules without asking.
ENV CI=true
RUN npm install --global pnpm@12.23.0

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/core/package.json packages/core/
COPY packages/api-schema/package.json packages/api-schema/
COPY packages/venues/package.json packages/venues/
COPY packages/sdk/package.json packages/sdk/
COPY apps/dashboard/package.json apps/dashboard/
RUN pnpm install --frozen-lockfile --filter "@fair-fx/dashboard..."

COPY packages/core packages/core
COPY packages/api-schema packages/api-schema
COPY packages/venues packages/venues
COPY packages/sdk packages/sdk
# The Testnet addresses the swap and limit pages use are built in.
COPY config config
COPY apps/dashboard apps/dashboard
RUN pnpm --filter "@fair-fx/dashboard..." build

# Next's standalone output holds the server and the dependencies it uses; the static files go beside it.
FROM node:26-slim
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=8080
# Owned by node, which the server runs as: it keeps the API's answers in .next/cache.
COPY --from=build --chown=node:node /app/apps/dashboard/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/dashboard/.next/static apps/dashboard/.next/static

USER node
EXPOSE 8080
CMD ["node", "apps/dashboard/server.js"]
