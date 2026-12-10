# 02 · Language Guide

Aether is designed around **one canonical way to express every concept** — keeping syntax entropy low for both humans and AI agents.

## Core Syntax Rules

- **Bindings:** `let x = 1` (immutable by default) and `let mut count = 0` (mutable). Never `const` or `var`.
- **Functions:** `fn add(a: Int, b: Int) -> Int { a + b }`. Last expression is implicitly returned.
- **Strict Equality:** `==` and `!=` (always strict; never `===`).
- **No `null` / `undefined`:** Use `Option<T>` (`some(v)` / `None`) and `Result<T, E>` (`ok(v)` / `err(e)`).
- **No `async` / `await`:** Aether infers async boundaries automatically for RPC and I/O.
- **String Interpolation:** `"Remaining: {pending} of {total}"`.

## Models & Constraints

Models are shared across Backend, Web, and Mobile. `where` constraints and defaults are enforced automatically at construction time:

```rust
model Todo {
  id: String
  title: String where len(title) >= 1
  priority: String = "Media"
  done: Bool = false
}

// Construct with named fields:
let t = Todo(id: uid(), title: "Ship v0.2")
```

## Services & Contracts

Services always compile to `@server` and automatically expose JSON-RPC endpoints at `POST /_aether/rpc/<Service>/<method>`:

```rust
service Todos {
  fn create(title: String) -> Result<Todo, String>
    uses [db.write, net]
    requires len(title.trim()) > 0
  {
    let todo = Todo(id: uid(), title: title.trim())
    db.insert("Todo", todo)
    ok(todo)
  }
}
```

When a function returning `Result<T, String>` fails a `requires` contract, the runtime automatically returns `Err("Validation failed: precondition not satisfied")` instead of crashing.

## Pattern Matching

```rust
match db.find("Todo", id) {
  Some(todo) => ok(todo)
  None       => err("Not found")
}
```

The checker warns (`W0101`) if a `match` handles `Ok` without `Err` or `Some` without `None`.

## Inline Tests

Every `test "..." { ... }` block runs with a fresh isolated in-memory database:

```rust
test "creates and persists a todo" {
  let res = Todos.create("Learn Aether")
  assert res.is_ok()
  assert len(Todos.list()) == 1
}
```
