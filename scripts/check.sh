#!/usr/bin/env bash
# Runs the same checks as CI: lint, formatting, types, tests and build.
set -euo pipefail
cd "$(dirname "$0")/.."

pnpm check
echo 'Усі перевірки пройдено'
