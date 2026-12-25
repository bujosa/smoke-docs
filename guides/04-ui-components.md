# Web and mobile components

Generate a browser app with `smoke build --target web` or an Expo project with `smoke build --target mobile`. Consult the [first app guide](01-getting-started.md) for how to start each project.

## 1. Choose a component

Use `smoke help ui` to list the built-in components. Run `smoke help ui Button` to see the exact property names that your compiler accepts. For machine-readable input, use `smoke help ui Button --json`.

- Put a screen inside `Page`. Group content with `Column`, `Row`, `Card`, `Grid` or `Split`.
- Use `Heading("Your notes", control_id: "title")` and call `ui.focus("title")` after a section change. On the web the heading accepts programmatic focus without adding a Tab stop.
- Bind text with `Input(value: bind name, label: "Name")`. Pass a handler to `Button(label: "Save", on_click: save)`.
- Use `CodeBlock` for copyable code, `Accordion` for expandable content and `Chart` for bar, line or area charts. Use `Slot()` inside reusable components to render their children.

The following table comes from the compiler’s component definitions. Each row lists the names that the checker accepts. Some properties depend on the target runtime.

<!-- components -->
| Component | Accepted properties |
|---|---|
| `Accordion` | `title`, `open`, `class`, `key` |
| `Avatar` | `name`, `src`, `size`, `tone`, `class`, `key` |
| `Badge` | `text`, `tone`, `control_id`, `class`, `key` |
| `Banner` | `text`, `tone`, `class`, `key` |
| `Button` | `label`, `variant`, `size`, `active`, `disabled`, `control_id`, `on_click`, `on_long_press`, `accessibility_label`, `on_cancel`, `class`, `key` |
| `Canvas` | `width`, `height`, `duration`, `fps`, `time`, `paused`, `background`, `alt`, `class`, `key` |
| `Card` | `padding`, `variant`, `width`, `grow`, `radius`, `tone`, `hide_on`, `class`, `key` |
| `Chart` | `kind`, `title`, `labels`, `values`, `tone`, `height`, `class`, `key` |
| `Checkbox` | `checked`, `label`, `disabled`, `control_id`, `on_change`, `class`, `key` |
| `Circle` | `x`, `y`, `radius`, `fill`, `end`, `stroke`, `weight`, `opacity` |
| `CodeBlock` | `code`, `lang`, `title`, `copyable`, `class`, `key` |
| `Column` | `gap`, `padding`, `align`, `justify`, `width`, `grow`, `radius`, `tone`, `hide_on`, `class`, `key` |
| `Divider` | `class`, `key` |
| `EmptyState` | `title`, `subtitle`, `class`, `key` |
| `FileUpload` | `label`, `accept`, `disabled`, `control_id`, `on_upload`, `on_error`, `class`, `key` |
| `Grid` | `columns`, `gap`, `padding`, `width`, `hide_on`, `class`, `key` |
| `Heading` | `text`, `level`, `control_id`, `class`, `key` |
| `Image` | `src`, `alt`, `height`, `on_click`, `class`, `key` |
| `Input` | `value`, `placeholder`, `label`, `kind`, `autocomplete`, `disabled`, `control_id`, `grow`, `on_change`, `on_submit`, `on_cancel`, `class`, `key` |
| `Landscape` | `sky`, `terrain`, `wind`, `intensity`, `speed`, `time`, `seed`, `village`, `paused`, `alt`, `class`, `key` |
| `Line` | `x1`, `y1`, `x2`, `y2`, `stroke`, `weight`, `opacity` |
| `Link` | `to`, `label`, `variant`, `current`, `control_id`, `class`, `key` |
| `Modal` | `open`, `title`, `subtitle`, `on_close`, `class`, `key` |
| `Motion` | `effect`, `duration`, `delay`, `amount`, `paused`, `class`, `key` |
| `Page` | `title`, `theme`, `lang`, `width`, `class`, `key` |
| `Particles` | `kind`, `count`, `seed`, `wind`, `gravity`, `speed`, `size`, `color`, `opacity` |
| `Price` | `cents`, `size`, `class`, `key` |
| `ProgressBar` | `value`, `max`, `label`, `class`, `key` |
| `Rect` | `x`, `y`, `width`, `height`, `fill`, `end`, `stroke`, `weight`, `opacity` |
| `Row` | `gap`, `align`, `justify`, `compact`, `width`, `grow`, `radius`, `tone`, `hide_on`, `class`, `key` |
| `Scene` | `width`, `height`, `alt`, `class`, `key` |
| `Select` | `value`, `options`, `labels`, `label`, `disabled`, `control_id`, `on_change`, `on_cancel`, `class`, `key` |
| `Shader` | `kind`, `field`, `color`, `accent`, `speed`, `intensity` |
| `Shape` | `path`, `fill`, `end`, `opacity`, `stroke`, `weight`, `class`, `key` |
| `Slot` | `key` |
| `Solid` | `kind`, `speed`, `particles`, `paused`, `alt`, `class`, `key` |
| `SpecRow` | `label`, `value`, `class`, `key` |
| `Spinner` | `label`, `size`, `class`, `key` |
| `Splash` | `title`, `subtitle`, `badge`, `visible`, `class`, `key` |
| `Split` | `gap`, `padding`, `width`, `hide_on`, `class`, `key` |
| `Stat` | `label`, `value`, `tone`, `class`, `key` |
| `Subheading` | `text`, `class`, `key` |
| `Table` | `columns`, `rows`, `empty_text`, `class`, `key` |
| `Tabs` | `items`, `active`, `on_change`, `control_id`, `class`, `key` |
| `Text` | `text`, `strike`, `muted`, `class`, `key` |
| `Textarea` | `value`, `rows`, `placeholder`, `label`, `disabled`, `control_id`, `max_length`, `on_submit`, `on_cancel`, `class`, `key` |
<!-- /components -->

## Use private uploads

Set `SMOKE_UPLOAD_ACCESS=private` on a server with authentication. Both upload and download require the user's Bearer token. A normal link cannot send that header. Download with an authenticated request. The default is `public`. Changing modes keeps the two sets of files separate.

## Animate a group

Wrap content in `Motion(effect: "rise", duration: 520) { Heading("Welcome") }`. Use `rise`, `slide`, `pop`, `spring` or `fade` for entrances. Use `drift`, `float`, `sway`, `twinkle`, `spin` or `breathe` for continuous motion. Bind `paused` to a Boolean control. The system preference for reduced motion takes precedence.

Inside `Scene`, wrap one or more `Shape` paths in `Motion` to animate an entire layer. The kit includes a complete example in `examples/marea.smoke`.

## Program a frame

Create an animation with `smoke new animation moon`. The default target is a self-contained HTML file. A `Canvas` evaluates its layers using fractional `seconds`, normalized `progress` and integer `frame_ms`. Set `duration` in milliseconds and `fps` from 1 to 60. Set `time` in milliseconds to seek or `paused` to pause playback. Use `if` or `for` to draw shapes and effects. Place interactive controls outside the canvas.

Use `math.sin` and `math.cos` with radians, `physics.fall(y, velocity, gravity, seconds)` for vertical motion and `physics.hit(x, y, radius, x2, y2, radius2)` for circle contact. Use `physics.bounce(384, -640, 640, 384, 1, seconds)` for repeated jumps. The fifth argument controls restitution from 0 to 1. See `examples/pulso.smoke`. For a draggable ring use `Solid(kind: "torus", alt: "Ring")` outside the canvas. To render one local Canvas or Landscape as MP4 run `smoke video --out moon.mp4` with Node, FFmpeg and `@napi-rs/canvas` installed. Add `--audio track.mp3` for local audio encoded as AAC. The clip is trimmed or padded with silence to match the drawing. This executes the project. Use trusted code only.

For a custom gradient, set `Shader(field: 0.5 + 0.5 * math.sin(6 * u + 2 * math.pi() * progress), color: "#100F42", accent: "#66EFCD")`. The horizontal and vertical coordinates `u` and `v` run from 0 to 1 starting at the top left. The formula mixes the two colors. Pick either a formula or a preset. WebGL 2 runs formulas when available. The CPU fallback and video exporter sample formulas at up to 480 × 360, then scale. See `examples/ondas.smoke`.

To layer weather over a background, start with `Shader(kind: "aurora")` and add `Particles(kind: "snow", count: 140, seed: 42)` inside the same `Canvas`. Also try `ocean` or `plasma` for the background and `stars`, `rain` or `sparks` for the particles. A seed makes seeking repeatable. Presets blend into the next cycle during its final quarter, up to 1.25 seconds. For a custom `field`, make your own formula periodic.

## Animate a landscape

Use `Landscape(sky: "aurora", terrain: "fjord", wind: 42, alt: "Northern lights")` for a 20-second loop. Select `night` or `dawn` to change the light, `islands` or `open` to change the coast. Set `wind` and `intensity` from 0 to 100 and `speed` from 0 to 300 percent. Use `paused` to stop the clock or `time: 8000` to display a specific frame in milliseconds. System reduced motion stops playback.

See `examples/norte/app.smoke` in the kit. The browser and macOS use Canvas 2D. Expo loads the same renderer in a local WebView. To share a single UI-only page with its JavaScript and CSS embedded, run `smoke build --target html --minify` and open `dist/html/index.html`.

### Upload a document

Use `FileUpload(label: "Choose a file", accept: "image/*,.pdf", on_upload: received, on_error: failed)`. Both handlers take one `String`. A successful upload returns the server path `/_smoke/files/...`. An error returns a message. Cancelling the picker calls neither handler.

On mobile, rebuild and install the generated dependencies in `dist/mobile`. The picker selects one document. Use `device.camera.capture()` for a local camera URI. The sample upload route accepts a file of up to 5 MiB. Use non-sensitive test files. The `accept` filter runs in the client.

## 2. Typed Layout Tokens (`E0137`)

- `width`: `"auto" | "full" | "sm" | "md" | "lg"`
- `grow`: `Bool`
- `radius`: `"none" | "sm" | "md" | "lg" | "full"`
- `tone`: `"neutral" | "accent" | "success" | "warning" | "danger" | "info" | "error"`
- `hide_on`: `"mobile" | "desktop"`

---

## 3. Stateful Views, `on_live` Real-Time SSE & Routing

Save this example as `board.smoke` and run `smoke dev board.smoke`. The empty list is expected on the first visit. The `on_live` handler refreshes the board after task changes.

```smoke
model Task {
  id: String
  title: String
  done: Bool
}

service Tasks {
  fn list() -> Result<List<Task>, String> uses [db.read] {
    ok(db.all("Task"))
  }
}

view LiveBoard() uses [ui, net] {
  state items: List<Task> = []
  derived remaining = items.filter((t) => !t.done).len()

  on_mount { refresh() }

  // Automatically subscribes to GET /_smoke/events (SSE) and cleans up on unmount!
  on_live [Task] { refresh() }

  fn refresh() uses [net, ui] {
    match Tasks.list() {
      Ok(xs) => { items = xs }
      Err(msg) => { ui.toast(msg) }
    }
  }

  render {
    Page(title: "Live Board", theme: "focus") {
      Column(gap: 16, width: "lg") {
        Heading("Tasks ({remaining} left)")
        match items.is_empty() {
          true => EmptyState(title: "All clear!", subtitle: "Create a task to begin.")
          false => {
            for t in items {
              Card(radius: "md") { Text(t.title) }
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
