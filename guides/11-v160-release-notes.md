# Onza v1.6.0 Release Notes

**Onza** (`.oz` / `.onza`) ships with its new **Jaguar** brand identity, unified CLI, complete Web/Mobile/API/Middleware documentation, and full-stack native C11 performance.

## Highlights

- **New Identity — Onza & the Jaguar Mark**: Primary `onza` binary, `.oz` / `.onza` source files, `onza.json` manifests, `ONZA_*` environment variables, `/_onza/*` built-in observability & RPC routes, `OnzaClient` TS/Python SDKs, and custom obsidian/amber Jaguar SVG assets (`onza.svg`, `onza-dark.svg`, `onza-symbol.svg`, `onza-symbol-dark.svg`).
- **Complete Documentation Suite**: New end-to-end compiler-verified guides for [Web Apps & True SSR](07-web-apps.md), [Mobile Apps (iOS & Android / Expo SDK 52)](08-mobile-apps.md), [REST APIs, Multi-DB & Native C11](09-apis-and-databases.md), and [Modular Architecture & HTTP Middleware](10-middleware-and-modules.md).
- **Native C11 Full-Stack Parity (`--target c`)**: Lock-free per-thread `SQLITE_OPEN_NOMUTEX` WAL readers, 64-shard zero-churn `@cache`, O(1) `PRAGMA user_version` warm boot (`6.91 ms` to HTTP 200), pooled `libpq` PostgreSQL (`ONZA_POSTGRES_URL`, `ONZA_PG_POOL`), native `on_live` SSE streaming, `List.sorted`/`take`/`skip`/`reverse`, RFC-compliant `HEAD`, `Page(width: "full" | "wide" | "lg" | "md" | "sm")`, and zero-warning `-Wall -Wextra -Werror` C11 codegen.
- **Zero-Dependency VS Code, Cursor & Antigravity Extension (`bujosa/onza-vscode`)**: Native `onza lsp` client, `onza.*` commands, `.oz`/`.onza` syntax highlighting, snippets, auto-discovery of `~/.local/bin/onza`, and Jaguar icon.
- **Ecosystem Repositories**: [`bujosa/onza`](https://github.com/bujosa/onza) · [`bujosa/onza-docs`](https://github.com/bujosa/onza-docs) · [`bujosa/onza-vscode`](https://github.com/bujosa/onza-vscode) · [`bujosa/onza-todo`](https://github.com/bujosa/onza-todo) · [`bujosa/onza-flix`](https://github.com/bujosa/onza-flix).
