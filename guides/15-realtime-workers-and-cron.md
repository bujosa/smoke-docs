# Realtime WebSockets, Workers, `@cron` & Native AI

As of **Smoke v1.8.0**, real-time bidirectional WebSockets, durable background job queues, 5-field POSIX `@cron` schedules, `@every` intervals, and typed `ai.*` LLM extraction all run natively on **both** Node/Bun (`--target server`) **and** standalone Native C11 (`--target c`)!

---

## 1. Bidirectional WebSockets (`on_channel` & `realtime.*`)

Subscribe views to named channels with `on_channel`, and publish from any service method with `realtime.publish(channel, payload)` (`uses [net]`):

```smoke
model Alert {
  id: String
  room: String
  text: String
}

service Alerts {
  @post "/api/rooms/:room/announce"
  fn announce(room: String, text: String) -> Result<Int, String> uses [db.write, net] {
    db.insert("Alert", Alert(id: uid(), room: room, text: text))
    realtime.publish(room, text)
    ok(realtime.presence(room))
  }
}

view LiveAlerts() uses [ui, net] {
  state feed: List<String> = []

  on_channel "ops" (msg: String) {
    feed = feed.concat([msg])
  }

  render {
    Page(title: "Live Alerts", theme: "focus", width: "md") {
      Column(gap: 10) {
        Heading("Ops Channel")
        for line in feed {
          Text(line)
        }
      }
    }
  }
}

route "/" -> LiveAlerts

test "alerts model creation" {
  let a = Alert(id: "a1", room: "ops", text: "Deploy complete")
  assert(a.room == "ops")
}
```

Built-in WebSocket endpoints (Node, Bun, and Native C11):
- `GET /_smoke/ws?channel=ops` — RFC 6455 WebSocket upgrade
- `GET /_smoke/ws/stats` — JSON presence counts per channel (`{"channels":{"ops":2},"total":2}`)
- `POST /_smoke/ws/publish` — Publish `{ "channel": "ops", "payload": "..." }` over HTTP

---

## 2. Durable `@worker` Queues, `@every` & 5-Field `@cron`

Background workers persist jobs in SQLite WAL or PostgreSQL (`smoke:jobs`), retry transient errors automatically (`@retries N`), and move permanently failing jobs to dead letters (inspectable via `GET /_smoke/queues`).

```smoke
model AuditEvent {
  id: String
  kind: String
  detail: String
}

service JobsApi {
  @post "/api/notify"
  fn enqueue_email(recipient: String) -> String uses [db.write] {
    queue.enqueue("emails", recipient)
  }

  @worker "emails"
  @retries 3
  fn send_email(payload: String) -> Result<Bool, String> uses [db.write, log] {
    db.insert("AuditEvent", AuditEvent(id: uid(), kind: "email", detail: payload))
    log.info("Dispatched email to {payload}")
    ok(true)
  }

  @every 60
  fn poll_metrics() -> Bool uses [db.read, log] {
    let total = db.count("AuditEvent")
    log.info("Events recorded: {total}")
    true
  }

  @cron "0 3 * * *"
  fn nightly_summary() -> Bool uses [db.read, log] {
    log.info("Nightly summary complete ({db.count(\"AuditEvent\")} events)")
    true
  }
}

test "queue enqueue and drain" {
  let job_id = JobsApi.enqueue_email("ada@example.com")
  assert(job_id.len() > 0)
  assert(queue.drain() == 1)
  assert(queue.pending("emails") == 0)
}
```

Set `SMOKE_DISABLE_JOBS=1` on horizontally scaled API replicas when you want a dedicated worker instance to drain jobs and run `@cron` schedules.

---

## 3. Native Typed AI (`ai.complete`, `ai.extract`, `ai.stream`, `ai.cosine`)

Extract structured, schema-validated Smoke models from any OpenAI-compatible provider (OpenAI, Groq, OpenRouter, or local Ollama via `AI_BASE_URL`):

```smoke
model SupportTriage {
  category: String
  priority: Int where priority >= 1 && priority <= 3
  summary: String
}

service TriageService {
  @post "/api/triage"
  fn classify(message: String) -> Result<SupportTriage, String> uses [ai] {
    ai.extract(
      "SupportTriage",
      message,
      system: "Classify into billing, bug, or feature with priority 1-3.",
      model: "gpt-4o-mini"
    )
  }
}

test "offline deterministic ai.extract and ai.cosine" {
  ai.mock("charged twice", r#"{"category":"billing","priority":1,"summary":"Duplicate card charge"}"#)
  let res = TriageService.classify("I was charged twice!").unwrap()
  assert(res.category == "billing")
  assert(res.priority == 1)
  assert(ai.cosine([1.0, 0.0], [1.0, 0.0]) == 1.0)
}
```

In Native C11 (`--target c`), set `OPENAI_API_KEY` (or `AI_BASE_URL=http://127.0.0.1:11434/v1` for local Ollama, or `SMOKE_AI_MOCK_RESPONSE` for offline smoke tests) and Smoke calls the provider directly via zero-header `dlopen` `libcurl` and decodes the response into your typed C struct.
