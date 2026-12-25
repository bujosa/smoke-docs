# REST APIs, Multi-Database Backends & Native C11

Smoke compiles one typed `.smoke` backend into:
- **Zero-setup SQLite WAL** (`--target server`)
- **Dedicated pooled PostgreSQL, MariaDB/MySQL, or MongoDB** (`--target postgres | mariadb | mongo`)
- **Single-binary Native C11 + LLVM** (`--target c`, `6.9 ms` warm boot, lock-free SQLite WAL or pooled `libpq` PostgreSQL)
- **Cloudflare / Edge Workers** (`--target edge`)

## 1. Models, Constraints & Polyglot Data Contracts

Declare database schemas directly on `model` types with compile-time validation:

- `@unique`, `@index`, `@ref(Parent, cascade|restrict|set_null)`
- `@timestamps` (automatic `created_at` / `updated_at`), `@soft_delete` (`deleted_at`)
- `@secret` / `@hidden` (automatically stripped from HTTP/RPC JSON responses)
- `@immutable` / `@readonly` (blocks mutation after insert)
- `@check(expr)` (row invariant enforced on insert/update)
- `@db("store")`, `@table("name")`, `@collection("name")` (polyglot per-model store routing)

```smoke
model User {
  id: String
  @unique email: String
  name: String
  @secret password_hash: String
}

@timestamps
@soft_delete
model Order {
  id: String
  @ref(User, cascade) user_id: String
  @index status: String = "pending"
  total_cents: Int where total_cents >= 0
}

service Orders {
  @cache 30
  @rate_limit 120
  @get "/api/orders"
  fn list() -> List<Order> uses [db.read] {
    db.all("Order")
  }

  @get "/api/orders/:id"
  fn get_one(id: String) -> Option<Order> uses [db.read] {
    db.find("Order", id)
  }

  @post "/api/orders"
  fn create(user_id: String, total_cents: Int) -> Result<Order, String> uses [db.write] {
    if total_cents < 0 {
      return err("400: Total must be non-negative")
    }
    let row = Order(id: uid(), user_id: user_id, status: "pending", total_cents: total_cents)
    ok(db.insert("Order", row))
  }
}

test "orders insert and lookup" {
  let u = db.insert("User", User(id: "u1", email: "dev@example.com", name: "Ada", password_hash: "hash"))
  let created = Orders.create(u.id, 4900).unwrap()
  assert created.total_cents == 4900
  assert Orders.get_one(created.id).is_some()
}
```

## 2. Typed Raw SQL & ACID Transactions

Drop into parameterized SQL whenever you need custom joins, CTEs, or window functions. The compiler blocks mutating statements inside `db.sql` (`E0305`) and rewrites `?` placeholders to `$1, $2...` on PostgreSQL automatically.

```smoke
model Product {
  id: String
  name: String
  price: Int
  stock: Int
}

service Inventory {
  @get "/api/products/in-stock"
  fn available(min_price: Int) -> List<Product> uses [db.read] {
    db.sql("Product", "SELECT * FROM Product WHERE stock > 0 AND price >= ? ORDER BY price ASC", [min_price])
  }

  @post "/api/products/restock"
  fn restock(id: String, delta: Int) -> Result<Int, String> uses [db.write] {
    db.transaction(() => {
      let updated = db.exec("UPDATE Product SET stock = stock + ? WHERE id = ?", [delta, id])
      if updated == 0 {
        return err("404: Product not found")
      }
      ok(updated)
    })
  }
}
```

## 3. Authentication, Queues & Scheduled Jobs

- Use `@auth` or `@auth("admin")` for built-in HMAC-SHA256 Bearer token verification (`SMOKE_AUTH_SECRET`).
- Use `auth.hash_password` and `auth.verify_password` for passwords. They need a server, so a build with `--target edge` refuses them.
- To check the signature of a webhook, compute it with `auth.hmac_sha256(secret, body)`, which returns hexadecimal, and compare it with `auth.timing_safe_eq`. Both need `uses [secrets]` and work in edge workers too.
- Use `@worker "topic"` + `@retries 3` + `queue.enqueue("topic", payload)` for durable SQLite/PostgreSQL/MySQL/MongoDB background jobs (`/_smoke/queues`).
- Use `@every 60` or `@cron "0 9 * * *"` for recurring server tasks.

```smoke
model Article {
  id: String
  title: String
  slug: String = ""
}

service Articles {
  @post "/api/articles"
  fn create(title: String) -> Result<Article, String> uses [db.write] {
    let item = db.insert("Article", Article(id: uid(), title: title.trim(), slug: ""))
    let _job = queue.enqueue("slugify", item.id)
    ok(item)
  }

  @worker "slugify"
  @retries 3
  fn build_slug(id: String) -> Result<Bool, String> uses [db.read, db.write] {
    match db.find("Article", id) {
      some(a) => {
        if a.slug.is_empty() {
          let _patched = db.patch("Article", a.id, slug: a.title.to_lower().replace(" ", "-"))
        }
        ok(true)
      }
      none => ok(true)
    }
  }
}
```

## 4. Target Multiple Databases & Generate Migrations / SDKs

```sh
# Dedicated database bundles (server.mjs + schema + package.json)
smoke build app.smoke --target server --minify      # Zero-setup SQLite WAL + polyglot @db("store")
smoke build app.smoke --target postgres --minify    # Pooled PostgreSQL (SMOKE_POSTGRES_URL)
smoke build app.smoke --target mariadb --minify     # Pooled MariaDB / MySQL 8+ (SMOKE_MARIADB_URL)
smoke build app.smoke --target mongo --minify       # MongoDB 6/7/8 + $jsonSchema (SMOKE_MONGO_URL)

# Generate deterministic SQL/MongoDB schemas and incremental diff migrations
smoke migrate app.smoke --dialect postgres --out schema.sql
smoke migrate v2.smoke --from v1.smoke --dialect sqlite --json

# Export OpenAPI 3.1 + typed TypeScript or Python client SDKs
smoke openapi app.smoke --out openapi.json
smoke sdk app.smoke --lang ts --out sdk/client.ts
smoke sdk app.smoke --lang python --out sdk/client.py
```

## 5. Single-Binary Native C11 & Docker Deploy

Compile REST/RPC APIs (and full-stack Web + API apps) straight to a `68 KB–250 KB` native C11 binary with a multi-core `kqueue`/`epoll` reactor, lock-free `SQLITE_OPEN_NOMUTEX` WAL readers, 64-shard `@cache` (`X-Smoke-Cache`), native `db.sql`/`db.exec`, native `@worker` + `@every` + `queue.*` background thread, native `net.get`/`net.post` (`dlopen` `libcurl`), native binary & multipart file uploads (`/_smoke/upload` + `/_smoke/files/:key`, `SMOKE_UPLOAD_ACCESS=private`), and optional pooled `libpq` PostgreSQL:

```sh
smoke build app.smoke --target c --minify
PORT=3000 SMOKE_DATA_DIR=./.smoke-data ./dist/c/main

# Switch the SAME C11 binary to PostgreSQL at runtime:
SMOKE_POSTGRES_URL="postgres://user:pass@localhost/app" SMOKE_PG_POOL=16 ./dist/c/main

# Disable background workers / @every timers on web-only replicas:
SMOKE_DISABLE_JOBS=1 ./dist/c/main

# Generate a ~10 MB multi-stage Alpine native container + fly.toml + render.yaml
smoke deploy app.smoke --native --out deploy
```

### Built-In Observability & Platform Endpoints

Every server (JS, Edge, and Native C11) exposes:
- `GET /_smoke/health` and `GET /_smoke/health?deep=1&dns=localhost` (live DB ping + DNS resolution)
- `GET /_smoke/metrics` (JSON request, error, cache, rate-limit, and DB write counters)
- `GET /_smoke/queues` (pending, dead-letter, completed counts, and registered `@worker` topics)
- `POST /_smoke/upload` & `GET /_smoke/files/:key` (raw binary & `multipart/form-data` uploads; set `SMOKE_UPLOAD_ACCESS=private` for per-user Bearer protection)
- `GET /_smoke/openapi.json` and `GET /_smoke/docs` (interactive API explorer)
- `X-Request-Id`, `Server-Timing`, `X-Smoke-Cache`, and `X-Smoke-Render` headers, plus structured JSON logs via `SMOKE_LOG=json`.
