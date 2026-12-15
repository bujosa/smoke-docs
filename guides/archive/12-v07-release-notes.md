# Aether v0.7.0 Release Notes (including v0.6.1 & v0.6.2)

This release series closes the highest-impact LLM ergonomics gaps across **Language Core (`v0.6.1`)**, **Mobile Parity & UI (`v0.6.2`)**, and **Backend Beyond RPC (`v0.7.0`)** — while maintaining **0 external Rust crates** and **0 external npm packages** in generated Backend/Web runtimes.

---

## v0.7.0 — Declarative REST, Webhooks & Background Cron Jobs

### 1. Declarative HTTP/REST & Webhook Routes (`@get`, `@post`, `@put`, `@patch`, `@delete`)
Any `service` method can now be exposed directly as a public REST or Webhook endpoint alongside typed RPC:

```aether
service Store {
  @get "/api/products"
  fn catalog() -> Result<List<Product>, String> uses [db.read] {
    ok(db.all("Product"))
  }

  @get "/api/products/:id"
  fn product(id: String) -> Result<Product, String> uses [db.read] {
    db.find("Product", id).ok_or("Not found")
  }

  @post "/api/products"
  fn create(item: Product) -> Result<Product, String> uses [db.write, auth.admin] {
    db.insert("Product", item)
    ok(item)
  }

  @post "/webhooks/stripe"
  fn stripe_webhook(body: String) -> Result<Bool, String> uses [secrets] {
    // `body: String` receives the raw unparsed payload for signature verification
    ok(body.contains("payment_intent.succeeded"))
  }
}
```

- **Parameter binding**: `:param` segments bind to scalar params; query strings (`?tag=audio&min_qty=10`) bind on `GET`/`DELETE`; raw `body: String` receives unparsed bodies on `POST`/`PUT`/`PATCH`; single `Model`/`List`/`Map` params decode directly from JSON body.
- **Automatic auth & HTTP status mapping**: `uses [auth.user]` -> `401`, `uses [auth.admin]` -> `403`, `Result::Ok(v)` -> `200`, `Result::Err(msg)` -> `404`/`401`/`403`/`400`, wrong method -> `405` with `Allow:` header.
- **Compile-time safety**: rejects non-`/` paths and reserved `/_aether/` prefixes (`E0138`), missing `:param` bindings (`E0132`), and duplicate normalized routes across services (`E0100`).

### 2. Declarative Background Jobs (`@every` & `@cron`)
```aether
service Workers {
  @every 60
  fn heartbeat() uses [db.write] {
    db.insert("Heartbeat", Heartbeat(id: uid(), ts: now()))
  }

  @cron "*/5 * * * *"
  fn rollup() uses [db.read, log] {
    log.info("Rollup count: {db.count(\"Heartbeat\")}")
  }
}
```
- Validated at compile time: zero parameters (`E0102`), no `auth.user`/`auth.admin` (`E0301`), positive `@every` intervals and valid 5-field cron expressions (`E0139`).
- Powered by a zero-dependency 5-field cron matcher with unref'd timers, clean `SIGTERM`/`SIGINT` shutdown, and `AETHER_DISABLE_JOBS=1` toggle.

---

## v0.6.2 — First-Class Mobile Parity & New Cross-Platform UI

- **Real `device.*` Runtime + Static Types + Async Inference**: `device.haptics.impact(style?)`, `device.camera.capture()`, `device.gps.current()`, `device.biometrics.authenticate(reason?)`, and `device.push.request_permission()` dynamically invoke Expo modules when installed and fall back cleanly (`Vibration`, `navigator.geolocation`, or typed `Err(...)`).
- **Real Mobile UX**: Floating animated Toast overlay for `ui.toast(...)`, haptic feedback for `ui.celebrate()`, `@react-native-async-storage/async-storage` persistence + token hydration on mount, and full layout token parity (`width`, `radius`, `tone`, `hide_on`, `grow`).
- **Ready-to-Run Expo Scaffold**: `aether build --target mobile` now emits `mobile/App.tsx`, `mobile/package.json` (auto-selecting Expo native deps from declared `device.*` effects), and `mobile/app.json` (with iOS/Android permissions).
- **3 New UI Primitives (`Tabs`, `Avatar`, `Table`)** across both Web DOM/CSS and React Native.

---

## v0.6.1 — Zero-Friction LLM Ergonomics

- **Raw Strings**: `r"..."` and `r#"{"key": "value"}"#` (no interpolation or backslash escapes), fully supported in `aether fmt`.
- **Map Literals**: `{ "a": 1, "b": 2 }` and empty `{:}` with `m["a"]`, `.get(k) -> Option`, `.has(k)`, `.keys()`, `.values()`.
- **Control Flow**: `while cond { ... }`, `break`, and `continue` (`E0406` if used outside a loop).
- **Unified `snake_case` Stdlib**: `.is_empty()`, `.first()`, `.last()`, `.to_lower()`, `.to_upper()`, `.starts_with()`, `.ends_with()`, `.unwrap_or(default)` on `String`, `List`, `Option`, `Result`, and `Map`.
- **Auth & Sandboxed FS**: `auth.hash_password(pwd)` / `auth.verify_password(pwd, hash)` (`crypto.scryptSync` + `timingSafeEqual`, `uses [secrets]`) and sandboxed `fs.read_text` / `fs.write_text` / `fs.exists` / `fs.delete` (`uses [fs.read]` / `uses [fs.write]`, isolated in memory during `aether test`).
- **`Input(kind: ...)`**: typed `"text" | "password" | "email" | "number" | "search" | "tel" | "url" | "date"` mapping to HTML `type` on Web and `secureTextEntry` / `keyboardType` / `autoCapitalize` on Mobile.
- **Compacted `aether spec`**: ~1,200 tokens for optimal AI-agent context efficiency.
