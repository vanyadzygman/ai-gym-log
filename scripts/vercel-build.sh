#!/usr/bin/env sh
# Build command of Vercel (vercel.json). Production deployments first bring the database up to
# date: migrations through the direct connection, then the exercise library.
set -eu

if [ "${VERCEL_ENV:-}" = "production" ]; then
  pnpm --filter @gym-log/backend db:deploy
fi

pnpm build
