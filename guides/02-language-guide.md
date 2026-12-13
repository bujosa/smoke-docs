# Types, modules and services

Save each example as a separate `.oki` file. Pass the filename to `orkalio test`. The last expression in a function is its return value.

## Values and loops

Use `let` for a value and `let mut` when you need to assign to it later. A range like `0..3` stops before 3. Use `0..=3` to include it.

```oki
fn subtotal(prices: List<Int>) -> Int {
  let mut total = 0
  for price in prices {
    total += price
  }
  total
}

test "adds prices" {
  assert subtotal([10, 15, 5]) == 30
}
```

## Generic functions

A top-level function can use type parameters. Each type parameter must occur in an input. The compiler infers the types at each call, including inside collections. Service methods, view methods and external functions use concrete signatures.

```oki
fn first_or<T>(items: List<T>, fallback: T) -> T {
  items.first().unwrap_or(fallback)
}

test "select a value" {
  assert first_or([1, 2], 3) == 1
  assert first_or([], "empty") == "empty"
}
```

Passing `true` as the fallback for a list of integers produces `E0111`.

## Optional values and errors

Use `Option<T>` for a value that can be absent. Use `Result<T, E>` to report why an operation failed. A `match` expression must cover all cases. If you add another order state, the compiler will point out the missing branch.

```oki
enum OrderStatus {
  Pending
  Paid
  Cancelled(String)
}

fn describe(status: OrderStatus) -> String {
  match status {
    OrderStatus.Pending => "Waiting for payment"
    OrderStatus.Paid => "Confirmed"
    OrderStatus.Cancelled(reason) => "Cancelled ({reason})"
  }
}

fn first_status(items: List<OrderStatus>) -> Result<String, String> {
  let status = items.first().ok_or("No orders")?
  ok(describe(status))
}

test "describes the first order" {
  assert first_status([OrderStatus.Paid]).unwrap_or("") == "Confirmed"
  assert describe(OrderStatus.Cancelled("Duplicate")) == "Cancelled (Duplicate)"
}
```

## Imports

In `app.oki` use `import "./src/models"` to read `src/models.oki`. Resolution starts in the folder of the importing file and prefers the same suffix. In mixed projects you can choose a module explicitly, for example `import "./src/models.ae"`. The compiler reports missing files with `E0041` and cycles with `E0040`.

Bare names refer to packages. After `orkalio add utils --path ../utils`, use `import "utils"` for the library or `import { clamp } from "utils/lib"` for one function. Run `orkalio pkg audit` to review its declared capabilities.

## A model, an HTTP endpoint and a database test

Save this file as `catalog.oki`. Run `orkalio test catalog.oki`, then `orkalio openapi catalog.oki` to find the GET route. The test creates records in its own database. Starting a server will not seed it with those records.

```oki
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
}

service Store {
  @get "/api/products"
  @cache 30
  @rate_limit 120
  fn list(category: String) -> Result<List<Product>, String> uses [db.read] {
    ok(db.where("Product", category: category, order_by: "-price_cents", limit: 50))
  }
}

test "lists products and removes their reviews on delete" {
  db.insert("Product", Product(id: "p1", slug: "lamp", category: "Home", price_cents: 4900))
  db.insert("Review", Review(id: "r1", product_id: "p1", rating: 5))
  assert Store.list("Home").unwrap_or([]).len() == 1
  db.delete("Product", "p1")
  assert !db.exists("Review", "r1")
}
```

- Request `GET /api/products?category=Home`. The string parameter comes from the query. `@cache 30` sets the response lifetime in seconds. Check `X-Aether-Cache` for the cache result.
- `@ref(Product, cascade)` deletes associated reviews when their product is deleted. Choose `restrict` if a review should prevent deletion.
- `db.find` returns an option. `db.patch` changes selected fields. A transaction groups related writes. Review SQL from `orkalio migrate` before applying a schema change.
- For the other HTTP methods, see [the API generator](01-getting-started.md#generate-features). For the client, see [a live view](04-ui-components.md).

## Common methods

| Type | Built-in Methods |
|---|---|
| `String` | `.len()`, `.is_empty()`, `.trim()`, `.to_lower()`, `.to_upper()`, `.contains(s)`, `.starts_with(s)`, `.ends_with(s)`, `.split(sep)`, `.chars()`, `.repeat(n)`, `.replace(a, b)`, `.slice(a, b)`, `.parse_int()`, `.parse_float()` |
| `List<T>` | `.len()`, `.is_empty()`, `.first()`, `.last()`, `.find(f)`, `.contains(x)`, `.push(x)`, `.filter(f)`, `.map(f)`, `.flat_map(f)`, `.flat()`, `.concat(other)`, `.reduce(init, f)`, `.sum()`, `.unique()`, `.any(f)`, `.all(f)`, `.sorted(f)`, `.take(n)`, `.skip(n)`, `.reverse()`, `.join(sep)` |
| `Int` / `Float` | `.to_string()`, `.toFixed(digits)` with 0 to 100 decimals, `.toString(radix)` with a base from 2 to 36 |
| `Map<K, V>` | `m[k]`, `.get(k)`, `.has(k)`, `.set(k, v)`, `.remove(k)`, `.keys()`, `.values()`, `.len()` |
| `Option` / `Result` | `.is_some()`, `.is_none()`, `.is_ok()`, `.is_err()`, `.unwrap()`, `.unwrap_or(def)`, `.ok_or(msg)` |
| Universal | `len`, `uid()`, `now()`, `print`, `floor`, `ceil`, `round`, `min`, `max`, `abs`, `time.wait/now/iso`, `rand.int/float/bool/uuid/pick`, `log.info/warn/error` |

`concat` appends items or spreads each list argument by one level. Strict mode checks the combined element type. `flat()` removes one level. Use an integer literal for the depth when you want the compiler to infer the exact nesting.

Use a synchronous named function or an immutable alias as a callback. `map` and `filter` supply one element. `reduce` supplies the accumulator and the element. `sorted` supplies two elements to its comparator. Anonymous callbacks may omit trailing parameters.
