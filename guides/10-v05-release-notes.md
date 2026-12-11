# Aether v0.5.0 Release Notes

**Aether v0.5.0** turns Aether into a production-capable, effortless full-stack language — built in parallel by **Claude Fable 5.2** (Core Compiler, Relational SQLite, Interop, Module Aliases) and **Gemini 4 Neon** (LSP, VS Code Extension, Live HMR Dev Server, Scaffolder, UI Primitives) with **0 external Rust crates** and **0 external npm dependencies**.

---

## 1. Relational Per-Model SQLite + `db.where` + ACID `db.transaction`

- **One SQLite table per `model`** (`"Product"`, `"Order"`, `"Review"`, ...) with typed columns (`TEXT`, `INTEGER`, `REAL`, nullable `Option`, JSON for `List`/`Map`/payload enums) and automatic schema evolution (`ALTER TABLE ADD COLUMN` at boot + one-time migration from v0.4 `aether_records`).
- **Indexed SQL queries (`db.read`):** `db.where("Review", product_id: id)`, `db.first("Order", id: oid)`, `db.count("Review", product_id: id)` with parameterized SQL and compile-time field/type checking (`E0116`–`E0119`).
- **ACID Transactions (`db.write`):** `db.transaction(() => { ... ok(order) })` uses `BEGIN IMMEDIATE` + nested `SAVEPOINT`s, allows `?` inside transaction lambdas, and **rolls back automatically on `err(...)` or `?` bail** (`E0405`, `E0306`).
- **Strict `db.insert` + `db.upsert`** + **64-bit `uid()`** + **validated RPC argument decoders** (`__ae_decode_<Model>`) enforcing field shapes, defaults, and `where` constraints at the HTTP boundary.

---

## 2. External World Interop (`env`, `net`, `json`, `extern fn`)

- **`env.get(k) -> Option<String>`** and **`env.require(k) -> Result<String, String>`** (`uses [env]`, server-only), plus test-only `env.set(k, v)` (`E0307`).
- **`net.get(url, ...)`** / **`net.post(url, body, ...)`** returning `Result<String, String>` (`uses [net]`, auto-awaited, 10s default timeout, non-2xx → `Err`), plus test-only **`net.mock(pattern, status, body)`**.
- **`json.encode(x)`** and **`json.decode("Model", text) -> Result<Model, String>`**.
- **`extern fn name(a: T) -> R from "./mod.mjs" uses [server.x | client.x | shared.x]`**: effect-tracked JS/TS FFI partitioned automatically across Server, Web, and Mobile bundles (`E0308`, `E0043`).

---

## 3. Effortless DX (`aether new`, Live `aether dev`, `aether lsp`, VS Code Extension)

- **`aether new <name> [--template fullstack|api|minimal]`**: scaffolds clean multi-file projects with `aether.json`, `.env.example`, `.gitignore`, and `AGENTS.md`.
- **Live-reloading `aether dev`**: polls all imported `.ae` files, `extern` modules, and `.env` every 200ms; persists `.aether-dev/secret`; serves SSE `/_aether/hmr` with instant browser reload and a live compile-error overlay without polluting production `aether build` output.
- **Zero-dependency Language Server (`aether lsp`)** + **`editors/vscode/`** extension (no `npm install` needed!): TextMate `.ae` syntax highlighting, live multi-file UTF-16 diagnostics, hover signatures & RPC paths, go-to-definition, and 1-click quick fixes from compiler `suggested_fixes`.

---

## 4. Richer UI Primitives, Typed Layout Tokens & Module Aliases

- **New UI primitives on Web & Mobile:** `Link(to, label, variant)` (real SPA `<a>` + `Linking.openURL`), `Textarea(value: bind s, rows, max_length, on_submit)` (IME-safe + Ctrl/Cmd+Enter), and `Spinner(label, size)`.
- **Typed layout tokens (`E0137`):** `width`, `grow`, `radius`, `tone`, `hide_on` on layout containers; `storage.local` and auth tokens upgraded to `localStorage`.
- **Module aliases & selective imports:** `import "./models.ae" as m` and `import { Product, Cart as C } from "./models.ae"` (`E0042`, `E0045`), plus full transitive async call-graph inference (`E0305`) and named-argument reordering across all targets.
