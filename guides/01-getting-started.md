# Your first Orkalio app

Create a notes app, add a note and edit the screen. You can use the default project for a web interface, a backend and an Expo mobile app.

## Install the compiler

If you have the portable kit, run `export PATH="$PWD/bin:$PATH"` from its unpacked folder, then `orkalio doctor`. To build from source, use the development checkout containing `src/orkalio.rs` with Rust and Cargo installed. The server and tests use [Bun](https://bun.sh/docs/runtime/sqlite) or [Node.js with SQLite](https://nodejs.org/api/sqlite.html). On Node 22 use 22.13 or later. From the compiler source folder, run

```sh
cargo install --path . --bin orkalio
orkalio doctor
```

If your shell cannot find `orkalio`, check that the Cargo bin directory is on your PATH. On macOS and Linux the default directory is `$HOME/.cargo/bin`.

This guide tracks the development compiler. Check `orkalio help` to see the commands supported by your installation. If it requires an explicit file, run `orkalio dev app.oki`, `orkalio check app.oki` and `orkalio test app.oki`.

## Start in the terminal

Save this line in `hello.oki` and run `orkalio run hello.oki`.

```oki
print("Hello, world!")
```

A program can mix declarations and statements. Statements outside a function run in order, so there is no `main` to write.

```oki
fn double(n: Int) -> Int { n * 2 }

let numbers = [1, 2, 3]
for n in numbers {
  print("{n} -> {double(n)}")
}
print(parallel.map(numbers, double))
```

The last line doubles the three numbers concurrently and prints `ok([2, 4, 6])`. Variables declared at the top level are visible to the top-level statements only, so pass them to functions as arguments.

For a console project with a function and a test, run `orkalio new console hello`. Enter `hello` and use `orkalio run`. Run `orkalio verify` to check, test and compile it.

## Create and run

Choose a folder where you want to keep your project. Run these three lines in the same terminal.

```sh
orkalio new hello
cd hello
orkalio dev
```

Open [localhost:3000](http://localhost:3000), enter a title and click **+ Add Note**. If port 3000 is busy, run `orkalio dev --port 4000` and open [localhost:4000](http://localhost:4000).

## Make one change

In `src/views.oki`, replace `Heading("hello")` with `Heading("My notes")`. Save the file. The heading should change in the browser.

| Where to look | What to change |
|---|---|
| `app.oki` | Routes and imports |
| `src/views.oki` | Screens, buttons and inputs |
| `src/models.oki` | Fields in a note |
| `src/services.oki` | Saving notes and testing the service |
| `orkalio.json` | Project name, entry file and dependencies |

## Check and build

Stop the server with **Ctrl+C**. Stay in the project folder and run

```sh
orkalio check
orkalio test
orkalio build
```

The default starter has one service test. Look for `1 passed, 0 failed`. A default build writes the server to `dist/server/`, the website to `dist/web/` and the Expo project to `dist/mobile/`. To generate a worker, run `orkalio build --target edge`. A mobile build produces source for Expo. Keep `orkalio dev` running for the notes API. In another terminal, run `npm install`, `npm run typecheck` and `npm start` in `dist/mobile`. Open the project in Expo Go for SDK 52.

The default API in development is `http://localhost:3000` in the iOS simulator and `http://10.0.2.2:3000` in the Android emulator. Set `EXPO_PUBLIC_ORKALIO_API_URL` before starting Expo for a different port or a physical device. Use a reachable address without credentials.

Start a draft on mobile and save a note in the browser. The list should refresh without losing your draft. On mobile, `on_live [Note]` checks every four seconds when EventSource is unavailable. Keep the screen open if the server goes offline. Check the list before trying to save again.

For a production-style local build, use `orkalio build --minify`, then run `bun dist/server/server.mjs` or `node dist/server/server.mjs`.

Every check is always on: numeric narrowing, collection literals, callback parameter types and results that nobody reads. Numeric division yields a `Float`. Choose `floor`, `ceil` or `round` when you need an `Int`. The `--strict` flag of earlier versions is still accepted and changes nothing.

## Generate features

In an empty parent folder, create an API, preview a new module and add it.

```sh
orkalio new api shop
cd shop
orkalio generate crud Product --dry-run
orkalio generate crud Product
orkalio verify --minify
```

Expect four tests and a server in `dist/server`. The module `src/product.oki` includes public example routes and tests. Other generators include `model`, `service` and `view`. A generated view needs a web or mobile build target. The compiler also reads projects with `.toco` and `.ae` files.

## Run a batch of tasks

Run `orkalio new routines demo`, then `cd demo` and `orkalio run`. The program prints `20`. Open `app.oki` to see how a local lambda captures a value. `parallel.map(ids, work)` runs up to 8 jobs at once and gives the whole list 30 seconds. Write `parallel.map(ids, 2, 1000, work)` to allow two concurrent jobs and a one-second deadline. A job returns its value directly, or `Result<T, String>` when it can fail. Use `parallel.settle` to keep errors by position.

On console and server, a function that groups jobs declares `server.tasks` and the effects of the jobs. Top-level statements and `fn main` need no `uses`. `parallel.all` keeps input order, `parallel.race` accepts the first response and `parallel.any` waits for the first success. Cancelling a group stops cooperative waits and joins the work already started. An external operation can outlast the deadline.

Keep an async function in an immutable binding such as `let work = load`. Call `work(1)` or pass `work` to `parallel.map`. A task owns its arguments, so `?` in a call like `load(findId()?)` inside `parallel.any` ends only that task. Return `err(message)` for expected failures. A failed `assert` or an invalid `unwrap()` fails the test even when a sibling succeeds.

## Send a typed message

The second test in the routines starter connects two routines. With `channel<String>()` a sender waits for a receiver. `channel<String>(2)` buffers two messages in order. Run this example with `orkalio test`.

```oki
test "one message" {
  let messages = channel<String>()
  let sender = spawn { messages.send("Hello") }
  assert messages.receive() == ok("Hello")
  assert sender.join() == ok(true)
}
```

Use `parallel.select([a, b])` to receive a single message. Add a timeout in milliseconds as the last argument of `send`, `receive` or `select` to wait less than 30 seconds. If both channels are ready the first one wins and the other message remains queued. `sender.cancel()` requests cancellation. Leaving the block cancels and waits for unfinished routines. Check `sender.join()` before leaving to observe errors. There can be 32 active children in a block. Channels accept 0 to 65536 buffered messages. Close a channel with `messages.close()` and drain any buffered values.

## Choose a different starting point

From the parent folder, choose **one** command. Replace `demo` with a new folder name. `orkalio new --list` prints the list. Add `--es` for Spanish.

<!-- starters -->
| Starter | Command | First file to edit | Build target |
|---|---|---|---|
| Notes app with an API and SQLite | `orkalio new fullstack demo` | `src/views.oki` | `all` |
| One file for a shared task list, API and SQLite | `orkalio new simple demo` | `app.oki` | `all` |
| Hello, world! at GET /hello with a test | `orkalio new endpoint demo` | `app.oki` | `server` |
| REST API with SQLite and OpenAPI | `orkalio new api demo` | `src/services.oki` | `server` |
| Static site with a local checklist | `orkalio new web demo` | `app.oki` | `web` |
| Offline Expo app with haptics | `orkalio new mobile demo` | `app.oki` | `mobile` |
| Stateless HTTP worker using fetch | `orkalio new edge demo` | `app.oki` | `edge` |
| Background jobs with a local SQLite queue | `orkalio new worker demo` | `app.oki` | `server` |
| One file to learn Orkalio | `orkalio new minimal demo` | `app.oki` | `all` |
| Animated canvas with a portable HTML file | `orkalio new animation demo` | `app.oki` | `html` |
| Hello, world! in the terminal | `orkalio new console demo` | `app.oki` | `console` |
| Concurrent tasks with a shared deadline | `orkalio new routines demo` | `app.oki` | `console` |
| Reusable library with tests | `orkalio new package demo` | `src/lib.oki` | `orkalio pkg pack` |
<!-- /starters -->

A single name creates a fullstack app. You can also write `orkalio new demo --template api`. To inspect planned files without writing anything, use `orkalio new api demo --dry-run --json`.

For the API, enter the new folder, run `orkalio dev` and open [the API reference](http://localhost:3000/_orkalio/docs). The example uses public routes. In another terminal try

```sh
curl -X POST http://localhost:3000/api/items -H 'Content-Type: application/json' -d '{"name":"Notebook"}'
curl http://localhost:3000/api/items
```

For mobile, run `orkalio build` from the new project folder, then `cd dist/mobile`, `npm install`, `npm run typecheck` and `npm start`. For a library, run `orkalio check`, `orkalio test` and `orkalio pkg pack`. A worker backed by a local SQLite file keeps pending and dead jobs on restart. Check the `storage` field at `GET /_aether/queues`. The `memory` queue is temporary.

## Try a worker

Run `orkalio new worker articles`, enter `articles` and run `orkalio dev`. In another terminal, submit an article.

```sh
curl -X POST http://localhost:3000/api/articles -H 'Content-Type: application/json' -d '{"title":"Hello World"}'
curl http://localhost:3000/_orkalio/queues
```

Use the article ID in `GET /api/articles/:id`. The worker changes the slug to `hello-world`. In `app.oki`, `db.transaction` saves the article and enqueues its ID together. The handler checks for an existing slug because delivery can repeat. `@retries 2` allows two attempts in total. To replay an exhausted job, keep its separate job ID from `queue.enqueue` and call `queue.retry(id)` from an authorized server operation.

Each README includes the commands for that starter. See [the command reference](06-cli-reference.md) for options. Para ver los comandos en español, ejecuta `orkalio help --es` o `orkalio help new --es`.
