# Aether v0.3 Release Notes — Real Typing, Enums, Composable Views & `?`

Aether v0.3 fulfills every safety and ergonomic promise of the language spec while staying **zero-dependency** (~1s release build, ~4ms compile).

## 1. Gradual Type Checker (`src/typeck.rs`)
Runs automatically on every `aether check`, `aether fix`, `aether build`, and `aether test`:

| Code | What It Catches | Deterministic Autofix |
|---|---|---|
| `E0110` | Unknown field on a model (including `.with(qyt: 1)`) | Did-you-mean field name |
| `E0111` | Incompatible types (`let`, args, model/component/enum constructors, return, assignment, `==`/`!=`) | — |
| `E0112` | Assignment to an immutable `let` binding | Inserts `mut ` after `let ` |
| `E0113` | Non-`Bool` condition in `if`, `assert`, `requires`, `ensures`, `!`, `&&`, `\|\|` | — |
| `E0114` | Unknown method/property on a known type (`.length`, `.contains`, etc.) | Did-you-mean (`len()`, `includes`) |
| `E0115` | Unknown `db.*` table name (not a declared `model`) | Did-you-mean `"Model"` |
| `E0403` | Applying `?` to an `Option<T>` inside a `Result`-returning function | Inserts `.ok_or("Not found")` |

Lambda parameters inside `List<T>.filter/map/find/some/every/sorted` are automatically typed with `T`.

## 2. Typed `enum` & Exhaustive `match` (`E0120`–`E0124`, `E0035`)
```rust
enum OrderStatus {
  Confirmed
  Shipped
  Cancelled(String)
}

fn status_label(s: OrderStatus) -> String {
  match s {
    OrderStatus.Confirmed => "Confirmado"
    OrderStatus.Shipped => "Enviado"
    OrderStatus.Cancelled(reason) => "Cancelado: {reason}"
  }
}
```
- Unit variants compile to string literals (`"Confirmed"`) and support `Enum.values()` (directly compatible with `Select(value: bind ..., options: Enum.values())`).
- Single-payload variants compile to `{ _tag, value }` and persist cleanly in JSON DB round-trips.
- Non-exhaustive `match` on enums, `Result`, `Option`, `Bool`, or literals is now a **hard error (`E0120`)** listing missing arms.
- AI anti-habits `Enum::Variant` (`E0035`) and unqualified `Variant =>` (`E0124`) auto-heal via `aether fix`.

## 3. Composable Stateless `view` Components & UI Validation (`E0130`–`E0136`)
```rust
view ProductCard(product: Product, disabled: Bool, on_add: Action) uses [ui] {
  render {
    Card(padding: 14, variant: "product") {
      Text(product.name)
      Price(cents: product.price_cents, size: "lg")
      Button(label: "+ Agregar", disabled: disabled, on_click: on_add)
    }
  }
}
```
- Parameterized views compile cleanly to both **Web DOM** (`__view_ProductCard`) and **React Native / Expo** (`App.tsx`), while `route "/"` selects the root view on both targets.
- Unknown built-in UI tags (`E0130`) and unknown props (`E0131`) offer did-you-mean autofixes (`Buton(labl: "x")` → `Button(label: "x")`).
- Enforces missing required props (`E0136`), no children blocks (`E0134`), stateless component contracts (`E0133`), and no routes to parameterized views (`E0132`).

## 4. Real `?` Propagation, `.ok_or()`, and Lowered Control Flow (`E0401`–`E0404`)
```rust
fn verify_line(req: CartItem) -> Result<CartItem, String> uses [db.read] {
  let prod = db.find("Product", req.product_id).ok_or("Producto no encontrado: {req.name}")?
  if prod.stock < req.qty { return err("Stock insuficiente para {prod.name}.") }
  ok(CartItem(product_id: prod.id, name: prod.name, unit_price_cents: prod.price_cents, qty: req.qty))
}
```
- `?` early-returns `Err(e)` or `None` instead of throwing an uncaught error.
- `let x = match r { Ok(v) => v, Err(e) => return err(e) }` lowers cleanly to native JS statements so `return` exits the enclosing function.
- Rejects `?` outside `Result`/`Option` fns (`E0401`), `?` inside lambdas (`E0402`), and `return` inside expression-position IIFEs (`E0404`).

## 5. Compiler Hardening Fixes
- **Exact interpolation spans**: `aether fix` fixes typos inside `"{expr}"` accurately and never corrupts byte 0.
- **No silent state shadowing (`E0109`)**: Local bindings inside a `view` cannot shadow `state` or `derived` names.
- **Newline-aware postfix**: `(` and `[` after a newline start a new statement while `.` still chains across lines.
- **Safe RPC dispatch**: Prototype-safe `hasOwnProperty` lookup on `/_aether/rpc/:service/:method`.
- **Client bundle isolation**: Top-level `fn`s declaring `ServerOnly` effects (`db.*`, `fs.*`, `env`, `secrets`, `auth.*`) are never emitted into Web or Mobile bundles.
