# Smoke documentation

The guides of [Smoke](https://github.com/bujosa/smoke) and [their portal](https://bujosa.github.io/smoke-docs/), which is written in Smoke. This edition is for version 1.10.1.

## Guides

**Start**

- [Tu primera app, en español](guides/00-primeros-pasos.md)
- [Your first app](guides/01-getting-started.md)
- [Build an internal tool with Smokestack](guides/11-smokestack.md)
- [Moving from Onza](guides/12-moving-from-onza.md)

**Language**

- [Language guide](guides/02-language-guide.md)
- [Effects and boundaries](guides/03-effects-and-boundaries.md)
- [Methods and traits](guides/13-traits-and-abstractions.md)

**Server**

- [APIs and databases](guides/09-apis-and-databases.md)
- [Middleware and folders](guides/10-middleware-and-modules.md)
- [Live messages, workers and schedules](guides/15-realtime-workers-and-cron.md)
- [Production cookbook](guides/16-production-cookbook.md)

**Screens**

- [Web apps](guides/07-web-apps.md)
- [Phone apps](guides/08-mobile-apps.md)
- [Components](guides/04-ui-components.md)

**Tools**

- [Commands and errors](guides/06-cli-reference.md)
- [AI agents](guides/05-ai-agent-protocol.md)
- [Packages and registries](guides/14-packages-and-registry.md)
- [Releases and community](guides/17-releases-and-community.md)

[`llms.txt`](llms.txt) is the reference for AI models.

## The portal

```sh
smoke dev
```

The local portal can run the compiler on the samples of the playground. The published one lets you read and copy them.

## Change something

The lists of commands, components, starters and agent tools come from the compiler. After you edit a guide or update Smoke, run

```sh
node scripts/sync-reference.mjs
bash scripts/build.sh
```

The build compiles every Smoke example in the portal and in the guides, and runs their tests. Set `SMOKE_BIN` to use a compiler that is not in your PATH.

The fonts have the [SIL Open Font License](docs/FONTS.md).
