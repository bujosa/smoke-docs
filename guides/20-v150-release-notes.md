# Orkalio v1.5.0 Release Notes

Orkalio **v1.5.0** brings full-stack native C11 parity, true server-side rendering with safe data prefetching and in-place hydration, pure-Rust Source Map v3 generation, a **3.66×** speedup to the zero-toolchain direct native ARM64/x86_64 backend, typed raw SQL, and first-class `node:*` / `npm:*` interop—all inside a single zero-crate Rust compiler binary.

## Highlights

### 1. Full-Stack C11 Native Parity, Pooled PostgreSQL & Native SSE (`--target c`)
- Compiles complete multi-module apps (including the 11-file **OrkaFlix** streaming clone into a **`246 KB`** native binary running in **`3.20 MB` RSS**).
- Adds `enum` + payload `match`, `?` (`Try`), `.ok_or()`, immutable `.with()`, `List`/`String` helpers, `@before`/`@after`/`@middleware`/`@use`/`@on_error`, arena-scoped `http.ctx` & response headers/cookies, parameterized CRUD + pagination, and native **`on_live` SSE streaming** over `GET /_aether/events`.
- Replaces single-connection Postgres locking with a thread-safe `libpq` connection pool (`ORKALIO_PG_POOL`, default 8) with auto-reconnect, and tunes the `kqueue`/`epoll` reactor (256-event batching, tighter buffers, 43% lower RSS at 256 concurrent connections).

### 2. True SSR + Safe `on_mount` Data Prefetching + In-Place Hydration
- Node (`dist/server/ssr.mjs`) and Edge (`worker.mjs`) render every routed view server-side (`X-Aether-Render: server`) with per-route `<title>`, description, OpenGraph metadata, and theme attributes.
- Statically safe public/GET `on_mount` service calls prefetch database records in-process on the server (with a 250 ms timeout guard and strict compile-time exclusion of `@auth`, `@use`, and mutating methods), embed XSS-safe JSON state in `<script id="__ae_ssr_state">`, and hydrate DOM nodes in place with zero flicker or lost user input.

### 3. Pure-Rust Source Map v3 (`.js.map`)
- Zero-dependency Base64 VLQ encoder emitting `dist/web/app.js.map` and `dist/server/server.mjs.map` with exact `.oki` file, line, and column mappings preserved even through `--minify`.
- Browser maps automatically strip server-only service lines while preserving line offsets; `server.mjs` serves `.map` files as `application/json; charset=utf-8`.

### 4. 3.66× Faster Zero-Toolchain Direct Native ARM64/x86_64 (`--target bin`)
- Adds zero-frame leaf functions (caller-saved registers `x12..x15, x6, x7`), minimal exact-sized prologues, shrink-wrapped base-case early returns, callee-saved call-temp registers, zero-stack 1-arg calls, and fused compare / power-of-two bit-test branching.
- Cuts `fib(40) + count_primes(500k)` from **924.6 ms → 252.5 ms** (faster than Go 1.26's `261.9 ms`) while keeping **~6.8 ms** compiles and **`16.2 KB`** signed Mach-O binaries with zero external toolchain.

### 5. Typed Raw SQL & First-Class `node:*` / `npm:*` Interop
- `db.sql("Model", query, [params]) -> List<Model>` (`uses [db.read]`, statically blocks mutating SQL via `E0305`, hydrates rows across SQLite, PostgreSQL with auto `? -> $N`, and MySQL).
- `db.exec(query, [params]) -> Int` (`uses [db.write]`, supports heterogeneous parameter lists).
- Direct `extern fn ... from "node:crypto"`, `from "npm:stripe"`, and `from "@scope/pkg"` with ESM + CommonJS `default` fallback and preserved `E0043` / `E0308` security boundaries.

### 6. Modular Folder Barrels & Declarative HTTP Middleware
- Folder imports (`import "./models"`, `import "./middleware" as mw`) automatically resolve `index.oki` / `mod.oki` / `lib.oki`.
- Declarative `@before`, `@after`, `@middleware`, `@use(...)`, and `@on_error` compose cleanly across Node, Edge, and Native C11 without manual `next()` chains.
