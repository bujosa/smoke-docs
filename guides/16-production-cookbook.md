# Production Cookbook

Copy-paste, compiler-verified recipes for real-world Onza production systems.

---

## Recipe 1: Auth + Tenant RBAC Middleware Pipeline

Compose `@before`, `@middleware`, `@use(...)`, and `@on_error` cleanly with zero manual `next()` callbacks:

```oz
model ApiError {
  status: Int
  message: String
  path: String
}

@before "/api/*"
fn security_headers() -> Result<Bool, String> uses [net] {
  http.set_response_header("X-Frame-Options", "DENY")
  ok(true)
}

@middleware
fn require_api_key() -> Result<Bool, String> uses [net] {
  let key = http.header("x-api-key").unwrap_or("")
  if key != "secret-demo-key" {
    return err("401: Invalid or missing X-Api-Key")
  }
  http.set_ctx("caller", "service-client")
  ok(true)
}

@on_error
fn error_envelope(status: Int, message: String, path: String) -> ApiError {
  ApiError(status: status, message: message, path: path)
}

@use(require_api_key)
service InternalApi {
  @get "/api/whoami"
  fn whoami() -> String uses [net] {
    http.ctx("caller").unwrap_or("unknown")
  }
}

test "middleware error formatting" {
  let err_obj = error_envelope(401, "Unauthorized", "/api/whoami")
  assert(err_obj.status == 401)
}
```

---

## Recipe 2: Multi-Database Routing, Soft Deletes & Secret Redaction

Isolate models across stores with `@db("store")`, add automatic audit timestamps with `@timestamps`, soft-delete with `@soft_delete`, and auto-redact sensitive fields from HTTP/RPC JSON with `@secret`:

```oz
@db("billing")
@timestamps
@soft_delete
model Customer {
  id: String
  @unique email: String
  @secret api_token_hash: String
  @immutable region: String
}

service Customers {
  @post "/api/customers"
  fn register(email: String, region: String) -> Result<Customer, String> uses [db.write] {
    let c = Customer(
      id: uid(),
      email: email.trim().to_lower(),
      api_token_hash: "hashed-secret",
      region: region
    )
    db.insert("Customer", c)
    ok(c)
  }

  @get "/api/customers"
  fn list() -> List<Customer> uses [db.read] {
    db.all("Customer")
  }
}

test "customer registration" {
  let c = Customers.register("ADA@ONZA.DEV", "us-east").unwrap()
  assert(c.email == "ada@onza.dev")
  assert(Customers.list().len() == 1)
}
```

---

## Recipe 3: Parameterized Raw SQL Analytics (`db.sql` & `db.exec`)

Use `db.sql("Model", query, params)` for aggregations, joins, or CTEs — Onza validates the SQL is read-only (`E0305` blocks `INSERT`/`UPDATE`/`DELETE` in `db.sql`) and automatically rewrites `?` placeholders to `$1..$N` on PostgreSQL:

```oz
model Sale {
  id: String
  category: String
  cents: Int
}

model CategoryTotal {
  id: String
  total_cents: Int
}

service Analytics {
  @get "/api/sales/by-category"
  @cache 60
  fn by_category(min_cents: Int) -> List<CategoryTotal> uses [db.read] {
    db.sql(
      "CategoryTotal",
      "SELECT category AS id, SUM(cents) AS total_cents FROM Sale WHERE cents >= ? GROUP BY category",
      [min_cents]
    )
  }
}

test "raw sql aggregation" {
  let rows = Analytics.by_category(100)
  assert(rows.len() == 0)
}
```

---

## Recipe 4: Immutable Updates with `.with()` & Concurrency with `parallel.map`

Process independent workloads concurrently with bounded parallelism and timeouts:

```oz
model Invoice {
  id: String
  cents: Int
  paid: Bool
}

fn mark_paid(inv: Invoice) -> Invoice {
  inv.with(paid: true)
}

fn batch_settle(items: List<Invoice>) -> Result<List<Invoice>, String> uses [server.tasks] {
  parallel.map(items, 4, 5000, mark_paid)
}

test "parallel batch settle" {
  let list = [
    Invoice(id: "1", cents: 500, paid: false),
    Invoice(id: "2", cents: 900, paid: false)
  ]
  let done = batch_settle(list).unwrap()
  assert(done.len() == 2)
  assert(done[0].paid && done[1].paid)
}
```

---

## Recipe 5: Production Deployment Checklist (Native C11 & Docker)

1. **Audit packages & run full verification**:
   ```sh
   onza pkg audit --locked
   onza verify --minify
   ```
2. **Compile a single native C11 binary (~100 KB–250 KB, ~3 MB RSS)**:
   ```sh
   onza build app.oz --target c --minify --out dist
   ```
3. **Or generate a ~10 MB Alpine multi-stage Dockerfile + Fly.io / systemd configs**:
   ```sh
   onza deploy app.oz --native --out deploy
   ```
4. **Configure production environment variables**:
   ```sh
   export ONZA_HOST=0.0.0.0
   export PORT=8080
   export ONZA_WORKERS=4
   export ONZA_LOG=json
   export ONZA_POSTGRES_URL="postgres://user:pass@host:5432/prod"
   export ONZA_PG_POOL=16
   export ONZA_UPLOAD_ACCESS=private
   ```
5. **Wire health & metrics probes**:
   - Liveness / readiness: `GET /_onza/health?deep=1`
   - Prometheus metrics: `GET /_onza/metrics`
   - Background queue health: `GET /_onza/queues`
   - WebSocket room stats: `GET /_onza/ws/stats`
   - OpenAPI 3.1 docs: `GET /_onza/docs` & `GET /_onza/openapi.json`
