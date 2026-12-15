<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/onza-dark.svg">
  <img src="docs/onza.svg" width="300" alt="Onza">
</picture>

# Onza Documentation Portal

Official documentation, interactive playground, AI-agent reference (`llms.txt`), and REST API — compiled directly from **Onza (`.oz`)** source files.

Start with the [Getting Started Guide](guides/01-getting-started.md) (or the [Spanish Getting Started Guide](guides/00-primeros-pasos.md)). The interactive portal opens in **English** by default; click **Español** in the header to switch languages at any time.

## Choose a Guide

| Goal | Guide |
|---|---|
| Install Onza and build your first app | [Getting Started](guides/01-getting-started.md) |
| Build a first app in Spanish | [Primeros pasos](guides/00-primeros-pasos.md) |
| Learn types, modules, enums, and SQLite | [Language Guide](guides/02-language-guide.md) |
| Understand `db.read`, `db.write`, `net`, and boundaries | [Effects & Boundaries](guides/03-effects-and-boundaries.md) |
| Browse all 46 UI components and props | [UI Component Catalog](guides/04-ui-components.md) |
| Connect an AI agent via MCP | [AI Agent Protocol](guides/05-ai-agent-protocol.md) & [`llms.txt`](llms.txt) |
| Look up CLI flags, targets, or error codes | [CLI & Diagnostics Reference](guides/06-cli-reference.md) |
| **Build reactive Web apps, themes, True SSR & animations** | [Web Apps & SSR Guide](guides/07-web-apps.md) |
| **Build native iOS & Android apps with Expo SDK 52** | [Mobile Apps Guide](guides/08-mobile-apps.md) |
| **Build REST APIs, multi-DB backends & Native C11 binaries** | [APIs, Databases & Native C11](guides/09-apis-and-databases.md) |
| **Structure modular apps with `@before`, `@after`, `@middleware` & `@on_error`** | [Modular Architecture & Middleware](guides/10-middleware-and-modules.md) |
| Read what shipped in Onza v1.7.0 | [v1.7.0 Release Notes](guides/12-v170-release-notes.md) |
| Read what shipped in Onza v1.6.0 | [v1.6.0 Release Notes](guides/11-v160-release-notes.md) |

## Run the Local Docs & Playground

Inside this directory (with `onza` on `PATH` and Node.js 22+ or Bun installed):

```sh
onza doctor
onza dev --port 3125
```

Open `http://localhost:3125` to browse sections, search instantaneously, switch languages, run live in-browser WebAssembly, and execute `check`, `context`, `migrate`, `openapi`, and `bench` commands in the Playground. Press **Ctrl+C** to stop.

## Edit & Rebuild the Portal

- [docs.oz](docs.oz) defines the portal views, state, and interactive panels.
- [docs/content.oz](docs/content.oz) stores sections, compiler-verified code snippets, and generated CLI/MCP/UI tables.
- [docs/spanish.oz](docs/spanish.oz) provides the Spanish translation layer.
- [docs/api.oz](docs/api.oz) defines the REST endpoints (`/api/docs/*`, `/api/playground/run`) and inline tests.
- [docs/playground.mjs](docs/playground.mjs) bridges the local `onza` binary with a 16 KiB / 3-second sandbox limit.

To sync generated reference tables from your local `onza` binary and rebuild Web, Server, and Mobile outputs:

```sh
node scripts/sync-reference.mjs
bash scripts/build.sh
```

Related repositories: [Onza Compiler (`bujosa/onza`)](https://github.com/bujosa/onza) · [OnzaFlix Streaming App (`bujosa/onza-flix`)](https://github.com/bujosa/onza-flix) · [Onza Todo Full-Stack App (`bujosa/onza-todo`)](https://github.com/bujosa/onza-todo) · [VS Code & Cursor Extension (`bujosa/onza-vscode`)](https://github.com/bujosa/onza-vscode).
