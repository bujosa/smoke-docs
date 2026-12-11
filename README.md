<div align="center">

# ✦ Aether Documentation

**Official guides, language specification, AI-Agent Protocol reference, `llms.txt`, and interactive documentation portal for Aether (`.ae`).**

[![Docs Version](https://img.shields.io/badge/docs-v1.3.0-6366f1?style=flat-square)](https://github.com/bujosa/aether-docs)
[![Built in Aether](https://img.shields.io/badge/built%20in-Aether%20(.ae)-10b981?style=flat-square)](docs.ae)
[![Compiler](https://img.shields.io/badge/compiler-bujosa%2Faether-f97316?style=flat-square)](https://github.com/bujosa/aether)
[![Showcase App](https://img.shields.io/badge/example-bujosa%2Faether--todo-0ea5e9?style=flat-square)](https://github.com/bujosa/aether-todo)

[Aether Source (`docs.ae`)](docs.ae) · [Interactive Portal (`index.html`)](index.html) · [AI Spec (`llms.txt`)](llms.txt) · [Compiler Repo](https://github.com/bujosa/aether)

</div>

---

## Documentation Index

| # | Guide | Summary |
|---|---|---|
| ⚡ | [`llms.txt`](llms.txt) | Machine-optimized AI-agent index + canonical `v0.9` language spec for instant LLM ingestion |
| 01 | [Getting Started](guides/01-getting-started.md) | Build the zero-dep Rust compiler, scaffold with `aether new`, run `aether dev`, and ship `--minify` bundles |
| 02 | [Language Guide](guides/02-language-guide.md) | `import`, `enum`, `model` (`@ref`/`@index`/`@unique`), `service` (REST/Webhooks/Cron/`@cache`/`@rate_limit`), `view`, `route`, `test`, `Option`/`Result`, `match`, `while`, raw strings, maps & stdlib |
| 03 | [Effects & Boundaries](guides/03-effects-and-boundaries.md) | Explicit capabilities (`uses [...]`), static Server/Web/Mobile enforcement, auth, `http`, `fs`, `env`, `net` & `extern fn` |
| 04 | [UI Component Catalog](guides/04-ui-components.md) | All 31 declarative UI primitives, layout tokens, stateful components + `Slot()`, `on_live` SSE & Mobile Expo parity |
| 05 | [AI-Agent Protocol](guides/05-ai-agent-protocol.md) | `aether context`, `aether spec`, 10 native MCP tools, `--json` diagnostics, deterministic `aether fix` & anti-habit healing |
| 06 | [CLI Reference](guides/06-cli-reference.md) | All 14 CLI commands, `--minify` & runtime optimization benchmarks, exit codes, and error catalog (`E0021`–`E0406`) |
| 07 | [Roadmap](guides/07-roadmap.md) | Delivered milestones (`v0.3` → `v0.9`) and path to `v1.0` |
| 08 | [v0.3 Release Notes](guides/08-v03-release-notes.md) | Gradual type checker, `enum` + exhaustive `match`, composable views, real `?` + `.ok_or()` |
| 09 | [v0.4 Release Notes](guides/09-v04-release-notes.md) | Multi-file `import`, `match`/`if let` in `render`, stateful components + `Slot()`, multi-route router, SQLite WAL, HMAC-SHA256 Auth |
| 10 | [v0.5 Release Notes](guides/10-v05-release-notes.md) | Relational SQLite + `db.where` + ACID `db.transaction`, `env`/`net`/`json`/`extern`, `aether lsp` + VS Code, live HMR `aether dev`, `aether new`, `Link`/`Textarea`/`Spinner`, module aliases |
| 11 | [v0.6 Release Notes](guides/11-v06-release-notes.md) | Real-time `on_live` SSE reactivity, `@index`/`@unique` & rich SQLite queries, native `aether mcp` server, `aether fmt`, and LSP completion/outline/formatting |
| 12 | [v0.7 Release Notes](guides/12-v07-release-notes.md) | Declarative HTTP/REST & Webhooks (`@get`–`@delete`), `@every`/`@cron` jobs, Mobile parity (`device.*`, Toast, AsyncStorage, Expo), `Tabs`/`Avatar`/`Table`, raw strings, maps, `while`, scrypt & `fs` |
| 13 | [v0.8 Release Notes](guides/13-v08-release-notes.md) | Auto OpenAPI 3.1.0 (`/_aether/openapi.json` & `/_aether/docs`), `@rate_limit`, DB-invalidated `@cache`, `@ref` Foreign Keys, `db.exists`/`patch`/`delete_where`, universal `log`/`rand`/`time`, `..=`, webhook HMAC & `aether doctor` |
| 14 | [v0.9 Release Notes](guides/14-v09-release-notes.md) | AI-Agent Context Engine (`aether context` + `aether_context`), `llms.txt`, `CodeBlock`, `ui.copy()`, `theme: "docs"`, dogfooded `docs.ae` portal & `v0.8.1` Ultra-Optimization Engine (**-88.3% wire Web JS**) |
| 15 | [v0.10 Release Notes](guides/15-v010-packages-and-migrations.md) | **Capability-Sandboxed Package System** (`aether new --template package`, `aether add`, `aether install`, `aether.lock` SHA-256, `aether pkg audit\|pack`, `E0309`), typed `db.children`/`db.parent`, `aether migrate` & **12 MCP tools** |
| 16 | [v1.0.0 GA Release Notes](guides/16-v100-release-notes.md) | **Optimistic UI (`optimistic { ... }`)**, zero-dep **Bidirectional RFC 6455 WebSockets & Presence (`on_channel` + `realtime.*`)**, **Edge Worker target (`--target edge`)**, **Live Playground in `docs.ae`**, `.vsix` & `install.sh` |
| 17 | [v1.1.0 Release Notes](guides/17-ai-observability-v110.md) | **Native AI/LLM Stdlib (`uses [ai]`, `ai.complete`/`extract`/`embed`/`cosine`/`mock`)**, **Prometheus `/_aether/metrics` + `Server-Timing` + `X-Request-Id`**, **Compiled Web SEO/SSR Shell**, **`aether bench`** & **13th MCP tool** |
| 18 | [v1.2.0 Release Notes](guides/18-fullstack-v120.md) | **Live `ai.stream` over WebSockets**, **`db.search`**, **PostgreSQL DDL (`--dialect postgres`)**, **Zero-Dep Turso/LibSQL Cloud Sync**, **`/_aether/upload` + `FileUpload` (#33)**, **`aether deploy`** & **14 MCP tools** |
| 19 | [v1.3.0 Release Notes](guides/19-enterprise-v130.md) | **Durable Queues (`@worker` + `queue.*` + `/_aether/queues`)**, **Transactional `email.*` (`/_aether/mailbox`)**, **AES-256-GCM `crypto.*` + `http.cookie`**, **SVG `Chart` (#34) & `Accordion` (#35)**, **`aether sdk --lang ts\|python`** & **15 MCP tools** |

---

## Interactive Documentation Website — **Built 100% in Aether (`.ae`)!**

This repository's interactive documentation site, REST search API, OpenAPI 3.1 schema, and Mobile Docs Reader are **dogfooded directly in Aether**:

- [`docs.ae`](docs.ae) — Root Reactive UI (`view DocsPortal`, `theme: "docs"`, native syntax-highlighted `CodeBlock`, `ui.copy`, instant search, interactive 32-primitive UI catalog & error-code filter)
- [`docs/models.ae`](docs/models.ae) — Shared data models (`DocSection`, `BenchmarkItem`, `CliCommand`, `McpToolEntry`, `ErrorCodeEntry`, `ReleaseEntry`)
- [`docs/content.ae`](docs/content.ae) — All 9 `v0.9.1` sections, real optimization benchmarks, canonical AI spec & pure search helpers
- [`docs/api.ae`](docs/api.ae) — Live REST API (`@get "/api/docs/sections"`, `/search`, `/spec`, `/benchmarks`, `/errors`, `@cache`, `@rate_limit`) + inline `test` blocks

Compiled outputs (`aether build docs.ae --target all --out dist --minify`):
- **Static Web (GitHub Pages / Vercel / Cloudflare Pages):** [`index.html`](index.html), [`app.js`](app.js), [`styles.css`](styles.css)
- **Full-Stack Server + REST API + `/_aether/docs`:** [`dist/server/server.mjs`](dist/server/server.mjs)
- **Mobile Docs Reader (React Native / Expo):** [`dist/mobile/App.tsx`](dist/mobile/App.tsx)

### Run Locally

```bash
# Option A: Full-stack Aether server (Web + REST API + OpenAPI 3.1 + /_aether/docs + Gzip/ETag)
PORT=3125 bun dist/server/server.mjs

# Option B: Pure static preview (zero backend required!)
python3 -m http.server 4173

# Rebuild & run inline tests with the Aether compiler
aether check docs.ae && aether test docs.ae
aether build docs.ae --target all --out dist --minify
```
