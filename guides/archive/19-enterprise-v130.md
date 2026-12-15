# Aether v1.3.0 — Queues & Workers, Transactional Email, AES-256-GCM Crypto, Native SVG Charts & Typed TS/Python SDKs

Aether `v1.3.0` rounds out the enterprise full-stack surface with **0 external Rust crates** and **0 npm/pip packages**.

---

## 1. Background Job Queues & Retries (`@worker`, `@retries`, `queue.*`)

```ae
service Mailer {
  fn invite(addr: String) -> String uses [db.write] {
    queue.enqueue("welcome", addr)
  }

  @worker "welcome"
  @retries 3
  fn send_welcome(addr: String) -> Result<String, String> uses [net] {
    email.send(to: addr, subject: "Welcome!", body: "Your workspace is live.")
  }
}
```

Inspect live queue counts & dead-letters at `GET /_aether/queues` and drain jobs synchronously in tests with `queue.drain()`.

---

## 2. Transactional Email (`email.*`) & Local Dev Mailbox

- Auto-routes to **Resend** (`RESEND_API_KEY`), **SendGrid** (`SENDGRID_API_KEY`), or **Postmark** (`POSTMARK_TOKEN`).
- When no API key is configured (or inside `test "..."`), stores messages in the built-in dev mailbox (`GET /_aether/mailbox`) with test assertions `email.sent()`, `email.last_to()`, and `email.last_subject()`.

---

## 3. Universal `crypto.*`, AES-256-GCM & `http.cookie`

- Universal pure helpers: `crypto.sha256(s)`, `crypto.base64_encode(s)`, `crypto.base64_decode(s)`, `crypto.uuid()`.
- Server-only authenticated encryption (`uses [secrets]`, blocked in views via `E0301`): `crypto.encrypt(plaintext)` / `crypto.decrypt(ciphertext)` (AES-256-GCM).
- `http.cookie(name) -> Option<String>` parses RFC 6265 cookies cleanly on Server and Edge.

---

## 4. Zero-Dep Cross-Platform `Chart` (#34) & `Accordion` (#35)

```ae
Chart(kind: "bar", title: "Weekly Signups", labels: ["Mon", "Tue", "Wed"], values: [14, 29, 41], tone: "accent")
Accordion(title: "API Endpoints", open: false) {
  Text("GET /_aether/metrics · /_aether/queues · /_aether/mailbox")
}
```

Compiles to reactive pure-SVG (`bar`, `line`, `area`) on Web DOM and native proportional bars on React Native / Expo.

---

## 5. Typed Client SDK Generator (`aether sdk`) & 15th MCP Tool (`aether_sdk`)

```bash
aether sdk apps/ai-studio.ae --lang ts --out sdk/
aether sdk apps/ai-studio.ae --lang python --out sdk/
```

Generates zero-dependency `aether-client.ts` (TypeScript + `fetch`) or `aether_client.py` (Python 3.10+ `@dataclass` + `urllib.request`) with exact models, enums, and typed RPC service proxies.
