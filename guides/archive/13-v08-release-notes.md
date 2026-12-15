# Aether v0.8.0 Release Notes (including v0.7.1 & v0.7.2)

This release series transforms Aether into a **production-hardened, self-documenting, relationally enforced full-stack engine** — still with **0 external Rust crates** and **0 external npm packages** in generated Backend/Web code.

---

## v0.8.0 — Production API Engine (OpenAPI 3.1, Explorer, `@rate_limit`, `@cache`)

### 1. Auto-Generated OpenAPI 3.1.0 & Interactive Explorer (`/_aether/docs`)
- Every compiled Aether server now embeds a deterministic **OpenAPI 3.1.0** schema derived directly from your `model`, `enum`, `@get/@post/@put/@patch/@delete`, and RPC ASTs:
  - `GET /_aether/openapi.json` — full OpenAPI 3.1.0 JSON spec (`components.schemas`, `BearerAuth`, `x-aether-ref`, `x-aether-cache-ttl`, `x-aether-rate-limit-rpm`).
  - `GET /_aether/docs` — zero-dependency interactive API Explorer with Bearer token input and live **"Try it out"** execution.
- New CLI & MCP tools:
  - `aether openapi <file.ae> [--out openapi.json]`
  - `aether doctor [--json]` (verifies Bun, Node, and SQLite driver availability)
  - MCP tool `aether_openapi` (9 tools total in `aether mcp`).

### 2. Declarative `@rate_limit` & Auto-Invalidating `@cache`
```aether
service Store {
  @get "/api/products"
  @cache 30
  @rate_limit 120
  fn catalog() -> Result<List<Product>, String> uses [db.read] {
    ok(db.all("Product"))
  }
}
```
- **`@rate_limit <rpm>`**: per-IP sliding-window rate limiter on HTTP routes and RPC endpoints returning `429 Too Many Requests` + `Retry-After`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`.
- **`@cache <ttl_secs>`**: in-memory TTL response cache (`X-Aether-Cache: HIT|MISS`) that **auto-invalidates immediately whenever any DB write commits** via `db.__onChange`.
- **Production hardening**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, explicit `Content-Length`, and optional structured JSON access logs (`AETHER_LOG=json`).

---

## v0.7.2 — Relational Integrity (`@ref`) & Bulk/Partial DB Operations

- **Declarative Foreign Keys**: `@ref(Model)`, `@ref(Model, restrict)`, `@ref(Model, cascade)`, and `@ref(Model, set_null)` validated at compile time (`E0116`, `E0117`) and enforced with 100% parity on **both SQLite (`PRAGMA foreign_keys = ON`) and JSON fallback**.
- **New DB Operations**:
  - `db.exists("Model", id) -> Bool` (`uses [db.read]`)
  - `db.patch("Model", id, field: val, ...) -> Option<Model>` (`uses [db.write]`)
  - `db.delete_where("Model", field: val, ...) -> Int` (`uses [db.write]`) with full FK cascade/restrict and live SSE notifications.

---

## v0.7.1 — Universal Runtime Completeness, Stdlib & Webhook Crypto

- **Universal `log`, `rand`, `time`**: `log.info/warn/error`, `rand.int/float/bool/uuid/pick`, and `time.now()`/`time.iso()` now run identically across Backend, Web, and Mobile.
- **Webhook Verification**: `auth.hmac_sha256(secret, payload)`, `auth.timing_safe_eq(a, b)`, and server-only per-request `http.header(name) -> Option<String>`, `http.method()`, `http.path()`, `http.ip()` (with test-only `http.set_header(k, v)`).
- **Stdlib & Language**: inclusive ranges (`0..=n`), Option-safe `list.find(f) -> Option<T>`, `list.reduce(init, f)`, `list.flat_map(f)`, `list.sum()`, `list.unique()`, `str.parse_int()`, `str.parse_float()`, `str.chars()`, `.to_string()` on `Int`/`Float`/`Bool`, and `map.set(k, v)` / `map.remove(k)`.
