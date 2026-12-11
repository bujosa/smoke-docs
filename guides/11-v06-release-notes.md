# Aether v0.6.0 Release Notes — Real-Time, Queryable & AI-Native

Aether v0.6.0 brings **real-time full-stack reactivity**, **indexed & rich relational SQLite queries**, a **zero-dependency Model Context Protocol (MCP) server**, a **canonical formatter**, and **full IDE intelligence** — still with **0 external Rust crates** and **0 npm packages** in Backend/Web/VS Code.

---

## 1. Real-Time Live Reactivity (`on_live` + SSE `/_aether/events`)

Views can now subscribe declaratively to backend database mutations:

```aether
view ShopApp() uses [ui, net] {
  on_live [Product, Order] {
    refresh_live()
  }
}
```

- **Transaction-safe backend hub:** `GET /_aether/events?models=Product,Order` streams Server-Sent Events (`event: change`) ONLY when writes commit — rolled-back `db.transaction` blocks never emit ghost events.
- **Compile-time safety:** every model name in `on_live [...]` is validated against declared `model`s (`E0116` with typo auto-fix) and enforces `uses [..., net]` (`E0300`).
- **Web & Mobile codegen:** Web connects via `EventSource` with 60ms micro-debounce, exponential backoff reconnect, and automatic cleanup on view/route/component unmount; Mobile wires `useEffect` teardown seamlessly.

---

## 2. Declarative `@index` / `@unique` + Rich Typed SQLite Queries

```aether
model Product {
  id: String
  @unique sku: String
  @index category: String
  @index price_cents: Int
}
```

- **`@index` & `@unique`:** compile directly to SQLite `CREATE [UNIQUE] INDEX IF NOT EXISTS` during boot migration and enforce uniqueness identically on the JSON fallback driver (preserving SQL `NULL` uniqueness semantics for `Option<T>`).
- **Rich `db.where` / `db.first` / `db.count` operators:**
  - `_gt`, `_gte`, `_lt`, `_lte`, `_ne`, `_contains` (case-insensitive `LIKE` with `%`/`_` escaped safely), and `_in` (`List<T>`).
  - `order_by: "price_cents"` (ASC) or `"-price_cents"` (DESC), `limit: Int`, and `offset: Int`.
  - 100% statically checked at compile time (`E0117` / `E0118` / `E0110` / `E0102`) with typo auto-fixes, and 100% parameterized SQL.
- **Compound assignment:** `*=` and `/=` join `+=` and `-=`.

---

## 3. Native AI-Agent MCP Server (`aether mcp`) & Canonical Formatter (`aether fmt`)

- **`aether mcp`:** zero-dependency stdio MCP server (`2024-11-05`) exposing 8 structured tools for AI agents:
  `aether_spec`, `aether_check`, `aether_fix`, `aether_outline`, `aether_test`, `aether_build`, `aether_symbol` (read exact source & signature of a single symbol), and `aether_fmt`.
- **`aether fmt <file.ae> [--write|--check]`:** canonical 2-space, comment-preserving, idempotent formatter built with a delimiter-origin stack.

---

## 4. Full IDE Intelligence (`aether lsp` + VS Code / Cursor)

- **`textDocument/completion`:** context-aware autocomplete after `.` (`db.*`, `ui.*`, `env.*`, `net.*`, `json.*`, `auth.*`, `Service.method`, `Enum.Variant`, `Model.field`), after `@` (`@index`, `@unique`), plus keywords, symbols, and UI primitives.
- **`textDocument/documentSymbol`:** hierarchical Outline & Breadcrumbs (models → fields, enums → variants, services → endpoints, views → states/deriveds/actions).
- **`textDocument/formatting`:** native Format Document wired directly into `editors/vscode/extension.js` (still zero npm dependencies).
