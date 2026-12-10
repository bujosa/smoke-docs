# 03 · Effects & Platform Boundaries

Aether uses an explicit **Capability & Effect System (`uses [...]`)** to provide locality of reasoning and guarantee static separation between Server, Web, and Mobile code.

## Capability Catalog

| Realm | Capabilities | Allowed In |
|---|---|---|
| **Server-Only** | `db`, `db.read`, `db.write`, `fs`, `fs.read`, `fs.write`, `env`, `secrets`, `auth.user`, `auth.admin` | `service`, server `fn` |
| **Client-Only** | `ui`, `storage.local` | `view`, client `fn` |
| **Mobile-Only** | `device.camera`, `device.gps`, `device.haptics`, `device.push`, `device.biometrics` | `view` (mobile target) |
| **Universal** | `net`, `time`, `rand`, `log` | Anywhere |

## Static Boundary Guarantees

1. **No Server Leaks into Clients (`E0301`):**
   Calling `db.insert(...)` or reading `secrets` inside a `view` is a compile-time error. Move persistence into a `service` and call it over typed RPC with `uses [net]`.
2. **No UI Calls on Backend (`E0302`):**
   Calling `ui.toast(...)` or `device.camera` inside a `service` is rejected at compile time.
3. **Explicit Network Crossings (`E0201`):**
   Calling `Todos.create(...)` from a `view` method requires `uses [net]` on both the `view` and the view-local `fn`. If forgotten, the compiler emits a deterministic `suggested_fix` that `aether fix` applies automatically.

## Built-In `db` API

| Method | Required Effect | Returns |
|---|---|---|
| `db.all("Table")` | `db.read` | `List<T>` |
| `db.find("Table", id)` | `db.read` | `Option<T>` |
| `db.count("Table")` | `db.read` | `Int` |
| `db.insert("Table", record)` | `db.write` | `T` |
| `db.update("Table", id, record)` | `db.write` | `T` |
| `db.delete("Table", id)` | `db.write` | `Bool` |

In production/dev mode, `db` persists automatically to `.aether-data/db.json` (configurable via `AETHER_DB_PATH`). In `aether test`, `AETHER_DB_MEMORY=1` gives every test an isolated clean store.
