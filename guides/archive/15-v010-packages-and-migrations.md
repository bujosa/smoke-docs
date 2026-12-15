# 15 · Aether v0.10 Release Notes — Capability-Sandboxed Packages & SQL Migrations

**Build, share, audit, and install `.ae` packages safely — with compile-time capability sandboxing (`E0309`), zero `postinstall` scripts, deterministic `aether.lock` (SHA-256), typed `@ref` traversal (`db.children`/`db.parent`), and deterministic SQLite DDL migrations (`aether migrate`).**

---

## 1. Why Aether Packages Are Safer Than npm

Traditional package managers let any transitive dependency run shell scripts during install (`postinstall`) and silently access environment secrets, disk, or network at runtime.

**Aether eliminates both attack surfaces at compile time:**
1. **Zero `postinstall` scripts:** Installing a package never executes code.
2. **Manifest Capability Allowlist (`"permissions"` in `aether.json`):** Every package declares the maximum effects it is allowed to use (e.g. `[]` for 100% pure libraries, or `["ui"]`, `["db.read", "net"]`).
3. **Compile-Time Enforcement (`E0309`):** If any function, service, view, or `extern fn` inside a package uses a capability not permitted in `"permissions"` — or if the consuming app narrows a dependency's `"permissions"` in its own `aether.json` — compilation fails immediately with **`E0309`**.
4. **Deterministic Lockfile (`aether.lock`):** Pure zero-dependency FIPS 180-4 SHA-256 content digests across all package files + pinned git commit SHAs.

---

## 2. Package Authoring & Consuming Workflow

```bash
# 1. Create a reusable package (`permissions: []` by default)
aether new my-kit --template package
cd my-kit
aether check src/lib.ae && aether test src/lib.ae
aether pkg pack                  # Validates + emits my-kit-0.1.0.tar.gz + sha256:...

# 2. Install in any Aether app (local path or git URL)
cd ../my-app
aether add my-kit --path ../my-kit
# or: aether add my-kit --git https://github.com/user/my-kit.git --tag v0.1.0 --permissions ui

# 3. Audit every dependency's capabilities (CI & AI-agent ready)
aether pkg audit
aether pkg audit --json
```

Import packages cleanly with bare specifiers, selective barrel re-exports, subpaths, or module aliases:

```aether
import "aether-kit"
import "aether-kit/ui"
import { slugify, format_usd, MetricPill } from "aether-kit"
import "aether-kit" as kit
```

---

## 3. Typed Relational Helpers & Deterministic SQL Migrations

- **`db.children("ChildModel", "fk_field", parent_id) -> List<ChildModel>`** (`uses [db.read]`): statically verifies `"fk_field"` exists on `ChildModel` (`E0112`) and executes parameterized SQLite / JSON queries.
- **`db.parent("ParentModel", fk_id) -> Option<ParentModel>`** (`uses [db.read]`): traverses `@ref` foreign keys cleanly (accepts `String` or `Option<String>`).
- **`aether migrate <file.ae> [--out migrations/] [--json]`**: topologically sorts models so `@ref(Parent)` tables precede child tables, emits idempotent `CREATE TABLE IF NOT EXISTS`, `FOREIGN KEY ... ON DELETE ...`, `CREATE [UNIQUE] INDEX IF NOT EXISTS`, and stamps a deterministic `sha256:` schema fingerprint.

---

## 4. Expanded AI-Agent MCP Server (12 Tools)

- **Tool #11 — `aether_pkg_audit`**: Audits dependency capability permissions, actual effects, `extern fn` bindings, SHA-256 digests, and `E0309` violations in one JSON call.
- **Tool #12 — `aether_migrate`**: Generates deterministic SQLite DDL migrations + schema fingerprint directly from an `.ae` entry file.
- **`aether context`** now surfaces installed packages and their effective permissions (`Packages: aether-kit@0.1.0 [ui]`).

---

## 5. Quality Gate

- **94 / 94 Rust tests passing** on both **Bun 1.3.11** and **Node 24.1.0** (0 warnings).
- Official example package shipped in `packages/aether-kit/` (`permissions: ["ui"]`).
