# 07 · Roadmap

## v0.2 (Current)
- [x] Zero-dependency Rust compiler (`lexer`, `parser`, `ast`, `checker`, `outline`, `fixer`, `spec`)
- [x] Explicit capability/effect checker + static Server/Web/Mobile boundary enforcement
- [x] LLM anti-habit diagnostics (`const`, `function`, `async`/`await`, `===`, `null`) + `aether fix`
- [x] Multi-target codegen: Backend (Node/Bun HTTP + RPC + JSON DB), Web (Reactive DOM + Glassmorphic UI), Mobile (React Native / Expo)
- [x] Inline `test` runner with isolated DB per test

## v0.3 — Real-Time Web & Richer Types
- [ ] Custom messages on contracts: `requires len(title) > 0 else "Title cannot be empty"`
- [ ] Full expression type inference + strict model field verification (`E0109`)
- [ ] Real SQLite / Postgres persistence with automatic schema migrations derived from `model`
- [ ] `live state` reactive queries over WebSockets / SSE
- [ ] `aether dev` hot-reload file watcher

## v0.4 — Multi-File Scale & AI Superpowers
- [ ] Module imports (`import ./models/task`) & composable child `view` components
- [ ] Multi-page client/server router (`route "/tasks/:id" -> TaskDetail`)
- [ ] Native compiler MCP server (`aether mcp`) & semantic symbol editing (`aether edit --symbol`)
- [ ] Canonical formatter (`aether fmt`) and LSP server (`aether lsp`)

## v1.0 — Production Multi-Platform
- [ ] Typed `extern` interop with npm / Expo packages
- [ ] Intermediate Representation (HIR/IR) for native/WASM backend & SwiftUI/Compose targets
- [ ] SSR + automatic interactive islands for Web
