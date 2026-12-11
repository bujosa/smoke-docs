# 04 · UI Component Catalog & Mobile Parity (v0.9)

Aether compiles a single `view` definition into **zero-dep Reactive Web DOM** (with fine-grained patching, History SPA routing, and CSS themes) and **first-class React Native / Expo** (`App.tsx`, `package.json`, `app.json`).

Every tag, prop name, and layout token is **verified at compile time** (`E0130`–`E0137`) with did-you-mean autofixes.

---

## 1. Complete 32-Primitive Catalog

### Layout & Structure (8)
| Component | Key Props |
|---|---|
| `Page` | `title`, `theme` (`"focus" \| "store" \| "dark" \| "docs"`) |
| `Column` | `gap`, `align`, `padding`, `width`, `grow`, `radius`, `hide_on` |
| `Row` | `gap`, `align`, `justify`, `wrap`, `padding`, `width`, `grow`, `hide_on` |
| `Grid` | `cols`, `gap`, `width`, `hide_on` |
| `Split` | `ratio`, `gap`, `hide_on` |
| `Card` | `variant`, `padding`, `tone`, `radius`, `width`, `grow`, `on_click` |
| `Divider` | `label` |
| `Slot` | Renders passed children inside reusable stateful components |

### Display & Feedback (18)
| Component | Key Props |
|---|---|
| `CodeBlock` | `code` (or positional), `lang` (`"ae" \| "sh" \| ...`), `title`, `copyable` (`Bool`) — built-in XSS-safe syntax highlighting + Copy button (`v0.9.1`) |
|---|---|
| `Heading` / `Subheading` / `Text` | Positional text, `tone`, `size`, `strike`, `muted`, `align` |
| `Badge` | Positional label, `tone` |
| `Stat` | `label`, `value`, `delta`, `tone` |
| `ProgressBar` | `value`, `max`, `tone`, `label` |
| `Banner` | `title`, `message`, `tone` |
| `EmptyState` | `title`, `description`, `icon` |
| `Image` | `src`, `alt`, `width`, `height`, `radius`, `fit` |
| `Price` | `cents`, `currency`, `compare_cents` |
| `SpecRow` | `label`, `value` |
| `Link` | `to`, `label`, `variant` (`"default" \| "muted" \| "button"`) |
| `Spinner` | `label`, `size` (`"sm" \| "md" \| "lg"`) |
| `Avatar` | `name`, `src`, `size` (`"sm" \| "md" \| "lg"`), `tone` |
| `Table` | `columns: List<String>`, `rows: List<List<String>>`, `empty_text` |
| `Splash` | `title`, `subtitle`, `logo` |
| `Modal` | `open`, `title`, `on_close` |

### Interactive Controls (6)
| Component | Key Props |
|---|---|
| `Input` | `value: bind s`, `kind` (`"text\|password\|email\|number\|search\|tel\|url\|date"`), `placeholder`, `label`, `on_submit` |
| `Textarea` | `value: bind s`, `rows`, `max_length`, `placeholder`, `label` |
| `Select` | `value: bind s`, `options`, `label`, `on_change` |
| `Button` | `label`, `variant`, `tone`, `disabled`, `on_click` |
| `Checkbox` | `checked: bind b`, `label`, `on_change` |
| `Tabs` | `items: List<String>`, `active: String`, `on_change: (tab) => ...` |

---

## 2. Typed Layout Tokens (`E0137`)

- `width`: `"auto" | "full" | "sm" | "md" | "lg"`
- `grow`: `Bool`
- `radius`: `"none" | "sm" | "md" | "lg" | "full"`
- `tone`: `"neutral" | "accent" | "success" | "warning" | "danger" | "info" | "error"`
- `hide_on`: `"mobile" | "desktop"`

---

## 3. Stateful Views, `on_live` Real-Time SSE & Routing

```aether
view LiveBoard() uses [ui, net] {
  state items: List<Task> = []
  derived remaining = items.filter((t) => !t.done).len()

  on_mount { refresh() }

  // Automatically subscribes to GET /_aether/events (SSE) and cleans up on unmount!
  on_live [Task] { refresh() }

  fn refresh() uses [net] {
    match Tasks.list() {
      Ok(xs) => { items = xs }
      Err(msg) => { ui.toast(msg, tone: "danger") }
    }
  }

  render {
    Page(title: "Live Board", theme: "focus") {
      Column(gap: 16, width: "lg") {
        Heading("Tasks ({remaining} left)")
        match items.is_empty() {
          true => EmptyState(title: "All clear!", description: "Create a task to begin.")
          false => {
            for t in items {
              Card(radius: "md") { Text(t.title, strike: t.done) }
            }
          }
        }
      }
    }
  }
}

route "/" -> LiveBoard
```

---

## 4. Client & Mobile Runtime Helpers

- **Navigation & Auth:** `ui.navigate(path)`, `ui.back()`, `ui.set_token(tok)`, `ui.get_token()`, `ui.clear_token()`
- **Micro-UX & Clipboard:** `ui.copy(text)`, `ui.toast(msg)`, `ui.focus(id)`, `ui.celebrate()`, `ui.pulse(id)`, `ui.burst(id)`
- **Persistence:** `storage.get(k)`, `storage.set(k, v)`, `storage.remove(k)` (`localStorage` on Web, `@react-native-async-storage/async-storage` with automatic hydration on Mobile)
- **Native Expo Capabilities (`uses [device.*]`):** `device.haptics.impact`, `device.camera.capture`, `device.gps.current`, `device.biometrics.authenticate`, `device.push.request_permission`
