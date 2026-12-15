#!/usr/bin/env bash
# Prepares a fresh clone for development.
set -euo pipefail
cd "$(dirname "$0")/.."

require() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Не знайдено $1. $2" >&2
    exit 1
  fi
}

require node 'Встановіть Node.js 24 або новіший: https://nodejs.org'
require pnpm 'Встановіть pnpm: npm install --global pnpm'
require docker 'Встановіть Docker Desktop: https://www.docker.com/products/docker-desktop'

if [ "$(node -p 'Number(process.versions.node.split(".")[0])')" -lt 24 ]; then
  echo "Потрібен Node.js 24 або новіший, зараз $(node --version)" >&2
  exit 1
fi

if ! docker info >/dev/null 2>&1; then
  echo 'Docker встановлено, але не запущено. Відкрийте Docker Desktop і повторіть.' >&2
  exit 1
fi

if [ ! -f .env ]; then
  cp .env.example .env
  echo 'Створено .env із .env.example'
fi

pnpm install --frozen-lockfile
docker compose build

echo 'Готово. Запуск: ./scripts/dev.sh'
