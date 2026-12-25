# Building Web Apps with Smoke

Smoke compiles reactive `.smoke` views into zero-dependency JavaScript, pruned CSS, server-rendered HTML (**True SSR + in-place hydration**), and pure-Rust **Source Map v3** files — or embeds the entire SPA inside a single **Native C11 binary** (`--target c`).

## 1. Create a Web Project

```sh
smoke new web storefront
cd storefront
smoke dev
```

Or create a full-stack app (SQLite database + REST API + reactive Web UI + Expo Mobile) in one command:

```sh
smoke new simple tasks
cd tasks
smoke dev
```

## 2. Reactive Views, State, Derived Values & Live Updates

A `view` declares local reactive `state`, memoized `derived` values, lifecycle hooks (`on_mount`, `on_live`), and a declarative `render` tree.

```smoke
model Release {
  id: String
  name: String
  channel: String = "stable"
  published: Bool = false
}

service Releases {
  @get "/api/releases"
  fn list() -> List<Release> uses [db.read] {
    db.all("Release")
  }

  @post "/api/releases"
  fn create(name: String, channel: String) -> Result<Release, String> uses [db.write] {
    let clean = name.trim()
    if clean.is_empty() {
      return err("Release name is required")
    }
    ok(db.insert("Release", Release(id: uid(), name: clean, channel: channel, published: false)))
  }
}

theme EmberWeb {
  primary: "#F59E0B"
  background: "#0B0D12"
  font: "system"
  spacing: 16
  radius: 14
}

view ReleaseBoard() uses [ui, net] {
  state items: List<Release> = []
  state name: String = ""
  state filter: String = "all"
  state error: String = ""

  derived visible = if filter == "all" {
    items
  } else {
    items.filter((r) => r.channel == filter)
  }

  fn reload() uses [net] {
    items = Releases.list()
  }

  fn add() uses [net] {
    match Releases.create(name, "stable") {
      Ok(_) => {
        name = ""
        error = ""
        reload()
      }
      Err(msg) => {
        error = msg
      }
    }
  }

  fn set_filter(tab: String) uses [ui] {
    filter = tab
  }

  on_mount { reload() }
  on_live [Release] { reload() }

  render {
    Page(title: "Smoke Releases", width: "lg", theme: "EmberWeb") {
      Column(gap: 16) {
        Row(justify: "between", align: "center") {
          Heading("Releases ({visible.len()})")
          Tabs(items: ["all", "stable", "beta"], active: filter, on_change: set_filter)
        }
        if error != "" {
          Banner(text: error, tone: "error")
        }
        Row(gap: 8, align: "end") {
          Input(value: bind name, label: "Version", placeholder: "v1.6.0", grow: true, on_submit: add)
          Button(label: "Publish", variant: "primary", on_click: add)
        }
        Grid(columns: 2, gap: 12) {
          for rel in visible {
            Card(key: rel.id, padding: 14, radius: "md") {
              Row(justify: "between", align: "center") {
                Text(rel.name)
                Badge(text: rel.channel, tone: "accent")
              }
            }
          }
        }
      }
    }
  }
}

route "/" -> ReleaseBoard
```

### Controlling Page Width & Custom CSS

- Set `Page(width: "full" | "wide" | "lg" | "md" | "sm")` for edge-to-edge dashboards (`"full"`), widescreen layouts (`"wide"`), or centered reading widths (`"md"`). Invalid width strings are rejected at compile time.
- Attach a local stylesheet with `import "./styles.css"` and pass `class: "hero-card"` on any UI component. `smoke dev` hot-reloads CSS without restarting the server.

## 3. Multi-Page Routing, Optimistic UI & Real-Time Channels

Map URL paths directly to views using `route`, wrap instant UI updates in `optimistic { ... }`, and stream real-time messages via `on_channel`:

```smoke
view HomePage() uses [ui] {
  state likes: Int = 0

  fn like() uses [ui] {
    likes += 1
    ui.toast("Liked!")
  }

  render {
    Page(title: "Home", width: "md", theme: "focus") {
      Column(gap: 12) {
        Heading("Welcome to Smoke")
        Text("Likes: {likes}")
        Row(gap: 8) {
          Button(label: "Like", variant: "primary", on_click: like)
          Link(label: "About", to: "/about")
        }
      }
    }
  }
}

view AboutPage() uses [ui] {
  render {
    Page(title: "About", width: "md", theme: "focus") {
      Column(gap: 12) {
        Heading("About Smoke")
        Text("Zero-dependency full-stack compiler for Web, Mobile, Edge, and Native C11.")
        Link(label: "Back home", to: "/")
      }
    }
  }
}

route "/" -> HomePage
route "/about" -> AboutPage
```

## 4. Animations, Shaders & Single-File HTML Export

Use `Canvas`, `Shader`, `Particles`, `Landscape`, and `Motion` for hardware-smooth interactive visuals — and export a standalone zero-server HTML file with `--target html`:

```smoke
view EmberPulse() uses [ui] {
  state paused: Bool = false
  fn toggle() uses [ui] { paused = !paused }

  render {
    Page(title: "Ember Pulse", width: "md", theme: "focus") {
      Column(gap: 12) {
        Canvas(width: 800, height: 320, duration: 5000, fps: 30, paused: paused) {
          Shader(kind: "aurora", color: "#0B0D12", accent: "#F59E0B")
          Circle(x: 100 + 600 * progress, y: 160, radius: 28, fill: "#FFD46B")
        }
        Button(label: if paused { "Resume" } else { "Pause" }, on_click: toggle)
      }
    }
  }
}

route "/" -> EmberPulse
```

```sh
smoke build pulse.smoke --target html --minify      # Single self-contained dist/html/index.html
smoke video pulse.smoke --out clip.mp4              # Render Canvas/Landscape directly to MP4
```

## 5. True SSR, Hydration, Source Maps & Native C11 Deployment

| Target | Command | Output |
|---|---|---|
| **Static Web SPA** | `smoke build --target web --minify` | `dist/web/` (`index.html`, pruned `app.js`, `styles.css`, `app.js.map`) |
| **Full-Stack Node/Bun + True SSR** | `smoke build --target all --minify` | `dist/server/server.mjs` + `ssr.mjs` (`X-Smoke-Render: server`, in-place hydration) |
| **Single-Binary Native C11 Web + API** | `smoke build --target c --minify` | `dist/c/main` (pre-gzipped embedded SPA + API + SSE + SQLite WAL, `~3 MB` RSS) |
| **Edge Worker (Cloudflare / Deno)** | `smoke build --target edge --minify` | `dist/edge/worker.mjs` (Web-Standard Fetch, zero `node:*` imports) |
| **Single-File Offline HTML** | `smoke build --target html --minify` | `dist/html/index.html` |

Set `SMOKE_SSR=0` (or `SMOKE_SSR=0`) to disable server-side rendering if you want pure client rendering on Node/Bun.
