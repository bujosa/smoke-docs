# Aether v1.1.0 — Native AI Primitives, Production Observability, SSR/SEO & Compiler Benchmarks

Aether `v1.1.0` adds first-class AI/LLM primitives with compile-time schema extraction, zero-dependency Prometheus telemetry + `Server-Timing` headers, SEO-ready pre-rendered Web HTML shells, and an integrated compiler benchmark suite (`aether bench` + `aether_bench` MCP tool) — all with **0 external Rust crates** and **0 npm packages**.

---

## 1. Native AI & Structured LLM Stdlib (`uses [ai]`)

The new server-only `ai` effect guarantees API keys and model prompts can never accidentally leak into browser or mobile views (`E0301`), and third-party packages cannot call LLMs unless explicitly granted `"ai"` in `aether.json` `permissions` (`E0309`).

```ae
model Ticket {
  id: String
  title: String
  severity: Int where severity >= 1 && severity <= 5
  urgent: Bool = false
}

service SupportAI {
  @post "/api/triage"
  @rate_limit 30
  fn triage(raw: String) -> Result<Ticket, String> uses [ai] {
    ai.extract("Ticket", raw, system: "Classify incident severity 1-5", model: "gpt-4o-mini")
  }

  fn similarity(a: String, b: String) -> Result<Float, String> uses [ai] {
    let va = ai.embed(a)?
    let vb = ai.embed(b)?
    ok(ai.cosine(va, vb))
  }
}

test "offline deterministic AI extraction" {
  ai.mock("outage", r#"{"id":"t1","title":"DB Failover","severity":5}"#)
  let t = SupportAI.triage("Production DB outage!").unwrap()
  assert t.severity == 5
  assert t.urgent == false
}
```

### Multi-Provider Zero-Dep Routing (Node 24, Bun & Edge Workers)
- **OpenAI-compatible** (`OPENAI_API_KEY`, `AI_API_KEY`, `AI_BASE_URL` — works with OpenAI, OpenRouter, Groq, Ollama)
- **Anthropic** (`ANTHROPIC_API_KEY` or `model: "claude-*"`)
- **Google Gemini** (`GEMINI_API_KEY` or `model: "gemini-*"`, native `responseMimeType: "application/json"`)
- **Pure Universal Math**: `ai.cosine(a: List<Float>, b: List<Float>) -> Float` requires no effect and runs on Server, Web, Mobile, and Edge.

---

## 2. Production Observability (`/_aether/metrics`, `Server-Timing`, `X-Request-Id`)

Every Aether HTTP server and Edge Worker now ships built-in telemetry:
- **`X-Request-Id`**: echoes incoming trace IDs or generates a unique `ae-<ts>-<rand>` ID on every response (and includes `request_id` in `AETHER_LOG=json` structured logs).
- **`Server-Timing: app;dur=X.XX`**: sub-millisecond timing visible directly in Chrome DevTools & curl.
- **`GET /_aether/metrics`**: returns standard **Prometheus 0.0.4** exposition format by default, or rich structured JSON via `?format=json` (`http_requests_total`, `http_errors_total`, `rpc_calls_total`, `rest_calls_total`, `cache_hits_total`, `cache_misses_total`, `rate_limited_total`, `db_writes_total`, `ws_active_clients`, `sse_active_clients`, `http_duration_ms_avg`, `http_duration_ms_p95`).

---

## 3. Compiled SEO, OpenGraph & Zero-FOUC SSR HTML Shell

`aether build --target web` statically inspects the root view's `Page(title, theme)`, `Heading`, and `Text` to emit:
- `<title>`, `<meta name="description">`, `<meta property="og:title">`, `<meta property="og:description">`, `<meta name="theme-color">`, and an inline SVG favicon (zero `/favicon.ico` 404 noise).
- A theme-matched critical inline `<style>` + pre-rendered `<div id="app" data-ae-ssr="1"><h1>...</h1><p>...</p></div>` + `<noscript>` shell that eliminates dark-mode white flash and gives crawlers immediate semantic HTML before reactive hydration.

---

## 4. `aether bench` CLI & 13th MCP Tool (`aether_bench`)

Measure end-to-end analysis speed (KLOC/s), 4-target emit latency, minification savings, and AI-context compression in one command:

```bash
aether bench apps/shop.ae --iterations 20
aether bench apps/shop.ae --json
```
