# Development image: runs the TypeScript sources and restarts on changes.
# Production runs on Vercel without Docker, see docs/decisions.md.
FROM node:24-slim
WORKDIR /app
# Prisma needs OpenSSL to run migrations.
RUN apt-get update && apt-get install --yes --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/* \
  && corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY shared/package.json shared/
COPY backend/package.json backend/prisma.config.ts backend/
# The install step generates the Prisma client from the schema.
COPY backend/prisma backend/prisma
RUN pnpm install --frozen-lockfile --filter @gym-log/backend...

COPY shared shared
COPY backend backend

WORKDIR /app/backend
EXPOSE 3000
CMD ["sh", "-c", "pnpm db:deploy && exec node_modules/.bin/tsx watch --clear-screen=false src/server.ts"]
