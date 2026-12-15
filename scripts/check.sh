#!/usr/bin/env bash
# Runs the same checks as CI: lint, formatting, types, tests and build.
set -euo pipefail
cd "$(dirname "$0")/.."

docker compose up --detach --wait postgres # tests of the API need a database
pnpm check
echo 'Усі перевірки пройдено'
