# Development image: Vite dev server with hot reload.
# Production is a static build on Vercel, see docs/decisions.md.
FROM node:24-slim
WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY shared/package.json shared/
COPY frontend/package.json frontend/
RUN pnpm install --frozen-lockfile --filter @gym-log/frontend...

COPY shared shared
COPY frontend frontend

WORKDIR /app/frontend
EXPOSE 5173
CMD ["node_modules/.bin/vite", "--host", "0.0.0.0"]
