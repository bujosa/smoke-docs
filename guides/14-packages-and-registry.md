# Packages, Capability Sandboxing & Registries

Onza's package manager is designed from the ground up for **supply-chain safety** and **zero-bloat velocity**:

- **Zero postinstall scripts**: `onza add` and `onza install` never execute arbitrary code during installation.
- **Compile-time capability sandboxing (`E0309`)**: Every package declares `permissions` in `onza.json` (use `[]` for a 100% pure library). If a pure package ever tries to touch `net`, `fs`, `env`, or `db`, compilation fails immediately.
- **Deterministic SHA-256 digests**: `onza.lock` and registry snapshots verify pure-Rust FIPS 180-4 SHA-256 digests before code is trusted.
- **Local & HTTP/HTTPS registries**: Search, inspect, publish, and install packages from local folders, Git repositories, or HTTP/HTTPS registries (`onza pkg search`, `onza pkg info`, `onza add --registry https://...`).

---

## 1. Official Capability-Audited Packages

The main `onza` repository ships 6 curated, tested official packages under `packages/`:

| Package | Permissions | What it provides |
| --- | --- | --- |
| `onza-validate` | `[]` (pure) | Email/URL validation, slugify, password strength, filename sanitization, `ValidationReport` |
| `onza-money` | `[]` (pure) | Integer-cents currency math (`Money`), tax/discount bps, `DisplayMoney` trait |
| `onza-datetime` | `[]` (pure) | `Duration`, human duration formatting, relative `time_ago`, leap-year/calendar helpers |
| `onza-http` | `[]` (pure) | RFC 7807 `ProblemDetails`, `PageMeta`, pagination offset & limit clamping |
| `onza-auth` | `[]` (pure) | RBAC `Role` hierarchy (`Viewer` → `Owner`), `Principal`, tenant isolation guards |
| `onza-ui` | `["ui"]` | Reusable SaaS views (`KpiTile`, `EmptyNotice`, `PermissionBadge`, `PricingTier`) |

---

## 2. Discovering & Installing Packages

```sh
# Search a local or remote HTTP/HTTPS registry
onza pkg search money --registry packages
onza pkg search --registry https://registry.onza.dev

# Inspect permissions, versions, and SHA-256 digest before installing
onza pkg info onza-money --registry packages

# Install from a local path
onza add onza-money --path ../packages/onza-money

# Install from a versioned local or HTTP/HTTPS registry (SHA-256 verified before unpack)
onza add onza-money --registry https://registry.onza.dev --version 1.0.0

# Narrow a dependency's capabilities from the consumer side
onza add analytics-kit --git https://github.com/org/analytics.git --tag v1.0.0 --permissions net

# Audit every dependency against onza.lock in CI
onza pkg audit --locked --json
```

---

## 3. Authoring & Publishing Your Own Package

Create a library starter:

```sh
onza new package slug-tools
cd slug-tools
```

Declare minimal capabilities in `onza.json`:

```json
{
  "name": "slug-tools",
  "version": "1.0.0",
  "description": "Pure URL slug helpers for Onza",
  "kind": "package",
  "entry": "src/lib.oz",
  "license": "MIT",
  "permissions": []
}
```

Write pure, tested library code in `src/lib.oz`:

```oz
fn slugify(raw: String) -> String {
  raw.trim().to_lower().replace(" ", "-").replace("_", "-")
}

fn article_path(section: String, title: String) -> String {
  "/{slugify(section)}/{slugify(title)}"
}

test "slug-tools pure helpers" {
  assert(slugify("Hello Onza_World") == "hello-onza-world")
  assert(article_path("Guides", "Traits and Packages") == "/guides/traits-and-packages")
}
```

Verify, pack, and publish to a registry (which automatically generates `index.json`, `integrity.sha256`, and `package.tar.gz`):

```sh
onza check
onza test
onza pkg pack --dry-run
onza pkg publish . --registry ../registry
```

---

## 4. Self-Hosting an Onza Package Registry

The repository includes a complete full-stack **Onza Package Registry** written 100% in `.oz` at `apps/onza-registry/app.oz`. It compiles to a single native C11 binary with a searchable Web SPA + JSON API:

```sh
onza build apps/onza-registry/app.oz --target c --out dist
./dist/c/main
```

Because `onza pkg publish` also writes a static `index.json`, `integrity.sha256`, and `package.tar.gz` layout, you can also host a read-only package registry on GitHub Pages, S3, or Cloudflare R2 with zero backend compute.
