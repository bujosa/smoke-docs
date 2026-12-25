# Moving from Onza

Smoke was called Onza until version 1.9.0. Projects written for Onza keep working with the `smoke` command, and you can rename them when it suits you.

## First, rebuild native binaries

If you deployed a program built with `--target c`, build it again with 1.10.0. Earlier native binaries copied the id of `auth.issue_token(id, role)` into the token without escaping it. If your ids come from what people type, somebody could give themselves another role. Change `ONZA_AUTH_SECRET` in that case, because tokens that were already issued stay valid until they expire. The JavaScript server was not affected.

Native binaries now also enforce the `where` and `@check` rules of a model. Earlier ones stored any value, so check the data they saved.

## What keeps working

| You have | With Smoke 1.10.0 |
| --- | --- |
| `.oz` and `.onza` files, `onza.json`, `onza.lock` | They compile as they are |
| `ONZA_*` settings | Read as before. Use one name for each setting |
| `/_onza/docs` and the other internal addresses | They answer the same as `/_smoke/docs` |
| A `.onza-data` directory with `onza.db` | Used while there is no `.smoke-data` |
| `OnzaClient` in a generated SDK | It keeps that name while the entry file ends in `.oz` |
| An `onza` command in a script | A build from source still includes it. The download has only `smoke` |

## Rename a project

1. Rename `onza.json` to `smoke.json`, and `onza.lock` to `smoke.lock` if there is one. A folder has one manifest.
2. Rename the files from `.oz` to `.smoke`, and change `entry` in `smoke.json`. Imports without an extension need no change.
3. Run `smoke verify`.
4. If you generate an SDK, generate it again and import `SmokeClient` where the code says `OnzaClient`.

Leave `.onza-data` where it is. The server keeps using it, and a new `.smoke-data` directory would start empty.

## What changes in the output

- The headers are `X-Smoke-Cache` and `X-Smoke-Render`. Update a monitor that reads the earlier ones.
- The elements are `smoke-canvas` and `smoke-landscape`. Update a stylesheet that names them.
- Expo projects import `smoke-runtime.js`. Build again instead of copying single files.
- Server logs start with `[smoke]`.

## The editor

The extension for VS Code and Cursor has a new identifier, `smoke-lang`. Install it and remove the Onza one. It still reads the setting `onza.binaryPath`.

Names before Onza (`orkalio`, `toco` and `aether`, with their files) follow the same rules.
