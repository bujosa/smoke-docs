<div align="center">

# ✦ Aether Documentation

**Official guides, language specification, AI-Agent Protocol reference, and interactive documentation site for Aether (`.ae`).**

[![Docs Version](https://img.shields.io/badge/docs-v0.8-6366f1?style=flat-square)](https://github.com/bujosa/aether-docs)
[![Compiler](https://img.shields.io/badge/compiler-bujosa%2Faether-f97316?style=flat-square)](https://github.com/bujosa/aether)
[![Showcase App](https://img.shields.io/badge/example-bujosa%2Faether--todo-10b981?style=flat-square)](https://github.com/bujosa/aether-todo)

[Compiler Repo](https://github.com/bujosa/aether) · [Todo App Showcase](https://github.com/bujosa/aether-todo)

</div>

---

## Documentation Index

| # | Guide | Summary |
|---|---|---|
| 01 | [Getting Started](guides/01-getting-started.md) | Build the compiler and launch your first full-stack `.ae` app in 2 minutes |
| 02 | [Language Guide](guides/02-language-guide.md) | `model`, `service`, `view`, `route`, `fn`, `test`, `Option`/`Result`, `match`, contracts |
| 03 | [Effects & Boundaries](guides/03-effects-and-boundaries.md) | Explicit capabilities (`uses [...]`) and static Server/Web/Mobile enforcement |
| 04 | [UI Component Catalog](guides/04-ui-components.md) | Declarative components compiling to both Web DOM and React Native / Expo |
| 05 | [AI-Agent Protocol](guides/05-ai-agent-protocol.md) | `aether spec`, `--json` diagnostics, `aether fix`, anti-habit healing, `outline` |
| 06 | [CLI Reference](guides/06-cli-reference.md) | Complete CLI commands, flags, exit codes, and JSON payloads |
| 07 | [Roadmap](guides/07-roadmap.md) | Evolution from v0.3 to v1.0 (Live Queries, SQLite, Modules, MCP, WASM) |
| 08 | [v0.3 Release Notes](guides/08-v03-release-notes.md) | Gradual type checker, `enum` + exhaustive `match`, composable views, real `?` + `.ok_or()` |
| 09 | [v0.4 Release Notes](guides/09-v04-release-notes.md) | Multi-file `import`, `match`/`if let` in `render`, stateful components + `Slot()`, multi-route router, SQLite WAL, HMAC-SHA256 Auth |
| 10 | [v0.5 Release Notes](guides/10-v05-release-notes.md) | Relational SQLite + `db.where` + ACID `db.transaction`, `env`/`net`/`json`/`extern`, `aether lsp` + VS Code, live HMR `aether dev`, `aether new`, `Link`/`Textarea`/`Spinner`, module aliases |
| 11 | [v0.6 Release Notes](guides/11-v06-release-notes.md) | Real-time `on_live` SSE reactivity, `@index`/`@unique` & rich SQLite queries (`_gt`/`_contains`/`_in`/`order_by`/`limit`/`offset`), native `aether mcp` server, `aether fmt`, and LSP completion/outline/formatting |
| 12 | [v0.7 Release Notes](guides/12-v07-release-notes.md) | Declarative HTTP/REST & Webhook routes (`@get`/`@post`/`@put`/`@patch`/`@delete`), background `@every`/`@cron` jobs, first-class Mobile parity (`device.*`, Toast, AsyncStorage, Expo scaffold), `Tabs`/`Avatar`/`Table`, raw strings, map literals, `while`, scrypt passwords & sandboxed `fs` |
| 13 | [v0.8 Release Notes](guides/13-v08-release-notes.md) | Auto OpenAPI 3.1.0 (`/_aether/openapi.json` & `aether openapi` & MCP `aether_openapi`), interactive `/_aether/docs` Explorer, `@rate_limit`, DB-invalidated `@cache`, `@ref` Foreign Keys (`restrict`/`cascade`/`set_null`), `db.exists`/`patch`/`delete_where`, universal `log`/`rand`/`time`, `..=`, HMAC webhook crypto, `http.header` & `aether doctor` |

---

## Interactive Documentation Website

This repository also includes a zero-dependency interactive docs site in [`index.html`](index.html) (ready for **GitHub Pages**, **Vercel**, or **Cloudflare Pages**).

To preview locally:

```bash
python3 -m http.server 4173
# Open http://localhost:4173
```
