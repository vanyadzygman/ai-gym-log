#!/usr/bin/env bash
# Deletes all data of the local database and creates it again with the exercise library.
set -euo pipefail
cd "$(dirname "$0")/.."

read -r -p 'Усі дані локальної бази буде видалено. Продовжити? [y/N] ' answer
if [ "$answer" != 'y' ]; then
  echo 'Скасовано'
  exit 0
fi

docker compose rm --stop --force --volumes postgres
docker volume rm --force gym-log_postgres-data
docker compose up --detach --wait postgres
pnpm --filter @gym-log/backend db:deploy
echo 'Локальну базу створено заново'
