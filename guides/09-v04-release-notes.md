# Aether v0.4.0 Release Notes

Aether **v0.4.0** upgrades the language from a single-file prototype into a production-structured full-stack compiler with **multi-file modules**, **declarative pattern matching in UI**, **stateful components with `Slot()` composition**, **dynamic multi-route navigation**, **real SQLite WAL persistence**, and **real HMAC-SHA256 token authentication** — all with **zero external Rust crates and zero npm dependencies**.

---

## 1. `match` & `if let` inside `render {}` (+ Math Built-ins)

You no longer need workarounds like `for x in single_item_list` to render an `Option` or `if tab == ...` chains for enums:

```rust
render {
  Page(title: "Aether Store", theme: "store") {
    match active_tab {
      Tab.Shop => { ... }
      Tab.Orders => { ... }
    }

    if let Some(prod) = selected_product {
      Modal(open: true, title: prod.name, on_close: close_detail) {
        ProductDetailSpecs(product: prod)
      }
    }
  }
}
```

- `match` inside `render {}` runs the same hard-error exhaustiveness checker (`E0120`) as expression `match`.
- `if let` also works in regular expressions (`let label = if let Some(u) = user { u.name } else { "Guest" }`).
- Added built-in math functions: `floor(x)`, `ceil(x)`, `round(x)`, `min(a, b)`, `max(a, b)`, `abs(x)`.

---

## 2. Multi-File `import "./file.ae"` Module System

Split real apps into clean modules (`models.ae`, `store.ae`, `components.ae`, `shop.ae`):

```rust
import "./shop/models.ae"
import "./shop/store.ae"
import "./shop/components.ae"
```

- Diamond imports are automatically deduplicated.
- Detects import cycles (`E0040`) and missing files (`E0041`).
- Virtual byte-offset `FileMap` maps every diagnostic back to its **exact source file, line, and column** in both human output and `--json`.

---

## 3. Stateful `view` Components & `Slot()` Children

Any `view` (parameterized or not) can now declare its own local `state`, `derived`, `on_mount`, and `fn` methods, AND render passed children via `Slot()`:

```rust
view Panel(title: String) uses [ui] {
  render {
    Card(padding: 16) {
      Text(title)
      Slot()
    }
  }
}

view ReviewComposer(product_id: String, on_posted: Action) uses [ui, net] {
  state author: String = ""
  state comment: String = ""

  fn submit() uses [ui, net] { ... }

  render {
    Panel(title: "Write a review") {
      Input(value: bind author, placeholder: "Your name")
      Input(value: bind comment, placeholder: "Comment", on_submit: submit)
      Button(label: "Post", on_click: submit)
    }
  }
}
```

- **Web**: Keyed per-instance component state map (`__compCtx.states`) with automatic unmount cleanup.
- **Mobile**: Emitted as top-level React components (`__Views.<Name>`) so hooks (`useRef`, `useState`, `useEffect`) preserve state properly across parent re-renders.
- Passing a children block to a component that does not declare `Slot()` still produces `E0134`.

---

## 4. Multi-Route Client Router (`route "/path/:param" -> View`)

Declare multiple pages with dynamic URL parameters validated statically against the target view's parameters (`E0132`):

```rust
route "/" -> ShopApp
route "/product/:id" -> ProductPage
```

- Navigate programmatically with `ui.navigate("/product/{product.id}")` and `ui.back()`.
- **Web**: Uses History API (`pushState` + `popstate`) with clean route disposal and SPA fallback on the backend HTTP server.
- **Mobile**: Uses a typed navigation stack (`routeStack`) with automatic parameter extraction.

---

## 5. Native SQLite WAL Persistence & HMAC-SHA256 Token Auth

### SQLite Backend (Zero npm Dependencies)
- Automatically uses `bun:sqlite` (under Bun) or `node:sqlite` (`DatabaseSync` under Node 22.5+) with `PRAGMA journal_mode = WAL`, falling back seamlessly to atomic JSON snapshots when unavailable or `AETHER_DB_DRIVER=json`.
- Inline `aether test` runs each test against an isolated `:memory:` SQLite database.

### Real HMAC-SHA256 Bearer Token Auth
- Issue signed tokens on the server with `auth.issue_token(id, role)` under `uses [secrets]` (compiler rejects `secrets` inside client views with `E0301`).
- Protect RPC endpoints by declaring `uses [auth.user]` or `uses [auth.admin]`:
  - HTTP server validates `Authorization: Bearer <token>` with `crypto.timingSafeEqual`, isolates `auth.user` per async request via `AsyncLocalStorage`, and returns `401 Unauthorized` / `403 Forbidden` automatically.
  - Client apps store tokens with `ui.set_token(token)` / `ui.clear_token()`, and `__ae_rpc` attaches the `Authorization` header automatically.
  - Inline tests verify auth rules cleanly with `auth.act_as(id, role)` and `auth.clear()`.
