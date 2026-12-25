# Modular Architecture & Declarative HTTP Middleware

Smoke lets you split large applications into clean folder modules and compose **declarative, zero-`next()`-bug HTTP middleware** that runs identically on **Node/Bun Server, Cloudflare Edge Workers, and Native C11 (`--target c`)** — emitting zero bytes when unused.

## 1. Recommended Folder Layout (Folder Barrels)

Any directory containing `index.smoke`, `mod.smoke`, or `lib.smoke` can be imported directly by folder path:

```text
my-app/
├── smoke.json
├── app.smoke                 # Wires imports + route "/" -> Board + integration tests
├── models/
│   └── index.smoke           # Shared models & enums
├── middleware/
│   └── index.smoke           # @before, @after, @middleware, @on_error
├── services/
│   └── index.smoke           # REST & RPC services with @use(...)
└── views/
    └── index.smoke           # Reactive Web / Mobile views
```

In `app.smoke`:

```text
import "./models"
import "./middleware" as mw
import "./services"
import "./views"

route "/" -> TicketBoard
```

See the complete working multi-file reference in [`examples/middleware/`](https://github.com/bujosa/smoke/tree/main/examples/middleware).

## 2. The Four Middleware Primitives

| Annotation | Scope | Purpose |
|---|---|---|
| `@before "/api/*"` | Path prefix / wildcard | Runs before matching routes; attach context (`http.set_ctx`), headers, or abort with `Result::Err("401: ...")` |
| `@middleware` + `@use(fn)` | Service or single method | Reusable guard stack (`@use(mw.require_api_key)`); stacks top-to-bottom |
| `@after "/api/*"` | Path prefix / wildcard | Runs after handler completes; receives `(status: Int)` to stamp headers or set cookies |
| `@on_error` | Global HTTP pipeline | Formats errors (`status: Int, message: String, path: String`) into a consistent typed JSON envelope |

### Full Working Middleware Example (Tested & Native C11 Ready)

```smoke
model Ticket {
  id: String
  title: String
  tenant: String = "public"
}

model ApiError {
  status: Int
  error: String
  path: String
}

// 1. Global pre-filter for /api/* — resolves tenant & adds security headers
@before "/api/*"
fn attach_tenant() {
  let tenant = http.header("x-tenant").unwrap_or("public")
  http.set_ctx("tenant", tenant)
  http.set_response_header("X-Powered-By", "Smoke")
  http.set_response_header("X-Content-Type-Options", "nosniff")
}

// 2. Reusable authentication guard
@middleware
fn require_api_key() -> Result<Bool, String> {
  match http.header("x-api-key") {
    some(key) => if key == "smoke-secret-key" {
      http.set_ctx("actor", "api-client")
      ok(true)
    } else {
      err("401: Invalid API key")
    }
    none => err("401: Missing x-api-key header")
  }
}

// 3. Reusable role guard (composable with require_api_key)
@middleware
fn require_admin() -> Result<Bool, String> {
  match http.header("x-role") {
    some(role) => if role == "admin" {
      http.set_ctx("actor", "admin")
      ok(true)
    } else {
      err("403: Admin role required")
    }
    none => err("403: Missing x-role header")
  }
}

// 4. Post-filter — tags status header & sets HttpOnly cookie
@after "/api/*"
fn tag_response(status: Int) {
  http.set_response_header("X-Smoke-Status", "{status}")
  if status == 200 {
    http.set_cookie("smoke_seen", "1", "Path=/; HttpOnly; SameSite=Lax")
  }
}

// 5. Typed global error formatter
@on_error
fn format_error(status: Int, message: String, path: String) -> ApiError {
  ApiError(status: status, error: message, path: path)
}

service Tickets {
  @get "/api/tickets"
  fn list() -> List<Ticket> uses [db.read] {
    db.all("Ticket")
  }

  @post "/api/tickets"
  fn create(title: String) -> Result<Ticket, String> uses [db.write] {
    let clean = title.trim()
    if clean.is_empty() {
      return err("400: Title is required")
    }
    let tenant = http.ctx("tenant").unwrap_or("public")
    ok(db.insert("Ticket", Ticket(id: uid(), title: clean, tenant: tenant)))
  }

  @use(require_api_key)
  @delete "/api/tickets/:id"
  fn remove(id: String) -> Result<Bool, String> uses [db.read, db.write] {
    if !db.exists("Ticket", id) {
      return err("404: Ticket not found")
    }
    ok(db.delete("Ticket", id))
  }
}

// Apply a multi-guard stack to every route in an entire service
@use(require_api_key)
@use(require_admin)
service AdminTools {
  @get "/api/admin/count"
  fn count() -> Int uses [db.read] {
    db.count("Ticket")
  }
}

test "middleware guards, tenant context, and error envelopes" {
  http.set_header("x-tenant", "ember-labs")
  attach_tenant()
  assert http.ctx("tenant") == some("ember-labs")

  assert require_api_key().is_err()
  http.set_header("x-api-key", "smoke-secret-key")
  assert require_api_key().is_ok()

  assert require_admin().is_err()
  http.set_header("x-role", "admin")
  assert require_admin().is_ok()
  assert http.ctx("actor") == some("admin")

  let created = Tickets.create("Verify middleware").unwrap()
  assert created.tenant == "ember-labs"
  assert AdminTools.count() == 1
  assert Tickets.remove(created.id).unwrap()

  let formatted = format_error(403, "Admin role required", "/api/admin/count")
  assert formatted.status == 403
}
```

## 3. Request Context, Headers, Cookies & CORS

- **`http.header(name) -> Option<String>`**: Case-insensitive incoming request header lookup.
- **`http.set_ctx(key, value)` / `http.ctx(key) -> Option<String>`**: Request-scoped arena-backed context shared between `@before`, `@middleware`, handlers, and `@after` (never leaks across concurrent requests).
- **`http.set_response_header(name, value)`**: Adds a response header (e.g., `Cache-Control`, `X-Powered-By`, CSP headers).
- **`http.set_cookie(name, value, attrs)`**: Emits a `Set-Cookie` header (e.g., `"Path=/; HttpOnly; Secure; SameSite=Lax"`).
- **CORS**: Set `SMOKE_ORIGINS="https://app.example.com,https://admin.example.com"` to enforce an exact origin allowlist with automatic preflight handling.

## 4. Testing Middleware & Compiling to Native C11

Because middleware hooks are regular typed Smoke functions, you can test them directly inside `test "..."` blocks using `http.set_header(...)` with zero mock frameworks:

```sh
smoke test app.smoke
smoke build app.smoke --target c --minify
./dist/c/main
```
