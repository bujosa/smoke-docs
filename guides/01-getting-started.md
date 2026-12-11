# 01 · Getting Started (v0.9)

Build the zero-dependency Rust compiler and run your first full-stack Aether (`.ae`) app — **Backend + Reactive Web + Mobile (Expo)** — in under 2 minutes.

---

## Prerequisites

- **Rust** (`cargo`, stable toolchain) — builds the compiler in ~1–2s with **0 external crates** (`lto = "thin"`, stripped release binary).
- **Bun** (`>= 1.1`, recommended) **or Node.js** (`>= 22.5` for native `node:sqlite`) — runs generated servers & inline tests with **0 npm packages**.

Verify your local toolchain in one command:

```bash
./target/release/aether doctor
```

---

## 1. Build the Compiler

```bash
git clone https://github.com/bujosa/aether.git
cd aether
cargo build --release
```

Run the full compiler & runtime test suite (90 tests across Bun and Node):

```bash
cargo test
```

---

## 2. Scaffold a New Project (`aether new`)

Choose from three built-in templates (`fullstack`, `api`, `minimal`):

```bash
./target/release/aether new my-app --template fullstack
cd my-app
```

This creates:
- `app.ae` — runnable full-stack app with `model`, `service`, `view`, `route`, and inline `test`
- `aether.json` — project manifest
- `.env.example` & `.gitignore`

---

## 3. Check, Context & Test in Milliseconds

```bash
# Single-call ~400-token project snapshot (ideal for AI agents)
aether context app.ae

# Static type, effect, FK, route & UI check
aether check app.ae

# Auto-fix common typos, missing `uses [...]`, or JS/TS habits
aether fix app.ae

# Run inline tests with isolated :memory: SQLite per test
aether test app.ae
```

---

## 4. Develop with Live Hot-Reload (`aether dev`)

```bash
aether dev app.ae --port 3000
```

`aether dev` watches all imported `.ae` files, `.mjs` FFI modules, and `.env`, recompiles in ~2ms, streams SSE Hot Module Reload (`/_aether/hmr`), and shows an instant compile-error overlay in the browser if something breaks.

Your server automatically exposes:
- `http://localhost:3000/` — Reactive Web SPA
- `http://localhost:3000/_aether/docs` — Zero-dep interactive API Explorer
- `http://localhost:3000/_aether/openapi.json` — Live OpenAPI 3.1.0 schema (Gzip + ETag)
- `http://localhost:3000/_aether/health` — Runtime health probe (`aether-v0.9`)
- `http://localhost:3000/_aether/events` — Transaction-safe real-time SSE stream

---

## 5. Production Build (`--minify`)

```bash
aether build app.ae --target all --out dist --minify
```

Outputs:
- `dist/server/server.mjs` — Tree-shaken, minified Node/Bun HTTP server with automatic **Gzip**, **ETag `304`**, **SQLite WAL + Foreign Keys**, **@cache**, **@rate_limit**, **OpenAPI 3.1**, and **Cron jobs**.
- `dist/web/` — Deduplicated, tree-shaken, minified `index.html`, `app.js`, and `styles.css`.
- `dist/mobile/` — Ready-to-run React Native / Expo project (`App.tsx`, `package.json`, `app.json`).

Run production:

```bash
PORT=3000 AETHER_LOG=json bun dist/server/server.mjs
# or: PORT=3000 node dist/server/server.mjs
```
