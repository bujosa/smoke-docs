# 06 · Orkalio commands

Start with `orkalio` for a short introduction or `orkalio help` to list commands by task. Use `orkalio help build` or `orkalio build --help` for one example. Add `--es` to help for Spanish or `--json` for machine-readable output.

To find UI properties, run `orkalio help ui` or `orkalio help ui Button`. See the [component catalog](04-ui-components.md).

## 1. Command reference

This guide tracks the development compiler. Run `orkalio --version` and `orkalio help` to check the commands on your machine. Older versions may need an explicit file such as `orkalio dev app.oki`.

In a project folder, omit `[file.oki]` to use the entry from `orkalio.json`. Apps default to `app.oki` and packages default to `src/lib.oki`. Without a manifest, Orkalio looks for `app.oki` in the current folder. An explicit file wins. Brackets mark optional arguments and angle brackets mark values you supply.

<!-- commands -->
| Command | Options | Purpose |
|---|---|---|
| `orkalio new [template] <name>` | `--template name` `--list` `--dry-run` `--es` `--json` | Create an app or package |
| `orkalio run [file.oki]` | `--port 3000` | Run a console program or start the app server |
| `orkalio dev [file.oki]` | `--port 3000` | Start a local server with live reload |
| `orkalio check [file.oki]` | `--json` | Find errors without running the app |
| `orkalio test [file.oki]` | `--json` | Run the tests in your code |
| `orkalio build [file.oki]` | `--target all\|auto\|web\|server\|mobile\|edge\|console\|native\|c\|zig\|wasm\|bin\|desktop\|html\|postgres\|mysql\|mariadb\|mongo` `--out dist` `--minify` `--json` | Compile your app into dist/ |
| `orkalio video [file.oki]` | `--out dist/video.mp4` `--audio track.mp3` `--json` | Render one Canvas or Landscape to MP4 |
| `orkalio verify [file.oki]` | `--target all\|auto\|web\|server\|mobile\|edge\|console\|native\|c\|zig\|wasm\|bin\|desktop\|html\|postgres\|mysql\|mariadb\|mongo` `--out dist` `--minify` `--json` | Check, test and build a project |
| `orkalio doctor` | `--es` `--json` | Check local runtimes |
| `orkalio generate <model\|service\|view\|crud> <Name>` | `--dry-run` `--json` | Add a model, service, view or CRUD module |
| `orkalio fmt [file.oki]` | `--write` `-w` `--check` | Preview formatting or write it with -w |
| `orkalio fix [file.oki]` | `--json` | Apply compiler fixes in place |
| `orkalio outline [file.oki]` | `--json` | List what the project defines |
| `orkalio bench [file.oki]` | `--iterations 10` `--json` | Measure compile time and output sizes |
| `orkalio openapi [file.oki]` | `--out file` | Export the HTTP API as OpenAPI |
| `orkalio schema [file.oki]` | `--model name` `--out file` | Export a model or enum as JSON Schema |
| `orkalio migrate [file.oki]` | `--from old.oki` `--dialect sqlite\|postgres\|mysql\|mariadb\|mongo` `--out path` `--json` | Generate SQL/MongoDB schemas or compare two versions |
| `orkalio sdk [file.oki]` | `--lang ts\|python` `--out path` | Generate a typed client |
| `orkalio deploy [file.oki]` | `--out deploy` `--name app` `--native` `--json` | Generate deployment files locally |
| `orkalio add <package>` | `--path dir` `--git url` `--registry dir` `--version x.y.z` `--rev ref` `--tag tag` `--branch branch` `--permissions a,b` `--dir project` | Add a dependency from a folder, Git or a local registry |
| `orkalio install [dir]` | — | Restore project dependencies |
| `orkalio pkg audit [dir]` | `--locked` `--json` | Check dependency permissions and integrity |
| `orkalio pkg publish [dir]` | `--registry dir` | Save a version to a local registry |
| `orkalio pkg pack [dir]` | `--out file.tar.gz` `--dry-run` `--json` | Create a package archive |
| `orkalio spec` | `--core` `--fullstack` `--service` `--ui` | Read the language reference |
| `orkalio context [file.oki]` | `--json` | Summarize the project for an agent |
| `orkalio lsp` | — | Start the editor server over stdio |
| `orkalio mcp` | — | Start the MCP server over stdio |
<!-- /commands -->

Use `--path`, `--git` or `--registry` with `add`. For a local registry, include an exact `--version` such as `0.1.0`. Choose one of `--rev`, `--tag` or `--branch` for a Git reference. For schemas, `--model` is required. For [project templates](01-getting-started.md#choose-a-different-starting-point), see `orkalio new --list`. Use `orkalio new web demo --dry-run --json` to inspect files before writing.

`orkalio build` uses the optional `target` in `orkalio.json`. With no target, or with an explicit file, it builds web, server and mobile for apps. The experimental native target compiles a small pure console subset with rustc and a local linker. Standalone console programs generate `dist/console/main.mjs`. For a single local UI page on macOS, use `--target desktop` followed by `bash dist/desktop/build.sh`. `--target` takes priority. Use `orkalio build --target edge` for an Edge worker.

For scripts, check the exit status. Zero means success. Treat any nonzero exit as a failure. Use `orkalio check --json` and `orkalio test --json` for structured results. Plain `orkalio test` now prints test names, failure messages and counts. Unknown options stop the command before it writes files.

## 2. Troubleshooting

| Symptom | Next step |
|---|---|
| The command cannot find the entry file | Run it in the directory containing `orkalio.json`. Check `entry` or pass the source file explicitly. |
| Tests cannot load SQLite | Run `orkalio doctor` and check your Bun or Node.js version. |
| Another app uses port 3000 | Run `orkalio dev --port 4000` and update the port in your requests. |
| A project builds for extra platforms | Run `orkalio build` in the project directory without an explicit file or pass `--target web`. |
| The compiler reports `E0201` | Inspect `uses` and the suggested fixes. [Walk through the example](03-effects-and-boundaries.md#investigate-a-missing-effect). |
| The agent cannot find a tool | Start `orkalio mcp` and check `tools/list` for the `orkalio_` prefix. |

To measure build time, run `orkalio bench` inside your project. Record the compiler version, source file, target, hardware and iteration count before comparing measurements.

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
| `E0201` | Effect system | Undeclared effect (always ships with deterministic autofix) |
| `E0301`–`E0308` | Realm & async boundaries | `E0301` server effect in client, `E0302` client effect in server, `E0304`–`E0306` async in pure/render/transaction, `E0308` extern realm mismatch |
| `E0401`–`E0406` | Control flow & propagation | `E0401`–`E0404` `?` / `.ok_or()` rules, `E0406` `break`/`continue` outside loop |
