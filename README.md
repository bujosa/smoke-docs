<img src="docs/orkalio-wordmark.svg" width="300" alt="Orkalio">

# Orkalio Documentation Portal

Official documentation, interactive playground, AI-agent reference (`llms.txt`), and REST API — compiled directly from Orkalio (`.oki`) source files.

Start with the [Getting Started Guide](guides/01-getting-started.md) (or the [Spanish Getting Started Guide](guides/00-primeros-pasos.md)). The interactive portal opens in **English** by default; click **Español** in the header to switch languages at any time.

## Choose a Guide

| Goal | Guide |
|---|---|
| Install Orkalio and build your first app | [Getting Started](guides/01-getting-started.md) |
| Build a first app in Spanish | [Primeros pasos](guides/00-primeros-pasos.md) |
| Learn types, modules, and SQLite | [Language Guide](guides/02-language-guide.md) |
| Understand `db.read`, `db.write`, `net`, and boundaries | [Effects & Boundaries](guides/03-effects-and-boundaries.md) |
| Browse UI components and props | [UI Component Catalog](guides/04-ui-components.md) |
| Connect an AI agent via MCP | [AI Agent Protocol](guides/05-ai-agent-protocol.md) & [`llms.txt`](llms.txt) |
| Look up CLI flags, targets, or error codes | [CLI & Diagnostics Reference](guides/06-cli-reference.md) |
| Read what shipped in Orkalio v1.5.0 | [v1.5.0 Release Notes](guides/20-v150-release-notes.md) |

Guides `07`–`19` are the [historical archive](guides/07-roadmap.md) from earlier Aether versions. Run `orkalio help` for current CLI behavior.

## Run the Local Docs & Playground

Inside this directory (with `orkalio` on `PATH` and Node.js 22+ or Bun installed):

```sh
orkalio doctor
orkalio dev --port 3125
```

Open `http://localhost:3125` to browse sections, search instantaneously, switch languages, and run live `check`, `context`, `migrate`, `openapi`, and `bench` commands in the Playground. Press **Ctrl+C** to stop.

## Edit & Rebuild the Portal

- [docs.oki](docs.oki) defines the portal views, state, and interactive panels.
- [docs/content.oki](docs/content.oki) stores sections, code snippets, and generated CLI/MCP/UI tables.
- [docs/spanish.oki](docs/spanish.oki) provides the Spanish translation layer.
- [docs/api.oki](docs/api.oki) defines the REST endpoints (`/api/docs/*`, `/api/playground/run`) and inline tests.
- [docs/playground.mjs](docs/playground.mjs) bridges the local `orkalio` binary with a 16 KiB / 3-second sandbox limit.

To sync generated reference tables from your local compiler binary and rebuild Web, Server, and Mobile outputs:

```sh
node scripts/sync-reference.mjs
bash scripts/build.sh
```

Related repositories: [Orkalio Compiler (`bujosa/orkalio`)](https://github.com/bujosa/orkalio) · [OrkaFlix Streaming App (`bujosa/orkalio-flix`)](https://github.com/bujosa/orkalio-flix) · [Todo Full-Stack App (`bujosa/orkalio-todo`)](https://github.com/bujosa/orkalio-todo) · [VS Code Extension (`bujosa/orkalio-vscode`)](https://github.com/bujosa/orkalio-vscode).
