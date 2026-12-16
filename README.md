# Onza Documentation (`onza-docs`)

Official documentation portal, interactive playground, verified Markdown guides, and AI-agent `llms.txt` for **Onza (`.oz`) v1.8.0** — written 100% in Onza itself.

## Verified Guides (`guides/`)

| Guide | Topic |
| --- | --- |
| [`00-primeros-pasos.md`](guides/00-primeros-pasos.md) | Primeros pasos en español |
| [`01-getting-started.md`](guides/01-getting-started.md) | First app & starter templates |
| [`02-language-guide.md`](guides/02-language-guide.md) | Language syntax, models, enums, `impl`, SQLite & REPL |
| [`03-effects-and-boundaries.md`](guides/03-effects-and-boundaries.md) | Capability effects (`uses [...]`) & client/server boundaries |
| [`04-ui-components.md`](guides/04-ui-components.md) | Declarative UI primitives & properties |
| [`05-ai-agent-protocol.md`](guides/05-ai-agent-protocol.md) | Built-in MCP server & AI-agent workflow |
| [`06-cli-reference.md`](guides/06-cli-reference.md) | Complete CLI commands, flags & diagnostic codes |
| [`07-web-apps.md`](guides/07-web-apps.md) | Reactive Web SPAs, True SSR, hydration & Canvas animations |
| [`08-mobile-apps.md`](guides/08-mobile-apps.md) | iOS & Android mobile apps (Expo SDK 52) |
| [`09-apis-and-databases.md`](guides/09-apis-and-databases.md) | REST APIs, multi-DB backends, raw SQL & Native C11 |
| [`10-middleware-and-modules.md`](guides/10-middleware-and-modules.md) | Folder barrels & declarative HTTP middleware |
| [`13-traits-and-abstractions.md`](guides/13-traits-and-abstractions.md) | `trait`, default methods, `impl Trait for Type` & generic bounds |
| [`14-packages-and-registry.md`](guides/14-packages-and-registry.md) | Capability-audited packages, official `onza-*` kit & HTTP registries |
| [`15-realtime-workers-and-cron.md`](guides/15-realtime-workers-and-cron.md) | RFC 6455 WebSockets (`on_channel`), `@worker`, `@cron` & Native AI |
| [`16-production-cookbook.md`](guides/16-production-cookbook.md) | Production recipes (auth, multi-DB, raw SQL, parallel tasks, deploy) |
| [`17-community-and-v180.md`](guides/17-community-and-v180.md) | Community hub, ecosystem repos & v1.8.0 release notes |

## Build & Verify Locally

Every `.oz` snippet in `docs/content.oz` and every code block in `guides/` is compiled and tested automatically during build:

```sh
node scripts/sync-reference.mjs
bash scripts/build.sh
```

Or launch the interactive portal locally with live playground bridge:

```sh
onza dev
```
