# Packages, Capability Sandboxing & Registries

Smoke's package manager is designed from the ground up for **supply-chain safety** and **zero-bloat velocity**:

- **Zero postinstall scripts**: `smoke add` and `smoke install` never execute arbitrary code during installation.
- **Compile-time capability sandboxing (`E0309`)**: Every package declares `permissions` in `smoke.json` (use `[]` for a 100% pure library). If a pure package ever tries to touch `net`, `fs`, `env`, or `db`, compilation fails immediately.
- **Deterministic SHA-256 digests**: `smoke.lock` and registry snapshots verify pure-Rust FIPS 180-4 SHA-256 digests before code is trusted.
- **Local & HTTP/HTTPS registries**: Search, inspect, publish, and install packages from local folders, Git repositories, or HTTP/HTTPS registries (`smoke pkg search`, `smoke pkg info`, `smoke add --registry https://...`).

---

## 1. Official Capability-Audited Packages

The main `smoke` repository ships 6 curated, tested official packages under `packages/`:

| Package | Permissions | What it provides |
| --- | --- | --- |
| `smoke-validate` | `[]` (pure) | Email/URL validation, slugify, password strength, filename sanitization, `ValidationReport` |
| `smoke-money` | `[]` (pure) | Integer-cents currency math (`Money`), tax/discount bps, `DisplayMoney` trait |
| `smoke-datetime` | `[]` (pure) | `Duration`, human duration formatting, relative `time_ago`, leap-year/calendar helpers |
| `smoke-http` | `[]` (pure) | RFC 7807 `ProblemDetails`, `PageMeta`, pagination offset & limit clamping |
| `smoke-auth` | `[]` (pure) | RBAC `Role` hierarchy (`Viewer` → `Owner`), `Principal`, tenant isolation guards |
| `smoke-ui` | `["ui"]` | Reusable SaaS views (`KpiTile`, `EmptyNotice`, `PermissionBadge`, `PricingTier`) |

---

## 2. Discovering & Installing Packages

```sh
# Search a local or remote HTTP/HTTPS registry
smoke pkg search money --registry packages
smoke pkg search --registry https://packages.example.com

# Inspect permissions, versions, and SHA-256 digest before installing
smoke pkg info smoke-money --registry packages

# Install from a local path
smoke add smoke-money --path ../packages/smoke-money

# Install from a versioned local or HTTP/HTTPS registry (SHA-256 verified before unpack)
smoke add smoke-money --registry https://packages.example.com --version 1.0.0

# Narrow a dependency's capabilities from the consumer side
smoke add analytics-kit --git https://github.com/org/analytics.git --tag v1.0.0 --permissions net

# Audit every dependency against smoke.lock in CI
smoke pkg audit --locked --json
```

---

## 3. Authoring & Publishing Your Own Package

Create a library starter:

```sh
smoke new package slug-tools
cd slug-tools
```

Declare minimal capabilities in `smoke.json`:

```json
{
  "name": "slug-tools",
  "version": "1.0.0",
  "description": "Pure URL slug helpers for Smoke",
  "kind": "package",
  "entry": "src/lib.smoke",
  "license": "MIT",
  "permissions": []
}
```

Write pure, tested library code in `src/lib.smoke`:

```smoke
fn slugify(raw: String) -> String {
  raw.trim().to_lower().replace(" ", "-").replace("_", "-")
}

fn article_path(section: String, title: String) -> String {
  "/{slugify(section)}/{slugify(title)}"
}

test "slug-tools pure helpers" {
  assert(slugify("Hello Smoke_World") == "hello-smoke-world")
  assert(article_path("Guides", "Traits and Packages") == "/guides/traits-and-packages")
}
```

Verify, pack, and publish to a registry (which automatically generates `index.json`, `integrity.sha256`, and `package.tar.gz`):

```sh
smoke check
smoke test
smoke pkg pack --dry-run
smoke pkg publish . --registry ../registry
```

---

## 4. Host a registry for your team

A registry is a folder, and `smoke pkg publish` fills it. Any server of static files can host it, without a database or a program of its own. **Smokehouse** is its page: search, what each package can do in words, and the command to install it.

From a copy of the `smoke` repository:

```sh
# Put packages in a folder
smoke pkg publish packages/smoke-money --registry ./registry

# Put the page next to them
smoke build apps/smokehouse/app.smoke --target web --out house
cp -R house/web/. registry/

# Serve the folder
python3 -m http.server 8080 -d registry
```

Publish more packages without building the page again.

### What a project keeps

`smoke add` writes the address and the exact version, never a path of your computer.

```json
"dependencies": {
  "smoke-money": { "registry": "https://packages.example.com", "version": "1.0.0" }
}
```

On another computer, or in continuous integration, run `smoke install`. It downloads each version with its dependencies and checks the digests.

| Situation | Result |
| --- | --- |
| The version is on this computer and did not change | Nothing is downloaded |
| The registry serves other content for a version in `smoke.lock` | An error, and `smoke.lock` stays as it was |
| Somebody edited the local copy | It is downloaded and checked again |
| Two registries have a package with the same name | Each one keeps its own |
| The address has a user and a password | It is refused, because `smoke.json` would keep them. Use `~/.netrc` |

A project from an earlier version may hold a path of the computer where it was made. Run `smoke add` again for that package to change it.
