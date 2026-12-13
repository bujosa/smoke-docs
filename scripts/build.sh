#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

compiler="${ORKALIO_BIN:-orkalio}"
node scripts/sync-reference.mjs --check
"$compiler" check
"$compiler" test
node scripts/check-examples.mjs
"$compiler" build --target all --minify --out dist
node --check dist/web/app.js
node --check dist/server/server.mjs
node --input-type=module --check < dist/mobile/aether-runtime.js
cp dist/web/{index.html,app.js,styles.css} .
cp llms.txt dist/web/
# Keep llms.txt links usable when the static web directory is copied on its own.
mkdir -p dist/web/guides
cp guides/0[0-6]-*.md dist/web/guides/
node scripts/offline.mjs
