# Development image: runs the TypeScript sources and restarts on changes.
# Production runs on Vercel without Docker, see docs/decisions.md.
FROM node:24-slim
WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY shared/package.json shared/
COPY backend/package.json backend/
RUN pnpm install --frozen-lockfile --filter @gym-log/backend...

COPY shared shared
COPY backend backend

WORKDIR /app/backend
EXPOSE 3000
CMD ["node_modules/.bin/tsx", "watch", "--clear-screen=false", "src/server.ts"]
