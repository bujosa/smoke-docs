# Traits, `impl` Methods & Polymorphism

Smoke gives you clean, zero-ceremony object behavior and polymorphism without class inheritance hierarchies, prototype chains, or virtual-dispatch overhead.

- **Inherent `impl TypeName`** attaches static constructors and instance methods (`self`) to any `model` or `enum`.
- **`trait Name`** defines a shared behavioral contract with required method signatures and optional **default method bodies**.
- **`impl Trait for TypeName`** implements the contract for a concrete model or enum (automatically inheriting any default methods you don't override).
- **Generic trait bounds (`<T: Trait>` or `<T: A + B>`)** let you write reusable polymorphic functions that are **monomorphized statically at compile time** across JS, Web, Node, Mobile, WASM, Rust, Zig, and Native C11 (`--target c`).

---

## 1. Inherent `impl` Methods on Models and Enums

Use `impl` to colocate domain logic with your data models and enums:

```smoke
enum Status {
  Draft
  Published
  Archived
}

model Article {
  title: String
  views: Int
  status: Status
}

impl Status {
  fn is_public(self) -> Bool {
    match self {
      Status.Published => true,
      _ => false,
    }
  }
}

impl Article {
  fn draft(title: String) -> Article {
    Article(title: title, views: 0, status: Status.Draft)
  }

  fn publish(self) -> Article {
    self.with(status: Status.Published)
  }

  fn summary(self) -> String {
    "{self.title} ({self.views} views)"
  }
}

test "inherent impl methods on models and enums" {
  let a = Article.draft("Hello Smoke").publish()
  assert(a.status.is_public())
  assert(a.summary() == "Hello Smoke (0 views)")
}
```

---

## 2. Declaring Traits with Default Method Bodies

A `trait` declares required methods (no `{ ... }` body) and optional default methods (with `{ ... }`). Default methods can call other methods on `self`:

```smoke
trait Printable {
  fn label(self) -> String
  fn banner(self) -> String {
    "[{self.label()}]"
  }
}

model User {
  name: String
}

model Bot {
  id: Int
}

impl Printable for User {
  fn label(self) -> String {
    self.name
  }
}

impl Printable for Bot {
  fn label(self) -> String {
    "bot-{self.id}"
  }

  // Override the default method when needed
  fn banner(self) -> String {
    "<BOT:{self.label()}>"
  }
}

test "default trait methods and overrides" {
  let u = User(name: "Ada")
  let b = Bot(id: 42)
  assert(u.banner() == "[Ada]")
  assert(b.banner() == "<BOT:bot-42>")
}
```

---

## 3. Generic Functions with Single and Multiple Trait Bounds

Constrain generic functions with `<T: Trait>` or `<T: TraitA + TraitB>`. The Smoke compiler checks every call site statically (`E0155` if a type does not implement the required trait) and specializes the function at compile time for zero runtime overhead:

```smoke
trait Named {
  fn title(self) -> String
}

trait Billable {
  fn cents(self) -> Int
}

model Plan {
  name: String
  monthly_cents: Int
}

impl Named for Plan {
  fn title(self) -> String {
    self.name
  }
}

impl Billable for Plan {
  fn cents(self) -> Int {
    self.monthly_cents
  }
}

fn format_line<T: Named + Billable>(item: T) -> String {
  let dollars = floor(item.cents() / 100)
  "{item.title()}: ${dollars}"
}

test "multi-trait generic bounds" {
  let pro = Plan(name: "Pro", monthly_cents: 2900)
  assert(format_line(pro) == "Pro: $29")
}
```

---

## 4. Compile-Time Trait Diagnostics

| Code | Meaning | How to fix |
| --- | --- | --- |
| `E0150` | Unknown target model or enum in `impl` | Check spelling or import the model/enum |
| `E0151` | Duplicate method or collision with built-in (`.with`, enum variant) | Pick a unique method name |
| `E0152` | Unknown trait in `impl Trait for Type` | Declare `trait Name { ... }` or import it |
| `E0153` | Missing required method in `impl Trait for Type` | Implement all non-default methods declared by the trait |
| `E0154` | Trait method signature mismatch (`self`, arity, param/return type) | Match the trait's declared signature |
| `E0155` | Duplicate `impl Trait for Type` or unsatisfied `<T: Trait>` bound | Add `impl Trait for Type { ... }` or remove duplicate impl |

All trait code works identically in `--target server`, `--target web`, `--target mobile`, `--target edge`, `--target wasm`, `--target native`, `--target zig`, and `--target c`.
