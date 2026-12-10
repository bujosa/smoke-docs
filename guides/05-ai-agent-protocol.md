# 05 · AI-Agent Protocol

Aether treats **AI coding agents as first-class users** of the compiler.

## 1. Zero-Shot Onboarding (`aether spec`)

LLMs have never seen Aether in pre-training. Running `aether spec` prints the entire language grammar, built-in types, effects, DB API, and UI catalog in **~1,000 tokens** — fitting effortlessly into any agent context window.

## 2. Token-Cheap Codebase Navigation (`aether outline --json`)

Instead of reading thousands of lines of implementation, an agent inspects symbols, RPC endpoints, effects, contracts, and line ranges in ~5% of the tokens:

```json
{
  "file": "apps/todo.ae",
  "models": [{ "name": "Todo", "target": "shared", "lines": [1, 6] }],
  "services": [{
    "name": "Todos",
    "target": "server",
    "endpoints": [{
      "name": "create",
      "rpc_path": "/_aether/rpc/Todos/create",
      "uses": ["db.write", "net"],
      "requires_count": 1
    }]
  }]
}
```

## 3. Structured Diagnostics & Deterministic Auto-Fix

`aether check app.ae --json` returns machine-readable diagnostics with exact byte/line spans and `suggested_fixes`:

- **Anti-Habit Healing (`E0030`–`E0034`):** If an agent accidentally writes `const`, `var`, `function`, `def`, `async`, `await`, `===`, `!==`, or `null` out of TypeScript/Python habit, the lexer recovers cleanly and attaches exact replacement patches.
- **Effect Auto-Fixes (`E0201`):** Missing `uses [...]` clauses include exact insertion/merge patches.
- **Levenshtein Typo Fixes (`E0101`, `E0103`, `E0104`, `E0105`, `E0108`):** Misspelled types, routes, `bind` targets, and methods suggest the exact closest match.

Running `aether fix app.ae --json` applies all non-overlapping fixes deterministically in reverse byte order and re-checks the file.

## 4. Recommended Agent Loop

```bash
1. aether spec                      # Load full language spec once
2. Write or edit app.ae
3. aether check app.ae --json       # Verify in ~1ms
4. aether fix app.ae --json         # Auto-heal deterministic errors
5. aether test app.ae --json        # Run inline contract & logic tests (~1ms)
6. aether build app.ae --target all # Emit Backend + Web + Mobile (~2ms)
```
