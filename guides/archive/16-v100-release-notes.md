# 16 · Aether v1.0.0 Release Notes — Full-Stack GA

**Aether reaches `v1.0.0` GA**: declarative **Optimistic UI (`optimistic { ... }`)**, zero-dep **Bidirectional RFC 6455 WebSockets & Presence (`on_channel` + `realtime.*`)**, **Web-Standard Edge Worker target (`--target edge`)**, **Live Interactive Playground** inside our pure-Aether docs portal, installable **VS Code / Cursor `.vsix`**, and universal **`install.sh`**.

---

## 1. Declarative Optimistic UI (`optimistic { ... }`)

Mutate UI state with **0ms latency** and automatic rollback on `Err` — no manual snapshot/rollback boilerplate:

```aether
fn toggle(id: String) uses [ui, net] {
  let res = optimistic {
    items = items.map((t) => if t.id == id { t.with(done: !t.done) } else { t })
    Tasks.toggle(id)
  }
  match res {
    Ok(_) => {}
    Err(msg) => { ui.toast(msg) } // `items` already rolled back automatically!
  }
}
```

- Verified statically (`E0310` restricts `optimistic` to `view` contexts).
- Works identically across **Web DOM** and **React Native / Expo**.

---

## 2. Zero-Dep Bidirectional WebSockets & Presence (`on_channel` + `realtime.*`)

- **Backend:** Pure **RFC 6455** WebSocket upgrade & framing on **Node 24** (`server.on("upgrade")`) + native **`Bun.serve({ websocket })`** on **Bun 1.3.11** on the **exact same HTTP port** — **0 external npm packages**!
- **Endpoints:** `GET /_aether/ws?channel=<name>`, `POST /_aether/ws/publish`, `GET /_aether/ws/stats`.
- **Aether API (`uses [net]`):**
  - `realtime.publish(channel: String, payload: String) -> Bool`
  - `realtime.presence(channel: String) -> Int`
  - `on_channel "lobby" (msg: String) { ... }` inside any `view` (auto-reconnect + clean unmount teardown on Web & Mobile).

---

## 3. Web-Standard Edge Worker Target (`--target edge`)

```bash
aether build app.ae --target edge --out dist --minify
```

Emits `dist/edge/worker.mjs` (`export default { async fetch(request, env, ctx) }`) + `dist/edge/wrangler.toml` with **ZERO `node:*` imports** — supporting REST routes, typed RPC, OpenAPI 3.1, `/_aether/docs`, `@cache`, `@rate_limit`, and `@ref` Foreign Keys on Cloudflare Workers, Deno Deploy, and Vercel Edge.

---

## 4. Live Interactive Playground, `.vsix` & `install.sh`

- **Live Playground in `docs.ae`:** Powered by Aether's own `extern fn run_playground(...) from "./playground.mjs"`, `@post "/api/playground/run"`, and `@rate_limit 30` — test `check`, `context`, `migrate`, and `openapi` directly from the browser!
- **Official `.vsix` Packager:** `bash scripts/pack-vsix.sh` generates an installable `editors/vscode/aether-vscode-1.0.0.vsix` (0 npm / 0 vsce).
- **Universal Installer:** `bash install.sh` installs `aether` into `~/.aether/bin/aether` and verifies with `aether doctor`.
- **Quality Gate:** **97 / 97 Rust tests passing** on both **Bun 1.3.11** and **Node 24.1.0** (0 warnings).
