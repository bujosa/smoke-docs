# 14 · Aether v0.9 & v0.8.1 Release Notes

**AI-Agent Context Engine + Ultra-Optimization Pipeline + Docs Portal Overhaul.**

---

## 1. AI-Agent Context Engine (`v0.9.0`)

Designed specifically for autonomous coding agents so they understand an entire multi-file full-stack Aether project in **one single ~400-token call** instead of 4–6 file reads and CLI invocations:

- **New CLI command:** `aether context <file.ae> [--json]`
  - Emits multi-file module list + line counts, live diagnostics status & auto-fixable count, all `model`s with `@ref`/`@index`/`@unique`, `enum`s, `service`s with REST/Webhook routes, `@cache`, `@rate_limit`, `@every`/`@cron`, `uses [...]`, `route`s, `view`s with `state` and `on_live`, plus function & test counts.
  - On the 4-module `apps/shop.ae` storefront (1,680 lines), the entire snapshot is **< 2.5 KB**.
- **10th Native MCP Tool (`aether_context`):** Exposed via `aether mcp` alongside `aether_spec`, `aether_check`, `aether_fix`, `aether_outline`, `aether_symbol`, `aether_test`, `aether_build`, `aether_fmt`, and `aether_openapi`.
- **`llms.txt` & Interactive Docs Overhaul:** Machine-optimized `llms.txt` index + completely rebuilt zero-dependency interactive docs site (`index.html`) with `⌘K`/`/` search, syntax highlighting, and 1-click **Copy AI Spec**.

---

## 2. Ultra-Optimization Engine (`v0.8.1`)

Deep compiler & runtime pass delivering massive bundle and transfer reductions while staying **100% zero-dependency**:

- **Routed-View Deduplication (`web.rs`):** Root routed views only emit `mount_<View>`, skipping unused `__view_<View>` factory clones (removed ~63 KB of duplicate code on `apps/shop.ae`).
- **Cross-Target Reachability Tree-Shaking (`js_expr.rs`):**
  - Server-only helpers & seed functions are stripped from Web and Mobile bundles.
  - Client-only UI helpers are stripped from the Server bundle.
- **Zero-Dep Minifier (`aether build --minify`):** Safely minifies generated JS (`server.mjs`, `app.js`) and CSS (`styles.css`), preserving strings, template literals, and regexes.
- **Automatic Server Gzip + Static Asset Cache + ETag `304` (`backend.rs`):**
  - Automatic `node:zlib` Gzip compression for JSON responses `>= 1024 B`, pre-gzipped `/_aether/openapi.json`, and in-memory cached static Web assets (`__aeStaticCache`, auto-bypassed in `aether dev`) with `ETag` and `304 Not Modified`.
- **Optimized Rust Release Profile:** `opt-level = 3`, `lto = "thin"`, `codegen-units = 1`, `strip = true`.

### Verified Benchmarks (`apps/shop.ae`)

| Target Asset | `v0.8.0` | `v0.9.0 --minify` | Wire (Gzip) | Savings |
|---|---|---|---|---|
| `web/app.js` | `191,464 B` | `116,300 B` (-39.3%) | **`22,446 B`** | **-88.3%** |
| `web/styles.css` | `28,507 B` | `24,031 B` (-15.7%) | **`5,458 B`** | **-80.9%** |
| `mobile/App.tsx` | `161,523 B` | `133,013 B` (-17.6%) | — | **-17.6%** |
| `server/server.mjs` | `143,436 B` | `128,404 B` (-10.5%) | — | **-10.5%** |

---

## 3. Dogfooded Documentation Portal & `v0.9.1` Primitives

- **New Primitive #32 — `CodeBlock(code, lang?, title?, copyable?)`:** First-class cross-platform code viewer with zero-dep XSS-safe pure-VDOM Aether syntax highlighting + 1-click Copy button on Web and native dark monospace card on Mobile.
- **New Client Helper — `ui.copy(text)`:** Cross-platform clipboard copy with automatic fallback on HTTP localhost.
- **New `theme: "docs"` + Subpath-Safe Static Builds:** Sticky 2-column dark glass docs layout (`.ae-page-docs .ae-split`, `.ae-card-sidebar`, `.ae-btn-nav`) and automatic relative `./styles.css` / `./app.js` for single-route apps so compiled Web bundles deploy cleanly to GitHub Pages subpaths as well as Aether servers.
- **Dogfooded in Aether (`docs.ae`):** The entire `aether-docs` portal, live REST search API (`/api/docs/*`), OpenAPI 3.1 schema, and Mobile Docs Reader are now compiled from modular `.ae` files (`docs.ae` + `docs/{models,content,api}.ae`).

---

## 4. Quality Gate

- **91 / 91 Rust tests passing** on both **Bun 1.3.11** and **Node 24.1.0** with **0 warnings**.
- `node --check` verified on all minified Server & Web outputs and `editors/vscode/extension.js`.
- Runtime health banner bumped to `"runtime": "aether-v0.9"`.
