# 06 · CLI Reference

## Commands

### `aether spec`
Prints the compact 1-page language specification tailored for AI agents.

### `aether check <file.ae> [--json]`
Runs lexing, parsing, semantic validation, effect tracking, and server/client boundary verification.
- Exit code `0`: no errors (warnings allowed).
- Exit code `1`: one or more errors.

### `aether fix <file.ae> [--json]`
Applies all deterministic `suggested_fixes` from `aether check` in-place (up to 4 convergence passes).
- Exit code `0`: 0 remaining errors.
- Exit code `1`: manual errors remain (e.g. boundary violation `E0301`).

### `aether outline <file.ae> [--json]`
Outputs a compact semantic map of models, services (with generated `/_aether/rpc/...` paths), views, routes, functions, and tests.

### `aether test <file.ae> [--json]`
Compiles and executes all inline `test "..." { ... }` blocks with `AETHER_DB_MEMORY=1` (fresh DB per test) and outputs structured JSON test timings and pass/fail status.

### `aether build <file.ae> [--target all|server|web|mobile] [--out dist] [--json]`
Compiles `.ae` source into target bundles:
- `server` → `<out>/server/server.mjs`
- `web` → `<out>/web/{index.html,app.js,styles.css}`
- `mobile` → `<out>/mobile/App.tsx`

### `aether dev <file.ae> [--port 3000]`
Compiles all targets into `.aether-dev/` and launches the live full-stack Backend + Web server using Bun or Node.

## Error Code Reference

| Code | Category | Meaning |
|---|---|---|
| `E0001`–`E0020` | `syntax` | Lexing and parsing errors |
| `E0030`–`E0034` | `ai-habit` | JS/TS/Python habit detected (`const`, `function`, `async`/`await`, `===`, `null`) with auto-fix |
| `E0100`–`E0108` | `semantic` / `type` | Duplicates, unknown types/identifiers, wrong arity, invalid `bind`, missing model fields |
| `E0201` | `effect` | Undeclared effect used in function or view (with auto-fix) |
| `E0301` | `boundary` | Server-only effect (`db.*`, `fs.*`, `secrets`) used inside a client `view` |
| `E0302` | `boundary` | Client/mobile-only effect (`ui`, `device.*`) used inside a backend `service` |
| `E0303` | `effect` | Unknown capability name |
| `W0101` | `exhaustiveness` | Non-exhaustive `match` on `Result` or `Option` |
