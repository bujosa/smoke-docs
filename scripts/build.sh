#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

compiler="${SMOKE_BIN:-smoke}"
node scripts/sync-reference.mjs --check
"$compiler" check
"$compiler" test
node scripts/check-examples.mjs
"$compiler" build docs/wasm_kernels.smoke --target wasm --out dist/wasm-demo
"$compiler" build --target all --minify --out dist
node --check dist/web/app.js
node --check dist/server/server.mjs
node --input-type=module --check < dist/mobile/smoke-runtime.js
cp dist/web/{index.html,app.js,styles.css} .
if [ -d dist/web/extern ]; then
  rm -rf extern
  cp -R dist/web/extern ./extern
fi
cp llms.txt dist/web/
# Keep llms.txt links usable when the static web directory is copied on its own.
mkdir -p dist/web/guides
cp guides/0[0-9]-*.md guides/1[0-7]-*.md dist/web/guides/
node scripts/offline.mjs
