#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
node scripts/build.mjs
exec python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
