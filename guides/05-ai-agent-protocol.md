# 05 · AI-Agent Protocol & MCP (v0.9)

Aether is engineered from first principles so autonomous coding agents (Claude, Gemini, Codex, Cursor, Windsurf, custom agents) achieve **1-shot full-stack correctness** with minimal token overhead.

---

## 1. The `v0.9` Single-Call Context Engine (`aether context`)

Instead of spending 4–6 tool calls listing directories, reading multiple files, running a type-checker, and inspecting routes, an agent runs **one command**:

```bash
aether context apps/shop.ae
# or structured JSON:
aether context apps/shop.ae --json
```

In **~400 tokens (~1.8 KB)**, Aether returns:
- Multi-file module graph with line counts
- Live diagnostics health (`Status: OK` or exact errors + auto-fixable count)
- All `model` definitions with `@ref`, `@index`, and `@unique`
- All `enum` definitions
- All `service` methods with HTTP REST/Webhook paths, `@cache`, `@rate_limit`, `@every`/`@cron`, and `uses [...]`
- All `route` bindings and `view` states + `on_live` subscriptions
- Top-level function and inline test counts

---

## 2. Native Zero-Dependency MCP Server (`aether mcp`)

Configure your agent or IDE to launch `aether mcp` over stdio — **10 structured tools**, zero external runtime dependencies:

```json
{
  "mcpServers": {
    "aether": {
      "command": "/path/to/aether",
      "args": ["mcp"]
    }
  }
}
```

| # | MCP Tool | Purpose |
|---|---|---|
| 1 | `aether_spec` | Returns the ~1,000-token canonical `v0.9` language reference |
| 2 | `aether_context` | Single-call ~400-token project snapshot (files, errors, models, routes, views, tests) |
| 3 | `aether_check` | Full static check with spans, error codes, and machine-applicable `suggested_fixes` |
| 4 | `aether_fix` | Deterministically applies safe compiler auto-fixes across all imported files |
| 5 | `aether_outline` | Token-compact JSON map of models, services, RPC/REST routes, views, and effects |
| 6 | `aether_symbol` | Inspect exact signature, file/line, and source slice of any symbol without reading whole files |
| 7 | `aether_test` | Executes inline `test` blocks in isolated `:memory:` SQLite and returns pass/fail JSON |
| 8 | `aether_build` | Compiles Backend, Web, and/or Mobile targets (supports `minify: true`) |
| 9 | `aether_fmt` | Formats `.ae` files canonically (2-space indent, comment-preserving) |
| 10 | `aether_openapi` | Generates full OpenAPI 3.1.0 JSON spec from `.ae` services |

---

## 3. Recommended Autonomous Agent Loop

1. **Orient in 1 call:** `aether_spec` (once per session, or fetch [`llms.txt`](../llms.txt)) + `aether_context(file)`.
2. **Edit & verify:** Edit the minimal `.ae` file(s) and call `aether_check(file)`.
3. **Deterministic self-healing:** If `fixable_count > 0`, call `aether_fix(file)` to heal common LLM habits automatically:
   - `const` / `var` -> `let` / `let mut`
   - `===` / `!==` -> `==` / `!=`
   - `function` / `def` -> `fn`
   - `async` / `await` -> stripped cleanly
   - `Enum::Variant` -> `Enum.Variant`
   - `null` / `undefined` -> `None`
   - Missing `uses [...]` capabilities & UI prop/tag typos -> exact replacement
4. **Verify behavior:** Run `aether_test(file)` (~1ms isolated SQLite + `net.mock`).
5. **Ship:** Run `aether_build(file, target: "all", minify: true)`.

---

## 4. Blind-Agent Benchmark

When an unprimed agent with **zero access to Aether's source code** was given only `aether spec` and asked to build a 283-line full-stack Todo App:
- **Attempt 1:** 0 syntax errors, 0 type errors, 4 missing `uses [net]` annotations.
- **One `aether fix` call:** 0 errors, 0 warnings.
- **Verification:** 5/5 inline tests passed (~1ms), Backend + Web + Mobile compiled cleanly in 2ms.
