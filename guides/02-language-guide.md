# 02 · Language Guide (v0.9)

Aether is a single, canonical, expression-oriented language designed for **local reasoning** and **zero-boilerplate full-stack development**.

---

## 1. Bindings, Functions & Control Flow

- **Immutable by default:** `let x = 10` (`E0115` on reassignment). Use `let mut count = 0` when mutation is intentional. Never `const` or `var` (auto-fixed by `aether fix`).
- **Functions:** `fn name(a: Int, b: String) -> Result<Int, String> uses [...] { ... }` — implicit return of the last expression.
- **Zero function coloring:** Never write `async` or `await`. The compiler computes transitive async call graphs automatically and rejects async calls inside `derived`, `render`, or `db.transaction` (`E0304`–`E0306`).
- **Loops & ranges:**
  ```aether
  for i in 0..5 { ... }      // 0, 1, 2, 3, 4
  for i in 1..=5 { ... }     // 1, 2, 3, 4, 5 (inclusive)
  let mut n = 3
  while n > 0 {
    n -= 1
    if n == 1 { continue }
    if n == 0 { break }
  }
  ```
- **Strings & raw strings:** Regular strings interpolate `{expr}`. Use `r"..."` or `r#"{"k": "v"}"#` for raw JSON, regex, or literals without escaping `{`.
- **Map literals:** `{ "status": "ok", "code": 200 }` and empty map `{:}`, with `m["k"]`, `m.get("k") -> Option<V>`, `m.has("k")`, `m.set("k", v)`, `m.remove("k") -> Bool`, `m.keys()`, `m.values()`.

---

## 2. No `null` — `Option<T>`, `Result<T, E>`, `enum` & Exhaustive `match`

```aether
enum OrderStatus {
  Pending
  Paid
  Cancelled(String)
}

fn describe(s: OrderStatus) -> String {
  match s {
    OrderStatus.Pending => "Waiting for payment"
    OrderStatus.Paid => "Confirmed"
    OrderStatus.Cancelled(reason) => "Cancelled: {reason}"
  }
}
```

- Always use dot notation (`OrderStatus.Paid`, `OrderStatus.values()`), never `::`.
- `match` is **statically exhaustive** (`E0120`) across enums, `Option`, `Result`, `Bool`, and literals — inside both functions and UI `render {}`.
- Use `if let Some(x) = opt { ... }`, `.unwrap_or(fallback)`, or `?` with `.ok_or("Not found")` for clean error propagation (`E0401`–`E0404`).

---

## 3. Multi-File Modules (`import`)

```aether
import "./models.ae"
import "./store.ae" as store
import { Product, Review as ItemReview } from "./models.ae"
```

Diamond imports are deduplicated; cycles (`E0040`), missing files (`E0041`), missing exports (`E0042`), and shadowing (`E0045`) are caught with per-file spans.

---

## 4. `model` — Shared Schema, SQLite Tables & Foreign Keys (`@ref`)

```aether
model Product {
  id: String
  @unique slug: String
  @index category: String = "General"
  price_cents: Int where price_cents > 0
}

model Review {
  id: String
  @ref(Product, cascade) @index product_id: String
  rating: Int where rating >= 1 && rating <= 5
  comment: String = ""
}
```

- Every `model` compiles to a typed SQLite table with automatic schema evolution (`ALTER TABLE ADD COLUMN`).
- `@ref(Target[, restrict|cascade|set_null])` enforces real Foreign Keys on **both** SQLite (`PRAGMA foreign_keys = ON`) and the JSON fallback store (`E0140`/`E0141`).
- `@index` and `@unique` create SQLite indexes automatically.
- Update records immutably with `.with(field: value)`.

---

## 5. `service` — Typed RPC, Declarative REST/Webhooks, Policies & Cron

```aether
service Store {
  @get "/api/products"
  @cache 30
  @rate_limit 120
  fn list(category: String) -> Result<List<Product>, String> uses [db.read] {
    if category.is_empty() {
      ok(db.all("Product"))
    } else {
      ok(db.where("Product", category: category, order_by: "-price_cents", limit: 50))
    }
  }

  @post "/webhooks/stripe"
  fn stripe_hook(body: String) -> Result<Bool, String> uses [db.write, secrets] {
    let sig = http.header("x-stripe-signature").unwrap_or("")
    let expected = auth.hmac_sha256("whsec_live", body)
    if !auth.timing_safe_eq(sig, expected) { return err("Invalid signature") }
    ok(true)
  }

  @every 60
  fn refresh_stats() uses [db.read, log] {
    log.info("Products: {db.count(\"Product\")}")
  }

  @cron "0 9 * * *"
  fn daily_report() uses [db.read, log] {
    log.info("Daily report triggered")
  }
}
```

- **Database API (`db.*`):** `db.all`, `db.find` (`Option`), `db.exists`, `db.where` / `db.first` / `db.count` (filters: exact, `_gt`, `_gte`, `_lt`, `_lte`, `_ne`, `_contains`, `_in`, `order_by`, `limit`, `offset`), `db.insert`, `db.upsert`, `db.update`, `db.patch`, `db.delete`, `db.delete_where`, and ACID `db.transaction(() => { ... })`.
- **Policies:** `@rate_limit <rpm>` enforces per-IP sliding windows (`429` + `Retry-After`), `@cache <ttl_secs>` caches `GET` responses (`X-Aether-Cache: HIT|MISS`) and auto-invalidates on any DB write.
- **Auto OpenAPI 3.1:** Every route and RPC method is published at `/_aether/openapi.json` and interactive `/_aether/docs`.

---

## 6. Unified `snake_case` Standard Library

| Type | Built-in Methods |
|---|---|
| `String` | `.len()`, `.is_empty()`, `.trim()`, `.to_lower()`, `.to_upper()`, `.contains(s)`, `.starts_with(s)`, `.ends_with(s)`, `.split(sep)`, `.chars()`, `.repeat(n)`, `.replace(a, b)`, `.slice(a, b)`, `.parse_int()`, `.parse_float()` |
| `List<T>` | `.len()`, `.is_empty()`, `.first()`, `.last()`, `.find(f)`, `.contains(x)`, `.push(x)`, `.filter(f)`, `.map(f)`, `.flat_map(f)`, `.reduce(init, f)`, `.sum()`, `.unique()`, `.any(f)`, `.all(f)`, `.sorted(f)`, `.take(n)`, `.skip(n)`, `.reverse()`, `.join(sep)` |
| `Map<K, V>` | `m[k]`, `.get(k)`, `.has(k)`, `.set(k, v)`, `.remove(k)`, `.keys()`, `.values()`, `.len()` |
| `Option` / `Result` | `.is_some()`, `.is_none()`, `.is_ok()`, `.is_err()`, `.unwrap()`, `.unwrap_or(def)`, `.ok_or(msg)` |
| Universal | `len`, `uid()`, `now()`, `print`, `floor`, `ceil`, `round`, `min`, `max`, `abs`, `time.wait/now/iso`, `rand.int/float/bool/uuid/pick`, `log.info/warn/error` |

---

## 7. Inline Tests (`test`)

```aether
test "cascade delete removes reviews" {
  let p = Product(id: "p1", slug: "lamp", category: "Home", price_cents: 4900)
  db.insert("Product", p)
  db.insert("Review", Review(id: "r1", product_id: "p1", rating: 5, comment: "Great"))
  db.delete("Product", "p1")
  assert !db.exists("Review", "r1")
}
```

Every `test` runs in an isolated `:memory:` SQLite database with mockable `auth.act_as(...)`, `env.set(...)`, `http.set_header(...)`, `net.mock(...)`, and in-memory `fs.*`.
