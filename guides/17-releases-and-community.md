# Releases and community

## 1.10.2

- **A name that a built-in module does not have is an error**, with the closest one as a fix. Before, `ui.tost("Saved")` only failed when the program ran.
- `auth.user` and `auth.admin` are values, so calling them is an error. Use `ui.toast` instead of `ui.alert`, which was never documented.
- **Edge workers** have `auth.hmac_sha256`, to check the signature of a webhook. An edge build refuses `auth.hash_password` and `auth.verify_password`, which [need a server](09-apis-and-databases.md#3-authentication-queues--scheduled-jobs).

## 1.10.1

The Linux downloads run on every distribution. The ones in 1.10.0 only started on recent systems such as Ubuntu 24.04. The installer compares each download with its checksum, and the [releases](https://github.com/bujosa/smoke/releases) include a Homebrew formula.

## 1.10.0

- **The language is called Smoke.** The command is `smoke`, files end in `.smoke` and the manifest is `smoke.json`. [Onza projects keep working](12-moving-from-onza.md).
- **[Smokestack](11-smokestack.md)** turns models into an internal tool with accounts, an API, lists and forms.
- **[Registries for a team](14-packages-and-registry.md).** `smoke add --registry https://…` writes the address and the version in the manifest, so the project builds on every computer. Smokehouse is the page of a registry.
- **Mistakes are easier to find.** Errors have color in a terminal, and a failed test says its file, line and column.
- **Native binaries** gain `db.transaction`, `auth.hash_password`, enforced `@ref`, `where` and `@check` rules, and every digit of a `Float`. This release also fixes how they sign session tokens, so [rebuild the ones you deployed](12-moving-from-onza.md#first-rebuild-native-binaries).
- `Heading(level: 2)`, links to a heading, and dialogs that keep the focus inside.

## 1.9.0

Type aliases, generic enums, default parameter values, `@prefix` for the routes of a service, and maps, nested lists and generic models in native binaries.

## 1.8.0

Traits with default methods, WebSockets, `@cron` and `ai.*` in native binaries, registries over HTTP and six official packages.

```smoke
trait Greeter {
  fn hello(self) -> String
}

model Contributor {
  handle: String
}

impl Greeter for Contributor {
  fn hello(self) -> String {
    "Welcome, @{self.handle}!"
  }
}

fn welcome<T: Greeter>(member: T) -> String {
  member.hello()
}

test "welcome a contributor" {
  assert(welcome(Contributor(handle: "ada")) == "Welcome, @ada!")
}
```

Notes for earlier versions are in the [archive](archive), with the names they had then. The [changelog](https://github.com/bujosa/smoke/blob/main/CHANGELOG.md) has every change.

## Repositories

| Repository | What it is |
| --- | --- |
| [`bujosa/smoke`](https://github.com/bujosa/smoke) | The compiler, Smokestack, Smokehouse, the official packages and the website |
| [`bujosa/smoke-docs`](https://github.com/bujosa/smoke-docs) | These guides and their portal, written in Smoke |
| [`bujosa/smoke-vscode`](https://github.com/bujosa/smoke-vscode) | The extension for VS Code and Cursor |
| [`bujosa/smoke-flix`](https://github.com/bujosa/smoke-flix) | A streaming app in one native binary |
| [`bujosa/smoke-todo`](https://github.com/bujosa/smoke-todo) | A task list with SQLite and live updates |

## Take part

[CONTRIBUTING.md](https://github.com/bujosa/smoke/blob/main/CONTRIBUTING.md) explains how to build the compiler and run its tests. Report a vulnerability in private, as [SECURITY.md](https://github.com/bujosa/smoke/blob/main/SECURITY.md) says.
