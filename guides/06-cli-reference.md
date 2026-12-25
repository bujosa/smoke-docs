# 06 · Smoke commands

Start with `smoke` for a short introduction or `smoke help` to list commands by task. Use `smoke help build` or `smoke build --help` for one example. Add `--es` to help for Spanish or `--json` for machine-readable output.

To find UI properties, run `smoke help ui` or `smoke help ui Button`. See the [component catalog](04-ui-components.md).

## 1. Command reference

This guide tracks the development compiler. Run `smoke --version` and `smoke help` to check the commands on your machine. Older versions may need an explicit file such as `smoke dev app.smoke`.

In a project folder, omit `[file.smoke]` to use the entry from `smoke.json`. Apps default to `app.smoke` and packages default to `src/lib.smoke`. Without a manifest, Smoke looks for `app.smoke` in the current folder. An explicit file wins. Brackets mark optional arguments and angle brackets mark values you supply.

<!-- commands -->
| Command | Options | Purpose |
|---|---|---|
| `smoke new [template] <name>` | `--template name` `--list` `--dry-run` `--es` `--json` | Create an app or package |
| `smoke run [file.smoke]` | `--port 3000` `--target bin\|c\|native` | Run a console program or start the app server |
| `smoke dev [file.smoke]` | `--port 3000` | Start a local server with live reload |
| `smoke check [file.smoke]` | `--json` | Find errors without running the app |
| `smoke test [file.smoke]` | `--filter pattern` `--watch` `--target appkit` `--json` | Run the tests in your code |
| `smoke repl` | — | Start an interactive Smoke REPL |
| `smoke build [file.smoke]` | `--target all\|auto\|web\|server\|mobile\|edge\|console\|native\|c\|zig\|wasm\|bin\|desktop\|appkit\|html\|postgres\|mysql\|mariadb\|mongo` `--out dist` `--minify` `--json` | Compile your app into dist/ |
| `smoke video [file.smoke]` | `--out dist/video.mp4` `--audio track.mp3` `--json` | Render one Canvas or Landscape to MP4 |
| `smoke verify [file.smoke]` | `--target all\|auto\|web\|server\|mobile\|edge\|console\|native\|c\|zig\|wasm\|bin\|desktop\|appkit\|html\|postgres\|mysql\|mariadb\|mongo` `--out dist` `--minify` `--json` | Check, test and build a project |
| `smoke doctor` | `--es` `--json` | Check local runtimes |
| `smoke generate <model\|service\|view\|crud> <Name>` | `--dry-run` `--json` | Add a model, service, view or CRUD module |
| `smoke fmt [file.smoke]` | `--write` `-w` `--check` | Preview formatting or write it with -w |
| `smoke eject [file.smoke]` | `--write` | Print the source behind an app block, or keep it with --write |
| `smoke fix [file.smoke]` | `--json` | Apply compiler fixes in place |
| `smoke outline [file.smoke]` | `--json` | List what the project defines |
| `smoke bench [file.smoke]` | `--iterations 10` `--json` | Measure compile time and output sizes |
| `smoke openapi [file.smoke]` | `--out file` | Export the HTTP API as OpenAPI |
| `smoke schema [file.smoke]` | `--model name` `--out file` | Export a model or enum as JSON Schema |
| `smoke migrate [file.smoke]` | `--from old.smoke` `--dialect sqlite\|postgres\|mysql\|mariadb\|mongo` `--out path` `--json` | Generate SQL/MongoDB schemas or compare two versions |
| `smoke sdk [file.smoke]` | `--lang ts\|python` `--out path` | Generate a typed client |
| `smoke deploy [file.smoke]` | `--out deploy` `--name app` `--native` `--json` | Generate deployment files locally |
| `smoke add <package>` | `--path dir` `--git url` `--registry dir\|url` `--version x.y.z` `--rev ref` `--tag tag` `--branch branch` `--permissions a,b` `--dir project` | Add a dependency from a folder, Git or registry (local/HTTP) |
| `smoke install [dir]` | — | Restore project dependencies |
| `smoke pkg search [query]` | `--registry dir\|url` `--json` | Search packages in a local or HTTP registry |
| `smoke pkg info <package>` | `--registry dir\|url` `--json` | Show permissions, versions, and integrity for a package |
| `smoke pkg audit [dir]` | `--locked` `--json` | Check dependency permissions and integrity |
| `smoke pkg publish [dir]` | `--registry dir` | Save a version to a local registry |
| `smoke pkg pack [dir]` | `--out file.tar.gz` `--dry-run` `--json` | Create a package archive |
| `smoke spec` | `--core` `--fullstack` `--service` `--ui` | Read the language reference |
| `smoke context [file.smoke]` | `--json` | Summarize the project for an agent |
| `smoke lsp` | — | Start the editor server over stdio |
| `smoke mcp` | — | Start the MCP server over stdio |
<!-- /commands -->

Use `--path`, `--git` or `--registry` with `add`. For a local registry, include an exact `--version` such as `0.1.0`. Choose one of `--rev`, `--tag` or `--branch` for a Git reference. For schemas, `--model` is required. For [project templates](01-getting-started.md#choose-a-different-starting-point), see `smoke new --list`. Use `smoke new web demo --dry-run --json` to inspect files before writing.

`smoke build` uses the optional `target` in `smoke.json`. With no target, or with an explicit file, it builds web, server and mobile for apps. The experimental native target compiles a small pure console subset with rustc and a local linker. Standalone console programs generate `dist/console/main.mjs`. For a single local UI page on macOS, use `--target desktop` followed by `bash dist/desktop/build.sh`. `--target` takes priority. Use `smoke build --target edge` for an Edge worker.

For scripts, check the exit status. Zero means success. Treat any nonzero exit as a failure. Use `smoke check --json` and `smoke test --json` for structured results. Plain `smoke test` now prints test names, failure messages and counts. Unknown options stop the command before it writes files.

## 2. Troubleshooting

| Symptom | Next step |
|---|---|
| The command cannot find the entry file | Run it in the directory containing `smoke.json`. Check `entry` or pass the source file explicitly. |
| Tests cannot load SQLite | Run `smoke doctor` and check your Bun or Node.js version. |
| Another app uses port 3000 | Run `smoke dev --port 4000` and update the port in your requests. |
| A project builds for extra platforms | Run `smoke build` in the project directory without an explicit file or pass `--target web`. |
| The compiler reports `E0201` | Inspect `uses` and the suggested fixes. [Walk through the example](03-effects-and-boundaries.md#investigate-a-missing-effect). |
| The agent cannot find a tool | Start `smoke mcp` and check `tools/list` for the `smoke_` prefix. |

To measure build time, run `smoke bench` inside your project. Record the compiler version, source file, target, hardware and iteration count before comparing measurements.

## 3. Diagnostic Error Code Families

| Range | Domain | Examples |
|---|---|---|
| `E0001`–`E0039` | Lexer, parser & LLM anti-habit recovery | `const`/`===`/`await`/`::`/`null` auto-fixable, `E0021` `extern` syntax |
| `E0040`–`E0049` | Module graph & FFI files | `E0040` import cycle, `E0041` missing file, `E0042` unknown export, `E0043` missing `.mjs`, `E0045` alias shadow |
| `E0100`–`E0119` | Declarations, gradual types & DB schema | `E0100` duplicate decl/route, `E0102` arity/job params, `E0110`–`E0115` type/field/immutability, `E0116` missing `id: String` |
| `E0120` | Exhaustiveness | Non-exhaustive `match` on enum / `Option` / `Result` / `Bool` |
| `E0130`–`E0142` | UI, Routes, Cron, Policies & FKs | `E0130`–`E0137` UI tags/props/layout tokens, `E0138` reserved `/_smoke/` route, `E0139` invalid `@cron`/`@every`/`@retries`, `E0140`–`E0141` `@ref` FK validation, `E0142` invalid `@cache`/`@rate_limit` |
| `E0143`–`E0144` | Workers | Use a non-empty topic and zero parameters or one `String` (`E0143`). Keep a single worker per topic (`E0144`). |
| `E0145` | Number formatting | Use 0 to 100 digits for `toFixed` or a base from 2 to 36 for `toString`. Validate computed values at runtime. |
| `E0150`–`E0151` | `impl` blocks | `E0150` unknown model/enum target in `impl`, `E0151` duplicate method or collision with built-in `.with()` / enum variant |
| `E0201` | Effect system | Undeclared effect (always ships with deterministic autofix) |
| `E0301`–`E0308` | Realm & async boundaries | `E0301` server effect in client, `E0302` client effect in server, `E0304`–`E0306` async in pure/render/transaction, `E0308` extern realm mismatch |
| `E0401`–`E0406` | Control flow & propagation | `E0401`–`E0404` `?` / `.ok_or()` rules, `E0406` `break`/`continue` outside loop |
