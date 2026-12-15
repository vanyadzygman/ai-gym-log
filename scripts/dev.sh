#!/usr/bin/env bash
# Starts the database, the backend and the frontend with hot reload. Ctrl+C stops them.
set -euo pipefail
cd "$(dirname "$0")/.."

exec docker compose up --build
