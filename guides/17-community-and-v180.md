# Community, Ecosystem & v1.8.0 Release Notes

Welcome to the **Onza** community! Whether you're building full-stack apps, authoring pure capability-audited packages, or connecting AI coding agents via MCP, here's everything you need to get involved.

---

## 1. Ecosystem Repositories

| Repository | Purpose |
| --- | --- |
| [`bujosa/onza`](https://github.com/bujosa/onza) | Zero-dependency Rust compiler, native C11/bin/WASM/JS runtimes, LSP, MCP, official `packages/onza-*`, and `apps/onza-registry` |
| [`bujosa/onza-docs`](https://github.com/bujosa/onza-docs) | Official documentation portal, interactive playground, verified Markdown guides, and `llms.txt` — written 100% in `.oz` |
| [`bujosa/onza-vscode`](https://github.com/bujosa/onza-vscode) | VS Code & Cursor extension (LSP diagnostics, references, rename, inlay hints, snippets, REPL, package audit) |
| [`bujosa/onza-flix`](https://github.com/bujosa/onza-flix) | Full-stack streaming showcase app compiling into a single `246 KB` C11 binary running in `3.2 MB` RSS |
| [`bujosa/onza-todo`](https://github.com/bujosa/onza-todo) | Full-stack SQLite + live SSE task application |

---

## 2. Installing Onza & Editor Setup

### macOS & Linux (1-line installer)
```sh
curl -fsSL https://raw.githubusercontent.com/bujosa/onza/main/install.sh | bash
onza doctor
```

### Homebrew Formula
The compiler repo includes `packaging/homebrew/onza.rb` for macOS and Linux ARM64/x64 installations.

### VS Code & Cursor
Install the `onza-lang` VSIX from `bujosa/onza-vscode` Releases (or Marketplace/Open VSX once published) to get:
- Real-time diagnostics, hover, go-to-definition, **Find All References**, **Safe Rename**, and **Inlay Type Hints**
- `Onza: Open Interactive REPL` (`onza repl`) and `Onza: Audit Package Dependencies` (`onza pkg audit`)
- Full syntax highlighting and snippets for `trait`, `impl`, `@worker`, `@cron`, `on_channel`, and `ai.extract`

---

## 3. What's New in Onza v1.8.0

1. **First-Class `trait`, Default Methods & Generic Trait Bounds**:
   - Declare `trait Printable { fn label(self) -> String  fn banner(self) -> String { ... } }`, implement with `impl Printable for User`, and write `<T: Printable + Billable>` generic functions statically monomorphized across JS, WASM, Rust, Zig, and C11.
   - New structured diagnostics: `E0152`, `E0153`, `E0154`, and `E0155`.
2. **Complete Native C11 Runtime Parity (`--target c`)**:
   - **Native RFC 6455 Bidirectional WebSockets**: `on_channel`, `realtime.publish`, `realtime.presence`, `/_onza/ws`, `/_onza/ws/stats`, and `/_onza/ws/publish` running inside the non-blocking `kqueue`/`epoll` reactor.
   - **Native 5-Field `@cron` Scheduler**: Zero-dependency POSIX cron matcher in the native background pthread.
   - **Native `ai.complete`, `ai.extract`, `ai.stream` & `ai.cosine`**: Direct OpenAI-compatible HTTP calls via zero-header `dlopen` `libcurl` + typed model decoding.
   - Native `floor`, `ceil`, `round`, `abs` builtins in C11.
3. **Ecosystem & Package Registry Launch**:
   - Remote HTTP/HTTPS registry support in `onza add <pkg> --registry https://... --version x.y.z` with pre-unpack SHA-256 verification.
   - New discovery commands: `onza pkg search [query]` and `onza pkg info <pkg>`, plus automatic `index.json` generation on `onza pkg publish`.
   - 6 official audited packages in `packages/`: `onza-validate`, `onza-money`, `onza-datetime`, `onza-http`, `onza-auth`, and `onza-ui`.
   - Self-hostable full-stack Onza Package Registry (`apps/onza-registry/app.oz`) built in `.oz`.
4. **Open-Source Community Ready**:
   - Added `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CHANGELOG.md`, `ROADMAP.md`, GitHub Issue/PR templates, Homebrew formula, 6 new runnable examples, and 5 new comprehensive guides.

```oz
trait Greeter {
  fn hello(self) -> String
}

model Contributor {
  handle: String
}

impl Greeter for Contributor {
  fn hello(self) -> String {
    "Welcome to Onza v1.8, @{self.handle}!"
  }
}

fn welcome<T: Greeter>(member: T) -> String {
  member.hello()
}

test "welcome contributor" {
  let c = Contributor(handle: "onza-dev")
  assert(welcome(c) == "Welcome to Onza v1.8, @onza-dev!")
}
```
