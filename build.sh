#!/bin/bash
set -eu
cd "$(dirname "$0")/frontend"
npm ci
npm run build
mkdir -p ../backend/public
cp -R dist/. ../backend/public/
