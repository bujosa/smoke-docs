# Building Mobile Apps (iOS & Android) with Smoke

Smoke compiles `.smoke` views directly into a ready-to-run **React Native / Expo SDK 52** project (`dist/mobile/App.tsx`, `smoke-runtime.js`, `package.json`, `app.json`, `tsconfig.json`) sharing the exact same models, validation rules, themes, and typed RPC/REST services as your backend and web app.

## 1. Create a Mobile Project

Start from the built-in mobile template (or `smoke new fullstack` to share one backend across Web + iOS + Android):

```sh
smoke new mobile tracker
cd tracker
smoke build --target mobile --minify
```

Then run it in **Expo Go** (SDK 52), **iOS Simulator**, or **Android Emulator**:

```sh
cd dist/mobile
npm install
npm run typecheck
npm start
```

- Press **`i`** for iOS Simulator, **`a`** for Android Emulator, or scan the QR code with **Expo Go** on a physical phone.

## 2. Connecting Mobile to Your Backend API

During local development, the generated mobile runtime defaults to `http://localhost:3000` on iOS Simulator and `http://10.0.2.2:3000` on Android Emulator. For a physical phone on Wi-Fi or a deployed server, set `EXPO_PUBLIC_SMOKE_API_URL` before starting Expo:

```sh
# Terminal 1 — start your Smoke backend (Node/Bun or Native C11)
smoke dev

# Terminal 2 — launch Expo pointed at your machine's LAN IP or production URL
cd dist/mobile
EXPO_PUBLIC_SMOKE_API_URL="http://192.168.1.50:3000" npm start
```

Never place secret API keys or database credentials in `EXPO_PUBLIC_*` variables — keep secrets in server-side `service` handlers.

## 3. Shared Models, Native Haptics, Tabs & Offline State

Declare mobile hardware capabilities (`device.haptics`, `device.camera`, `device.gps`, `device.biometrics`, `device.push`) in `uses [...]`. The compiler statically guarantees they can only be called from client/mobile views — never from server services.

```smoke
model Habit {
  id: String
  name: String
  streak: Int = 0
  done_today: Bool = false
}

service Habits {
  @get "/api/habits"
  fn list() -> List<Habit> uses [db.read] {
    db.all("Habit")
  }

  @post "/api/habits"
  fn create(name: String) -> Result<Habit, String> uses [db.write] {
    let clean = name.trim()
    if clean.is_empty() {
      return err("Habit name is required")
    }
    ok(db.insert("Habit", Habit(id: uid(), name: clean, streak: 0, done_today: false)))
  }

  @post "/api/habits/:id/check"
  fn check_in(id: String) -> Result<Habit, String> uses [db.read, db.write] {
    match db.find("Habit", id) {
      some(h) => {
        let next = h.with(done_today: true, streak: h.streak + 1)
        ok(db.update("Habit", h.id, next))
      }
      none => err("404: Habit not found")
    }
  }
}

theme EmberMobile {
  primary: "#F59E0B"
  background: "#0B0D12"
  font: "system"
  spacing: 16
  radius: 16
}

view HabitTracker() uses [ui, net, device.haptics] {
  state items: List<Habit> = []
  state draft: String = ""
  state tab: String = "Today"

  derived visible = if tab == "Done" {
    items.filter((h) => h.done_today)
  } else {
    items
  }

  fn load() uses [net] {
    items = Habits.list()
  }

  fn add() uses [ui, net, device.haptics] {
    match Habits.create(draft) {
      Ok(_) => {
        draft = ""
        device.haptics.impact("medium")
        ui.toast("Habit added")
        load()
      }
      Err(msg) => {
        ui.toast(msg)
      }
    }
  }

  fn complete(id: String) uses [ui, net, device.haptics] {
    match Habits.check_in(id) {
      Ok(_) => {
        device.haptics.impact("light")
        load()
      }
      Err(msg) => {
        ui.toast(msg)
      }
    }
  }

  fn switch_tab(next: String) uses [ui] {
    tab = next
  }

  on_mount { load() }

  render {
    Page(title: "Habits", theme: "EmberMobile") {
      Column(gap: 14) {
        Row(justify: "between", align: "center") {
          Heading("Daily Habits")
          Badge(text: "{items.len()} total", tone: "accent")
        }
        Tabs(items: ["Today", "Done"], active: tab, on_change: switch_tab)
        Row(gap: 8, align: "end") {
          Input(value: bind draft, label: "New habit", placeholder: "Run 5km...", grow: true, on_submit: add)
          Button(label: "Add", variant: "primary", on_click: add)
        }
        for h in visible {
          Card(key: h.id, padding: 14, radius: "md") {
            Row(justify: "between", align: "center") {
              Column(gap: 2) {
                Text(h.name)
                Text("Streak: {h.streak} days", muted: true)
              }
              Button(
                label: if h.done_today { "Done" } else { "Check in" },
                variant: if h.done_today { "secondary" } else { "primary" },
                size: "sm",
                on_click: () => { complete(h.id) }
              )
            }
          }
        }
      }
    }
  }
}

route "/" -> HabitTracker
```

## 4. Multi-Screen Navigation, Auth Tokens & File Uploads

- **Navigation**: Declare multiple `route "/..." -> ScreenView` entries and call `ui.navigate("/detail")` or `ui.back()` — Smoke automatically wires an in-app navigation stack with safe-area padding on iOS & Android.
- **Persistent Session Tokens**: Store Bearer tokens with `ui.set_token(token)` / `ui.get_token()` / `ui.clear_token()`; every typed service call automatically sends `Authorization: Bearer <token>`.
- **Uploads**: Drop `FileUpload(label: "Attach photo", on_upload: handle_url)` into any view; Smoke automatically includes `expo-document-picker` only when `FileUpload` is used (zero bloat otherwise).

## 5. Device Capabilities Reference

| Capability (`uses [...]`) | Method | Returns |
|---|---|---|
| `device.haptics` | `device.haptics.impact("light" \| "medium" \| "heavy")` | Tactile feedback |
| `device.camera` | `device.camera.capture()` | `Result<String, String>` (image URI) |
| `device.gps` | `device.gps.current()` | `Result<String, String>` (`"lat,lng"`) |
| `device.biometrics` | `device.biometrics.authenticate("Unlock")` | `Result<Bool, String>` |
| `device.push` | `device.push.request_permission()` | `Result<String, String>` (push token) |

## 6. Shipping to Production

1. Deploy your API once — e.g., as a **10 MB native C11 Alpine container** (`smoke deploy app.smoke --native --out deploy`).
2. Build your mobile bundle with `smoke build app.smoke --target mobile --minify`.
3. In `dist/mobile`, set `EXPO_PUBLIC_SMOKE_API_URL=https://api.yourapp.com`, verify with `npm run typecheck`, and publish with **EAS Build** (`npx eas build --platform all`).
