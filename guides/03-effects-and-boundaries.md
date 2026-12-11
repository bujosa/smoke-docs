# 03 · Effects, Boundaries & Real-World Interop (v0.9)

Every non-pure function, service method, and view in Aether declares its exact side effects in `uses [...]`. The compiler enforces these capabilities statically and uses them for **security boundaries** and **cross-target tree-shaking**.

---

## 1. Complete Effect Matrix

| Realm | Capabilities | Enforcement |
|---|---|---|
| **Server-Only** | `db.read`, `db.write`, `fs.read`, `fs.write`, `env`, `secrets`, `auth.user`, `auth.admin` | Forbidden inside `view` (`E0301`). Server-only functions are automatically tree-shaken out of Web & Mobile bundles (`v0.8.1`). |
| **Client-Only** | `ui`, `storage.local` | Forbidden inside `service` (`E0302`). Client-only helpers are stripped from the Server bundle. |
| **Mobile-Only** | `device.camera`, `device.gps`, `device.haptics`, `device.push`, `device.biometrics` | Compiles to native Expo modules on Mobile; safe fallbacks on Web. |
| **Universal** | `net`, `time`, `rand`, `log` | Allowed on Server, Web, and Mobile. |
| **Pure** | *(omit `uses [...]`)* | Deterministic computation only; safe inside `derived`, `model` constraints, and `render {}`. |

If you forget an effect, the compiler raises `E0201` with a **deterministic autofix** (`aether fix`) that inserts the exact missing capability!

---

## 2. Authentication, Passwords & Webhook Crypto

- **HMAC-SHA256 Bearer Tokens (`uses [secrets]`):**
  - `auth.issue_token(user_id, role)` -> signed Bearer token
  - `auth.verify_token(token)` -> `Option<AuthUser>`
- **Request Guards:**
  - `uses [auth.user]` -> rejects unauthenticated requests with `401 Unauthorized`; exposes `auth.user` (`{ id, role }`) isolated per request via `AsyncLocalStorage`.
  - `uses [auth.admin]` -> enforces `role == "admin"` (`403 Forbidden` otherwise).
- **Password Hashing (`uses [secrets]`):**
  - `auth.hash_password(plain)` & `auth.verify_password(plain, stored)` using `crypto.scryptSync` + `timingSafeEqual`.
- **Webhook Verification (`uses [secrets]` + server `http.*`):**
  - `auth.hmac_sha256(secret, payload)` & `auth.timing_safe_eq(a, b)`
  - `http.header(name) -> Option<String>`, `http.method()`, `http.path()`, `http.ip()`

---

## 3. Sandboxed Filesystem (`fs.*`)

Requires `uses [fs.read]` / `uses [fs.write]`. All paths are strictly sandboxed inside `.aether-data/files/` (path traversal rejected; in-memory store during `aether test`):

- `fs.read_text(path) -> Result<String, String>`
- `fs.write_text(path, content) -> Result<Bool, String>`
- `fs.exists(path) -> Bool`
- `fs.delete(path) -> Result<Bool, String>`

---

## 4. External Interop (`env`, `net`, `json`, `extern fn`)

```aether
extern fn sign_jwt(secret: String, payload: String) -> Result<String, String>
  from "./lib/jwt.mjs"
  uses [secrets]

service Billing {
  fn fetch_rate() -> Result<Rate, String> uses [env, net] {
    let key = env.require("EXCHANGE_API_KEY")?
    let body = net.get(
      "https://api.example.com/rates",
      headers: { "Authorization": "Bearer {key}" },
      timeout_ms: 5000
    )?
    json.decode("Rate", body)
  }
}
```

- `env.get(key) -> Option<String>` and `env.require(key) -> Result<String, String>` (`uses [env]`).
- `net.get` / `net.post` (`uses [net]`) — real network calls are **blocked by default in `aether test`**; mock deterministically with `net.mock(pattern, status, body)`.
- `json.encode(val)` & `json.decode("Model", text) -> Result<Model, String>` (pure, schema-validated).
- `extern fn` binds to standard ESM `.mjs` files copied automatically during `aether build` and watched by `aether dev` (`E0021`, `E0043`, `E0308`).
