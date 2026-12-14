# Orkalio with an AI agent

Start the server from the workspace where projects should be created. The host launches `orkalio mcp` over stdio. Use the executable's absolute path if it is not on PATH. A client that accepts an `mcpServers` object can use the following configuration.

```json
{
  "mcpServers": {
    "orkalio": { "command": "orkalio", "args": ["mcp"] }
  }
}
```

The server accepts one JSON-RPC request per line. This compiler reports protocol version `2024-11-05`. After initialization use [tools/list and tools/call](https://modelcontextprotocol.io/specification/2024-11-05/server/tools) to read schemas and invoke one tool at a time. The previous commands `aether mcp` and `toco mcp` retain their own tool prefixes and file formats.

## Build an API from an empty workspace

Read the proposed changes before using the matching write tool. Each row gives a tool name and its arguments. Use a different folder if `shop` already exists.

| Tool | Arguments |
|---|---|
| `orkalio_examples` | `{"es":true}` |
| `orkalio_plan` | `{"template":"api","name":"shop"}` |
| `orkalio_new` | `{"template":"api","name":"shop"}` |
| `orkalio_plan` | `{"dir":"shop","kind":"crud","name":"Product"}` |
| `orkalio_generate` | `{"dir":"shop","kind":"crud","name":"Product"}` |
| `orkalio_context` | `{"file":"shop/app.oki"}` |
| `orkalio_verify` | `{"dir":"shop","minify":true}` |
| `orkalio_openapi` | `{"file":"shop/app.oki"}` |

Expect four passing tests. The build goes to `shop/dist/server`. You can inspect `/api/products` and `/api/products/{id}` in the contract. These example routes are public. Plan access controls before exposing a writable service.

## Work on an existing app

1. Call `orkalio_spec` once. Use `orkalio_context` for an overview and `orkalio_symbol` for the relevant implementation. For UI properties try `orkalio_ui` with `{"component":"Button"}`.
2. Read the JSON text in `content[0].text`. Check `isError` and the report's `ok` field. Inspect `diagnostics[].suggested_fixes` before calling `orkalio_fix`. It edits files in place.
3. Run `orkalio_verify` on trusted code. It executes inline tests, then compiles only if checks and tests pass. For a package it skips the build unless you select a target. Pass `dir` for project defaults. Explicit `target` overrides the manifest.
4. Pass `"es":true` on both `orkalio_plan` and `orkalio_new` to generate a starter guide in Spanish. Confirm `language` is `es` in the plan. Tools for creating and generating take workspace-relative paths. `orkalio_plan` previews changes without writing. Use your editor for arbitrary source changes. The deployment tool creates local files only.
5. To compare installed direct dependencies against the lockfile, call `orkalio_pkg_audit` with `{"dir":"shop","locked":true}`. Check both `isError` and `ok`. Resolve reported differences before updating the lockfile.

For stricter diagnostics, pass `"strict": true` to `orkalio_check`, `orkalio_test`, `orkalio_build` or `orkalio_verify`. The option applies to a single call. Check `error_count` after `orkalio_check`. A type error stops `orkalio_verify` before tests and output generation.

## Tool reference

<!-- tools -->
| MCP tool | Purpose |
|---|---|
| `orkalio_spec` | Read the Orkalio language rules and the CLI and MCP workflow for agents. Pass section ('core', 'fullstack', 'service', 'ui', or 'full') or core: true for a smaller slice. |
| `orkalio_check` | Check types, effects and server/client boundaries. Return diagnostics and suggested_fixes. |
| `orkalio_fix` | Automatically apply all deterministic compiler suggested_fixes in place across the project. |
| `orkalio_outline` | Return a compact multi-file semantic outline (models, enums, services, views, routes, functions, line ranges). |
| `orkalio_test` | Run inline tests with an isolated SQLite in-memory database. |
| `orkalio_build` | Compile the project using its manifest target by default. Choose either dir or file. |
| `orkalio_verify` | Check and run tests before building. Libraries skip build unless target is explicit. |
| `orkalio_examples` | List the starter catalog or read a complete example with template. Does not create files. |
| `orkalio_ui` | List built-in UI components or inspect the accepted properties of a component. |
| `orkalio_new` | Create a starter in an empty project folder. Set dry_run=true to preview. |
| `orkalio_generate` | Add one checked module and its import. CRUD creates public REST example routes. Set dry_run=true to preview. |
| `orkalio_plan` | Preview without writing. Provide a project name and optional template, or kind and a module name for an existing project. |
| `orkalio_symbol` | Inspect a single symbol (Model, Enum, Service, Service.method, View, or fn) and return its exact file, line range, signature, and source snippet. |
| `orkalio_fmt` | Format the source file (2-space indentation, comment-preserving, idempotent). |
| `orkalio_schema` | Export JSON Schema for one Orkalio model or enum, including reachable types and supported where constraints. |
| `orkalio_openapi` | Generate an OpenAPI 3.1.0 JSON specification from the project's models, enums, HTTP routes, and RPC endpoints. |
| `orkalio_context` | Single-call ultra-compact project snapshot (files, packages, health/errors, models + FKs, services + REST/cache/rate_limit/cron, views + routes, tests) designed for instant AI-agent onboarding. |
| `orkalio_pkg_preview` | Preview the files, declared permissions and SHA-256 content digest of a package. Does not create an archive or publish anything. |
| `orkalio_pkg_audit` | Check dependency permissions, compilation, extern bindings and SHA-256 integrity. Set locked=true to compare installed direct dependencies with orkalio.lock. |
| `orkalio_migrate` | Generate full SQLite or PostgreSQL DDL, or pass from to plan an additive migration. A blocked plan reports blockers and returns no SQL. Never executes SQL. |
| `orkalio_bench` | Benchmark Orkalio compiler pipeline latency (analyze + Server/Web/Mobile/Edge emit in microseconds, KLOC/s) and output bundle/AI-context sizes. |
| `orkalio_deploy` | Generate a complete zero-dependency production deployment bundle (Dockerfile, docker-compose.yml, fly.toml, render.yaml, wrangler.toml, SQLite+PostgreSQL migrations, and minified builds). Set native=true for a ~10 MB single-binary Alpine C11 container. |
| `orkalio_sdk` | Generate a zero-dependency typed TypeScript or Python client SDK directly from the project's models, enums, and services. |
<!-- /tools -->

## Checking generated projects

Use `orkalio_verify` with `{"dir":"notes","minify":true}` in a trusted workspace. Check the returned test count and artifact targets. Use `orkalio_test` to inspect individual cases and their optional `logs` arrays. A printed value stays inside that test's result. A failed case stops verification before the build. Run a separate type check for the generated Expo project before testing on a device.
