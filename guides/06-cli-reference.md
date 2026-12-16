# 06 · Onza commands

Start with `onza` for a short introduction or `onza help` to list commands by task. Use `onza help build` or `onza build --help` for one example. Add `--es` to help for Spanish or `--json` for machine-readable output.

To find UI properties, run `onza help ui` or `onza help ui Button`. See the [component catalog](04-ui-components.md).

## 1. Command reference

This guide tracks the development compiler. Run `onza --version` and `onza help` to check the commands on your machine. Older versions may need an explicit file such as `onza dev app.oz`.

In a project folder, omit `[file.oz]` to use the entry from `onza.json`. Apps default to `app.oz` and packages default to `src/lib.oz`. Without a manifest, Onza looks for `app.oz` in the current folder. An explicit file wins. Brackets mark optional arguments and angle brackets mark values you supply.

<!-- commands -->
| Command | Options | Purpose |
|---|---|---|
| `onza new [template] <name>` | `--template name` `--list` `--dry-run` `--es` `--json` | Create an app or package |
| `onza run [file.oz]` | `--port 3000` | Run a console program or start the app server |
| `onza dev [file.oz]` | `--port 3000` | Start a local server with live reload |
| `onza check [file.oz]` | `--json` | Find errors without running the app |
| `onza test [file.oz]` | `--filter pattern` `--watch` `--json` | Run the tests in your code |
| `onza repl` | — | Start an interactive Onza REPL |
| `onza build [file.oz]` | `--target all\|auto\|web\|server\|mobile\|edge\|console\|native\|c\|zig\|wasm\|bin\|desktop\|html\|postgres\|mysql\|mariadb\|mongo` `--out dist` `--minify` `--json` | Compile your app into dist/ |
| `onza video [file.oz]` | `--out dist/video.mp4` `--audio track.mp3` `--json` | Render one Canvas or Landscape to MP4 |
| `onza verify [file.oz]` | `--target all\|auto\|web\|server\|mobile\|edge\|console\|native\|c\|zig\|wasm\|bin\|desktop\|html\|postgres\|mysql\|mariadb\|mongo` `--out dist` `--minify` `--json` | Check, test and build a project |
| `onza doctor` | `--es` `--json` | Check local runtimes |
| `onza generate <model\|service\|view\|crud> <Name>` | `--dry-run` `--json` | Add a model, service, view or CRUD module |
| `onza fmt [file.oz]` | `--write` `-w` `--check` | Preview formatting or write it with -w |
| `onza fix [file.oz]` | `--json` | Apply compiler fixes in place |
| `onza outline [file.oz]` | `--json` | List what the project defines |
| `onza bench [file.oz]` | `--iterations 10` `--json` | Measure compile time and output sizes |
| `onza openapi [file.oz]` | `--out file` | Export the HTTP API as OpenAPI |
| `onza schema [file.oz]` | `--model name` `--out file` | Export a model or enum as JSON Schema |
| `onza migrate [file.oz]` | `--from old.oz` `--dialect sqlite\|postgres\|mysql\|mariadb\|mongo` `--out path` `--json` | Generate SQL/MongoDB schemas or compare two versions |
| `onza sdk [file.oz]` | `--lang ts\|python` `--out path` | Generate a typed client |
| `onza deploy [file.oz]` | `--out deploy` `--name app` `--native` `--json` | Generate deployment files locally |
| `onza add <package>` | `--path dir` `--git url` `--registry dir\|url` `--version x.y.z` `--rev ref` `--tag tag` `--branch branch` `--permissions a,b` `--dir project` | Add a dependency from a folder, Git or registry (local/HTTP) |
| `onza install [dir]` | — | Restore project dependencies |
| `onza pkg search [query]` | `--registry dir\|url` `--json` | Search packages in a local or HTTP registry |
| `onza pkg info <package>` | `--registry dir\|url` `--json` | Show permissions, versions, and integrity for a package |
| `onza pkg audit [dir]` | `--locked` `--json` | Check dependency permissions and integrity |
| `onza pkg publish [dir]` | `--registry dir` | Save a version to a local registry |
| `onza pkg pack [dir]` | `--out file.tar.gz` `--dry-run` `--json` | Create a package archive |
| `onza spec` | `--core` `--fullstack` `--service` `--ui` | Read the language reference |
| `onza context [file.oz]` | `--json` | Summarize the project for an agent |
| `onza lsp` | — | Start the editor server over stdio |
| `onza mcp` | — | Start the MCP server over stdio |
<!-- /commands -->

Use `--path`, `--git` or `--registry` with `add`. For a local registry, include an exact `--version` such as `0.1.0`. Choose one of `--rev`, `--tag` or `--branch` for a Git reference. For schemas, `--model` is required. For [project templates](01-getting-started.md#choose-a-different-starting-point), see `onza new --list`. Use `onza new web demo --dry-run --json` to inspect files before writing.

`onza build` uses the optional `target` in `onza.json`. With no target, or with an explicit file, it builds web, server and mobile for apps. The experimental native target compiles a small pure console subset with rustc and a local linker. Standalone console programs generate `dist/console/main.mjs`. For a single local UI page on macOS, use `--target desktop` followed by `bash dist/desktop/build.sh`. `--target` takes priority. Use `onza build --target edge` for an Edge worker.

For scripts, check the exit status. Zero means success. Treat any nonzero exit as a failure. Use `onza check --json` and `onza test --json` for structured results. Plain `onza test` now prints test names, failure messages and counts. Unknown options stop the command before it writes files.

## 2. Troubleshooting

| Symptom | Next step |
|---|---|
| The command cannot find the entry file | Run it in the directory containing `onza.json`. Check `entry` or pass the source file explicitly. |
| Tests cannot load SQLite | Run `onza doctor` and check your Bun or Node.js version. |
| Another app uses port 3000 | Run `onza dev --port 4000` and update the port in your requests. |
| A project builds for extra platforms | Run `onza build` in the project directory without an explicit file or pass `--target web`. |
| The compiler reports `E0201` | Inspect `uses` and the suggested fixes. [Walk through the example](03-effects-and-boundaries.md#investigate-a-missing-effect). |
| The agent cannot find a tool | Start `onza mcp` and check `tools/list` for the `onza_` prefix. |

To measure build time, run `onza bench` inside your project. Record the compiler version, source file, target, hardware and iteration count before comparing measurements.

## 3. Diagnostic Error Code Families

| Range | Domain | Examples |
|---|---|---|
| `E0001`–`E0039` | Lexer, parser & LLM anti-habit recovery | `const`/`===`/`await`/`::`/`null` auto-fixable, `E0021` `extern` syntax |
| `E0040`–`E0049` | Module graph & FFI files | `E0040` import cycle, `E0041` missing file, `E0042` unknown export, `E0043` missing `.mjs`, `E0045` alias shadow |
| `E0100`–`E0119` | Declarations, gradual types & DB schema | `E0100` duplicate decl/route, `E0102` arity/job params, `E0110`–`E0115` type/field/immutability, `E0116` missing `id: String` |
| `E0120` | Exhaustiveness | Non-exhaustive `match` on enum / `Option` / `Result` / `Bool` |
| `E0130`–`E0142` | UI, Routes, Cron, Policies & FKs | `E0130`–`E0137` UI tags/props/layout tokens, `E0138` reserved `/_aether/` route, `E0139` invalid `@cron`/`@every`/`@retries`, `E0140`–`E0141` `@ref` FK validation, `E0142` invalid `@cache`/`@rate_limit` |
| `E0143`–`E0144` | Workers | Use a non-empty topic and zero parameters or one `String` (`E0143`). Keep a single worker per topic (`E0144`). |
| `E0145` | Number formatting | Use 0 to 100 digits for `toFixed` or a base from 2 to 36 for `toString`. Validate computed values at runtime. |
| `E0150`–`E0151` | `impl` blocks | `E0150` unknown model/enum target in `impl`, `E0151` duplicate method or collision with built-in `.with()` / enum variant |
| `E0201` | Effect system | Undeclared effect (always ships with deterministic autofix) |
| `E0301`–`E0308` | Realm & async boundaries | `E0301` server effect in client, `E0302` client effect in server, `E0304`–`E0306` async in pure/render/transaction, `E0308` extern realm mismatch |
| `E0401`–`E0406` | Control flow & propagation | `E0401`–`E0404` `?` / `.ok_or()` rules, `E0406` `break`/`continue` outside loop |
