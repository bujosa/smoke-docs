> Archived roadmap. For the current compiler, see [commands](06-cli-reference.md) and [project templates](01-getting-started.md).

# 07 · Roadmap (`v0.3` → `v1.0`)

Aether ships in rapid, verified, zero-dependency releases — every milestone tested on both **Bun** and **Node 24** with full CI verification.

---

## Shipped Milestones

| Version | Highlights | Status |
|---|---|---|
| **`v0.3`** | Gradual type checker (`E0110`–`E0115`), `enum` + exhaustive `match` (`E0120`), composable views, real `?` + `.ok_or()` | ✅ Shipped |
| **`v0.4`** | Multi-file `import`, `match`/`if let` in `render`, stateful components + `Slot()`, SPA/Mobile Router, SQLite WAL & HMAC-SHA256 Auth | ✅ Shipped |
| **`v0.5`** | Relational SQLite + `db.where` + ACID `db.transaction`, `env`/`net`/`json`/`extern fn`, `aether lsp` + VS Code, `aether dev` HMR, `aether new`, `Link`/`Textarea`/`Spinner` | ✅ Shipped |
| **`v0.6`** | Real-time `on_live` SSE reactivity, `@index`/`@unique` & rich SQLite filters, native `aether mcp` stdio server, `aether fmt`, LSP completion/outline/format, raw strings, maps, `while`, scrypt, `fs`, Mobile Expo parity & `Tabs`/`Avatar`/`Table` | ✅ Shipped |
| **`v0.7`** | Declarative REST & Webhooks (`@get`–`@delete`), `@every`/`@cron` background jobs, `@ref` Foreign Keys (`restrict`/`cascade`/`set_null`), `db.exists`/`patch`/`delete_where`, universal `log`/`rand`/`time`, `..=`, webhook HMAC & `http.header` | ✅ Shipped |
| **`v0.8`** | Auto OpenAPI 3.1.0 (`/_aether/openapi.json` & `/_aether/docs`), `@rate_limit`, DB-invalidated `@cache`, `aether doctor`, security headers, JSON logging & **`v0.8.1` Ultra-Optimization Engine** (dedup views, tree-shaking, `--minify`, Gzip + ETag `304`) | ✅ Shipped |
| **`v0.9`** | **AI-Agent Context Engine**: single-call ~400-token `aether context [--json]`, 10th MCP tool `aether_context`, `llms.txt`, and overhauled searchable zero-dep docs portal | ✅ Shipped |

---

## Road to `v1.0`

1. **Typed Relational Preloads & Versioned Migrations:** Declarative `db.with_refs(...)` / typed `JOIN` preloading over `@ref(Model)` relations and explicit SQL migration snapshots (`aether migrate`).
2. **Optimistic UI & Bidirectional WebSockets:** `optimistic { ... }` view blocks with automatic visual rollback on `Err`, plus typed real-time presence rooms (`channel`).
3. **Distribution & Edge Targets:** Official `.vsix` VS Code / Cursor package, prebuilt macOS/Linux/Windows binaries, and WebAssembly / Edge Worker backend compilation target.
