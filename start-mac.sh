#!/bin/bash
set -eu
cd "$(dirname "$0")/backend"
export PATH="/opt/homebrew/opt/postgresql@17/bin:/usr/local/opt/postgresql@17/bin:$PATH"
previous="${MARKETPULSE_PREVIOUS:-$HOME/marketpulse/backend}"
python="$previous/.venv/bin/python"
if [ -x ".venv/bin/python" ]; then python="$PWD/.venv/bin/python"; fi
if [ ! -x "$python" ]; then
  echo "Missing Python environment. See README.md for fresh setup."
  exit 1
fi
if [ ! -f public/index.html ]; then echo "Missing frontend build. See README.md."; exit 1; fi
if [ ! -f .env ] && [ -f "$previous/.env" ]; then
  export MARKETPULSE_ENV_FILE="$previous/.env"
fi
"$python" start_local.py
