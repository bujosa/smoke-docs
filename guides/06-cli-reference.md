# 06 · CLI Reference, Optimization & Error Codes (v0.9)

All 14 commands run in a single self-contained Rust binary (**0 external crates**).

---

## 1. Command Reference

| Command | Flags | Speed | Description |
|---|---|---|---|
| `aether spec` | — | `<1ms` | Prints the ~1,000-token canonical `v0.9` AI-agent reference |
| `aether context <file>` | `--json` | `~1ms` | Single-call ~400-token project snapshot (files, health, models, APIs, views, tests) |
| `aether check <file>` | `--json` | `~1ms` | Runs parser, resolver, type, effect, FK, route, cron & UI checkers |
| `aether fix <file>` | `--json` | `~2ms` | Deterministically applies all compiler `suggested_fixes` across imported modules |
| `aether fmt <file>` | `--write`, `--check` | `<1ms` | Canonical 2-space comment-preserving formatter |
| `aether outline <file>` | `--json` | `~1ms` | Token-compact semantic outline of symbols, effects, and routes |
| `aether openapi <file>` | `--out <path>` | `~1ms` | Emits OpenAPI 3.1.0 JSON schema for all REST & RPC endpoints |
| `aether test <file>` | `--json` | `~1ms` | Runs inline `test` blocks in isolated `:memory:` SQLite |
| `aether build <file>` | `--target server\|web\|mobile\|all`, `--out <dir>`, `--minify` | `~2ms` | Compiles tree-shaken bundles; `--minify` strips whitespace/comments across JS & CSS |
| `aether dev <file>` | `--port <N>` | `<50ms` | Full-stack dev server with file watcher, `.env` reload, SSE HMR & browser error overlay |
| `aether new <name>` | `--template fullstack\|api\|minimal` | `<10ms` | Scaffolds ready-to-run project with `aether.json` |
| `aether doctor` | `--json` | `~20ms` | Verifies local Node, Bun, SQLite, and Expo toolchain health |
| `aether lsp` | — | `<2ms` | Zero-dep LSP over stdio (diagnostics, hover, definition, completion, outline, format) |
| `aether mcp` | — | `<2ms` | Zero-dep Model Context Protocol stdio server (10 AI-agent tools) |

**Exit Codes:** `0` = success · `1` = compile/check/test errors · `2` = CLI usage or I/O error.

---

## 2. Production Optimization Pipeline (`v0.8.1`+)

When building with `aether build app.ae --target all --out dist --minify`:

1. **Routed-View Deduplication:** Top-level routed views emit only `mount_<View>` (never duplicate `__view_<View>` factory clones).
2. **Cross-Target Reachability Tree-Shaking:** Server-only seeders & helpers are stripped from Web/Mobile; client-only UI helpers are stripped from Server.
3. **Zero-Dep JS/CSS Minifier:** Preserves strings, template literals, and regexes while eliminating comments and redundant whitespace.
4. **Runtime Compression & HTTP Caching:**
   - Automatic `node:zlib` Gzip compression for JSON `>= 1024 B`, `/_aether/openapi.json` (pre-gzipped at startup), and static Web assets.
   - In-memory static asset cache (`__aeStaticCache`, auto-bypassed in `aether dev`) with strong `ETag` and `304 Not Modified`.

### Measured Benchmarks (`apps/shop.ae` — 4-module, 1,680-line e-commerce showcase)

| Asset | Before (`v0.8.0`) | After `--minify` (`v0.9.0`) | Wire (Gzip) | Total Reduction |
|---|---|---|---|---|
| `web/app.js` | `191,464 B` | `116,300 B` (-39.3%) | **`22,446 B`** | **-88.3%** |
| `web/styles.css` | `28,507 B` | `24,031 B` (-15.7%) | **`5,458 B`** | **-80.9%** |
| `mobile/App.tsx` | `161,523 B` | `133,013 B` (-17.6%) | — | **-17.6%** |
| `server/server.mjs` | `143,436 B` | `128,404 B` (-10.5%) | — | **-10.5%** |

---

## 3. Diagnostic Error Code Families

| Range | Domain | Examples |
|---|---|---|
| `E0001`–`E0039` | Lexer, parser & LLM anti-habit recovery | `const`/`===`/`await`/`::`/`null` auto-fixable, `E0021` `extern` syntax |
| `E0040`–`E0049` | Module graph & FFI files | `E0040` import cycle, `E0041` missing file, `E0042` unknown export, `E0043` missing `.mjs`, `E0045` alias shadow |
| `E0100`–`E0119` | Declarations, gradual types & DB schema | `E0100` duplicate decl/route, `E0102` arity/job params, `E0110`–`E0115` type/field/immutability, `E0116` missing `id: String` |
| `E0120` | Exhaustiveness | Non-exhaustive `match` on enum / `Option` / `Result` / `Bool` |
| `E0130`–`E0142` | UI, Routes, Cron, Policies & FKs | `E0130`–`E0137` UI tags/props/layout tokens, `E0138` reserved `/_aether/` route, `E0139` invalid `@cron`/`@every`, `E0140`–`E0141` `@ref` FK validation, `E0142` invalid `@cache`/`@rate_limit` |
| `E0201` | Effect system | Undeclared effect (always ships with deterministic autofix) |
| `E0301`–`E0308` | Realm & async boundaries | `E0301` server effect in client, `E0302` client effect in server, `E0304`–`E0306` async in pure/render/transaction, `E0308` extern realm mismatch |
| `E0401`–`E0406` | Control flow & propagation | `E0401`–`E0404` `?` / `.ok_or()` rules, `E0406` `break`/`continue` outside loop |
