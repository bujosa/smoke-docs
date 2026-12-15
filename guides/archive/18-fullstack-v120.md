# Aether v1.2.0 — Complete Production Full-Stack: Streaming AI, Cloud DB Sync, Uploads & One-Command Deploy

Aether `v1.2.0` completes the end-to-end production full-stack platform — still with **0 external Rust crates** and **0 npm packages** in generated Backend, Web, and Edge code.

---

## 1. Live Streaming AI Tokens (`ai.stream`)

Stream LLM output token-by-token straight from OpenAI, Anthropic, Gemini, Ollama, or offline `ai.mock(...)` directly into RFC 6455 WebSocket rooms (`on_channel`) and/or synchronous `on_token` callbacks:

```ae
service Assistant {
  @post "/api/chat/stream"
  fn ask(room: String, prompt: String) -> Result<String, String> uses [ai, net] {
    ai.stream(
      prompt,
      channel: "chat:{room}",
      system: "Be concise and helpful."
    )
  }
}

view ChatRoom(room: String) uses [ui, net] {
  state stream_text: String = ""
  on_channel "chat:main" (tok: String) { stream_text = "{stream_text}{tok}" }
  render { CodeBlock(title: "Live Stream", lang: "md", code: stream_text) }
}
```

---

## 2. Full-Text `db.search`, PostgreSQL Migrations & Zero-Dep Turso/LibSQL Cloud Sync

- **`db.search("Model", query, limit: 20, offset: 0)`** (`uses [db.read]`): parameterized multi-column `LOWER(...) LIKE ?` search on SQLite and case-insensitive scan on JSON/Edge.
- **PostgreSQL & SQLite DDL (`aether migrate --dialect postgres`)**: generates topologically sorted tables with `BIGINT`, `DOUBLE PRECISION`, `BOOLEAN`, `JSONB`, `@ref` Foreign Keys, indexes, and a deterministic SHA-256 fingerprint.
- **Zero-Dep Turso / LibSQL Cloud Sync**: set `AETHER_DB_URL=libsql://your-db.turso.io` and `AETHER_DB_TOKEN=...` — Aether hydrates local SQLite on boot via HTTP `/v2/pipeline`, serves sub-millisecond local reads, pushes committed writes asynchronously, and flushes cleanly on `SIGTERM`.

---

## 3. Binary File Uploads (`POST /_aether/upload`, `GET /_aether/files/:key`) & `FileUpload` (#33)

- Accepts **raw binary** (`X-Filename` + `Content-Type`), **JSON base64**, and standard **`multipart/form-data`** up to 5 MiB.
- Stores content-addressed files (`<sha256-16>-<safe-name>`) in `AETHER_UPLOADS_DIR` and serves them immutably with `ETag` / `304 Not Modified` and strict path-traversal rejection.
- Drop `FileUpload(label: "Attach image", accept: "image/*", on_upload: handle_url)` into any `view` for instant Web & Mobile uploads.

---

## 4. Production Deploy Generator (`aether deploy`) & 14th MCP Tool (`aether_deploy`)

```bash
aether deploy apps/ai-studio.ae --out deploy/
```

Generates a complete production release folder:
- `Dockerfile` (slim Bun Alpine, non-root `bun`, `/_aether/health` `HEALTHCHECK`)
- `docker-compose.yml` (persistent `/data` volume + `.env` hints)
- `fly.toml` (Fly.io + health check + persistent mount)
- `render.yaml` (Render web service blueprint + persistent disk)
- `wrangler.toml` (Cloudflare Workers Edge pointing to `dist/edge/worker.mjs`)
- `migrations/0001_sqlite.sql` + `migrations/0001_postgres.sql`
- `dist/` (minified Server, Web, Mobile & Edge builds)
