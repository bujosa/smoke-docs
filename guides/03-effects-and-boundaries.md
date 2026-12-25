# Effects and boundaries

Read the `uses` list to see what a function can do. For example, a view can ask a service for data with `net`. The service reads the database with `db.read`. The compiler checks both declarations, including effects introduced by calls to other functions.

| Where | Examples | What to check |
|---|---|---|
| Server | `db.read`, `db.write`, `fs.read`, `fs.write`, `env`, `secrets`, `auth.user`, `auth.admin`, `ai` | A view cannot use a server effect directly (`E0301`). |
| Client | `ui`, `storage.local` | Keep client effects out of service methods (`E0302`). |
| Device | `device.camera`, `device.gps`, `device.haptics`, `device.push`, `device.biometrics` | Check platform support and user permissions on a device. |
| Shared | `net`, `time`, `rand`, `log` | Declare only the effects you call. |

## Read a record

Save this as `lookup.smoke`. Run `smoke test lookup.smoke`. The missing record becomes a typed error. The second call succeeds after inserting a row.

```smoke
model Note {
  id: String
  title: String
}

service Notes {
  @get "/api/notes/:id"
  fn by_id(id: String) -> Result<Note, String> uses [db.read] {
    db.find("Note", id).ok_or("Note not found")
  }
}

test "looks up one note" {
  assert Notes.by_id("one").is_err()
  db.insert("Note", Note(id: "one", title: "Read this"))
  assert Notes.by_id("one").is_ok()
}
```

## Investigate a missing effect

Remove `uses [db.read]` from `by_id`. Run `smoke check lookup.smoke --json` and inspect `E0201`. Restore the declaration and run the test again. Review changes if you use `smoke fix` because it edits the file.

Move asynchronous work to an event handler or `on_mount`. Keep `derived` and `render` synchronous. The compiler infers asynchronous calls, so you can call `Notes.by_id(id)` directly in a handler.

## Calling external code

Use `env.require` in a service for required configuration, and handle failure with `?` or `match`. Keep private configuration out of client code. The read effect above permits access to a database. Decide separately which users may read an individual note before exposing a route.

An `extern fn` declaration specifies a module, function signature and effects. The docs portal uses `run_playground` in `docs/api.smoke` with a local JavaScript bridge in `docs/playground.mjs`. Review the external implementation before running it. Compiler checks on Smoke declarations cannot inspect the behavior of external code.
