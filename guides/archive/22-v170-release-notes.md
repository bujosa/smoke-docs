# Onza v1.7.0 Release Notes

**Onza v1.7.0** elevates language expressiveness, single-binary C11 SaaS parity, Pro IDE/LSP refactoring, and internal runtime naming consistency.

## Highlights

- **First-Class `impl` Methods on Models & Enums**: Attach static associated functions (`Rect.square(3.0)`) and instance methods (`rect.area()`, with `self`) to any `model` or `enum` with chaining, named arguments, `uses [...]` effects, cross-file module aliases (`impl m.Money { ... }`), `E0150`/`E0151` diagnostics, and zero-overhead static dispatch across Web, Server, Mobile, Edge, Native Rust, Zig, and Native C11 (`--target c`).
- **Interactive `onza repl` & Filtered Watch Testing**: Start an interactive session with `onza repl` (supporting multi-line models, `impl` blocks, `let` bindings, `:list`, `:reset`, `:quit`), filter test suites with `onza test --filter <pattern>`, and re-run on save with `onza test --watch`.
- **Native C11 SaaS Parity (`--target c`)**:
  - **Typed Raw SQL**: `db.sql("Model", query, params)` (column-by-name decoding) and `db.exec(query, params)` on both SQLite WAL and pooled `libpq` PostgreSQL with automatic `? -> $N` placeholder rewriting.
  - **Background Workers & Schedules**: Native `@worker "topic"`, `@retries N`, `@every N`, `queue.enqueue`/`pending`/`dead_letters`/`retry`/`drain`, and `GET /_onza/queues` running on a dedicated POSIX background thread (controlled via `ONZA_DISABLE_JOBS=1`).
  - **Outbound HTTP (`net.get`, `net.post`)**: Zero-header `dlopen` integration with system `libcurl` (`timeout_ms`, `auth`, `content_type`).
  - **Binary & Multipart File Uploads**: Native `POST /_onza/upload` + `GET /_onza/files/:key` (plus `/_onza/uploads/:key`) supporting embedded binary bytes, `multipart/form-data`, filename sanitization, `X-Content-Type-Options: nosniff`, and `ONZA_UPLOAD_ACCESS=private` per-user Bearer auth.
- **Pro IDE / LSP Upgrade (`onza lsp` + `bujosa/onza-vscode` v1.7.0)**: Cross-file **Find All References** (`textDocument/references`), safe **Workspace Rename** (`textDocument/prepareRename` + `textDocument/rename`), compiler-inferred **Inlay Type Hints** (`textDocument/inlayHint`), and disambiguated receiver dot-completion & go-to-definition on `impl` methods (`r.area()`).
- **Clean Runtime Naming Sweep**: Standardized `X-Onza-Render`, `X-Onza-Cache`, `dist/mobile/onza-runtime.js`, and default `.onza-data/` directory (automatically falling back to existing `.aether-data/` for seamless upgrades).
