# 01 · Getting Started

Get your first full-stack **Aether (`.ae`)** application (Backend + Web + Mobile) running in under 2 minutes.

## Prerequisites

- **Rust** (`cargo` / `rustc` 1.80+) — to build the Aether compiler
- **Bun** or **Node.js 20+** — to run compiled Backend servers and inline tests

## 1. Build the Compiler

```bash
git clone git@github.com:bujosa/aether.git
cd aether
cargo build --release
```

The single native binary is created at `./target/release/aether` (zero external Rust dependencies, builds in ~1–2s).

## 2. Write Your First Full-Stack App (`hello.ae`)

```rust
model Message {
  id: String
  text: String where len(text) >= 1
}

service Messages {
  fn list() -> List<Message> uses [db.read, net] {
    db.all("Message")
  }

  fn post(text: String) -> Result<Message, String>
    uses [db.write, net]
    requires len(text.trim()) > 0
  {
    let msg = Message(id: uid(), text: text.trim())
    db.insert("Message", msg)
    ok(msg)
  }
}

view Wall() uses [ui, net] {
  state items: List<Message> = []
  state draft: String = ""

  on_mount {
    items = Messages.list()
  }

  fn send() uses [net] {
    match Messages.post(draft) {
      Ok(_) => {
        items = Messages.list()
        draft = ""
      }
      Err(_) => {}
    }
  }

  render {
    Page(title: "Aether Wall") {
      Column(gap: 16) {
        Heading("Aether Wall")
        Row(gap: 8) {
          Input(value: bind draft, placeholder: "Write a message...", on_submit: send)
          Button(label: "Send", on_click: send)
        }
        for m in items {
          Card(variant: "item") { Text(m.text) }
        }
      }
    }
  }
}

route "/" -> Wall

test "rejects blank messages" {
  assert Messages.post("   ").is_err()
}
```

## 3. Check, Test, and Run

```bash
aether check hello.ae
aether test hello.ae
aether dev hello.ae --port 3000
```

Open `http://localhost:3000` — your Web UI and persistent RPC backend are live.
