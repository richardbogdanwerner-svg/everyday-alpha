#!/usr/bin/env bash
# Start EVERYDAY on Linux or macOS. Run: ./start.sh
set -euo pipefail
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js was not found. Install Node.js 20 or newer from https://nodejs.org"
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "Installing dependencies. This happens once."
  npm install
fi

if [ ! -f .env.local ] && [ -f .env.example ]; then
  cp .env.example .env.local
fi

if [ ! -d .next ]; then
  echo "Building the app. This happens once."
  npm run build
fi

echo "EVERYDAY is starting at http://localhost:3000"
echo "Press Ctrl+C to stop it."
npm start
