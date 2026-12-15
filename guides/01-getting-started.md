# Your first Onza app

Create a notes app, add a note and edit the screen. You can use the default project for a web interface, a backend and an Expo mobile app.

## Install the compiler

If you have the portable kit, run `export PATH="$PWD/bin:$PATH"` from its unpacked folder, then `onza doctor`. To build from source, use the development checkout containing `src/onza.rs` with Rust and Cargo installed. The server and tests use [Bun](https://bun.sh/docs/runtime/sqlite) or [Node.js with SQLite](https://nodejs.org/api/sqlite.html). On Node 22 use 22.13 or later. From the compiler source folder, run

```sh
cargo install --path . --bin onza
onza doctor
```

If your shell cannot find `onza`, check that the Cargo bin directory is on your PATH. On macOS and Linux the default directory is `$HOME/.cargo/bin`.

This guide tracks the development compiler. Check `onza help` to see the commands supported by your installation. If it requires an explicit file, run `onza dev app.oz`, `onza check app.oz` and `onza test app.oz`.

## Start in the terminal

Save this line in `hello.oz` and run `onza run hello.oz`.

```oz
print("Hello, world!")
```

A program can mix declarations and statements. Statements outside a function run in order, so there is no `main` to write.

```oz
fn double(n: Int) -> Int { n * 2 }

let numbers = [1, 2, 3]
for n in numbers {
  print("{n} -> {double(n)}")
}
print(parallel.map(numbers, double))
```

The last line doubles the three numbers concurrently and prints `ok([2, 4, 6])`. Variables declared at the top level are visible to the top-level statements only, so pass them to functions as arguments.

For a console project with a function and a test, run `onza new console hello`. Enter `hello` and use `onza run`. Run `onza verify` to check, test and compile it.

## Create and run

Choose a folder where you want to keep your project. Run these three lines in the same terminal.

```sh
onza new hello
cd hello
onza dev
```

Open [localhost:3000](http://localhost:3000), enter a title and click **+ Add Note**. If port 3000 is busy, run `onza dev --port 4000` and open [localhost:4000](http://localhost:4000).

## Make one change

In `src/views.oz`, replace `Heading("hello")` with `Heading("My notes")`. Save the file. The heading should change in the browser.

| Where to look | What to change |
|---|---|
| `app.oz` | Routes and imports |
| `src/views.oz` | Screens, buttons and inputs |
| `src/models.oz` | Fields in a note |
| `src/services.oz` | Saving notes and testing the service |
| `onza.json` | Project name, entry file and dependencies |

## Check and build

Stop the server with **Ctrl+C**. Stay in the project folder and run

```sh
onza check
onza test
onza build
```

The default starter has one service test. Look for `1 passed, 0 failed`. A default build writes the server to `dist/server/`, the website to `dist/web/` and the Expo project to `dist/mobile/`. To generate a worker, run `onza build --target edge`. A mobile build produces source for Expo. Keep `onza dev` running for the notes API. In another terminal, run `npm install`, `npm run typecheck` and `npm start` in `dist/mobile`. Open the project in Expo Go for SDK 52.

The default API in development is `http://localhost:3000` in the iOS simulator and `http://10.0.2.2:3000` in the Android emulator. Set `EXPO_PUBLIC_ONZA_API_URL` before starting Expo for a different port or a physical device. Use a reachable address without credentials.

Start a draft on mobile and save a note in the browser. The list should refresh without losing your draft. On mobile, `on_live [Note]` checks every four seconds when EventSource is unavailable. Keep the screen open if the server goes offline. Check the list before trying to save again.

For a production-style local build, use `onza build --minify`, then run `bun dist/server/server.mjs` or `node dist/server/server.mjs`.

Every check is always on: numeric narrowing, collection literals, callback parameter types and results that nobody reads. Numeric division yields a `Float`. Choose `floor`, `ceil` or `round` when you need an `Int`. The `--strict` flag of earlier versions is still accepted and changes nothing.

## Generate features

In an empty parent folder, create an API, preview a new module and add it.

```sh
onza new api shop
cd shop
onza generate crud Product --dry-run
onza generate crud Product
onza verify --minify
```

Expect four tests and a server in `dist/server`. The module `src/product.oz` includes public example routes and tests. Other generators include `model`, `service` and `view`. A generated view needs a web or mobile build target. The compiler also reads projects with `.toco` and `.ae` files.

## Run a batch of tasks

Run `onza new routines demo`, then `cd demo` and `onza run`. The program prints `20`. Open `app.oz` to see how a local lambda captures a value. `parallel.map(ids, work)` runs up to 8 jobs at once and gives the whole list 30 seconds. Write `parallel.map(ids, 2, 1000, work)` to allow two concurrent jobs and a one-second deadline. A job returns its value directly, or `Result<T, String>` when it can fail. Use `parallel.settle` to keep errors by position.

On console and server, a function that groups jobs declares `server.tasks` and the effects of the jobs. Top-level statements and `fn main` need no `uses`. `parallel.all` keeps input order, `parallel.race` accepts the first response and `parallel.any` waits for the first success. Cancelling a group stops cooperative waits and joins the work already started. An external operation can outlast the deadline.

Keep an async function in an immutable binding such as `let work = load`. Call `work(1)` or pass `work` to `parallel.map`. A task owns its arguments, so `?` in a call like `load(findId()?)` inside `parallel.any` ends only that task. Return `err(message)` for expected failures. A failed `assert` or an invalid `unwrap()` fails the test even when a sibling succeeds.

## Send a typed message

The second test in the routines starter connects two routines. With `channel<String>()` a sender waits for a receiver. `channel<String>(2)` buffers two messages in order. Run this example with `onza test`.

```oz
test "one message" {
  let messages = channel<String>()
  let sender = spawn { messages.send("Hello") }
  assert messages.receive() == ok("Hello")
  assert sender.join() == ok(true)
}
```

Use `parallel.select([a, b])` to receive a single message. Add a timeout in milliseconds as the last argument of `send`, `receive` or `select` to wait less than 30 seconds. If both channels are ready the first one wins and the other message remains queued. `sender.cancel()` requests cancellation. Leaving the block cancels and waits for unfinished routines. Check `sender.join()` before leaving to observe errors. There can be 32 active children in a block. Channels accept 0 to 65536 buffered messages. Close a channel with `messages.close()` and drain any buffered values.

## Choose a different starting point

From the parent folder, choose **one** command. Replace `demo` with a new folder name. `onza new --list` prints the list. Add `--es` for Spanish.

<!-- starters -->
| Starter | Command | First file to edit | Build target |
|---|---|---|---|
| Notes app with an API and SQLite | `onza new fullstack demo` | `src/views.oz` | `all` |
| One file for a shared task list, API and SQLite | `onza new simple demo` | `app.oz` | `all` |
| Hello, world! at GET /hello with a test | `onza new endpoint demo` | `app.oz` | `server` |
| REST API with SQLite and OpenAPI | `onza new api demo` | `src/services.oz` | `server` |
| Static site with a local checklist | `onza new web demo` | `app.oz` | `web` |
| Offline Expo app with haptics | `onza new mobile demo` | `app.oz` | `mobile` |
| Stateless HTTP worker using fetch | `onza new edge demo` | `app.oz` | `edge` |
| Background jobs with a local SQLite queue | `onza new worker demo` | `app.oz` | `server` |
| One file to learn Onza | `onza new minimal demo` | `app.oz` | `all` |
| Animated canvas with a portable HTML file | `onza new animation demo` | `app.oz` | `html` |
| Hello, world! in the terminal | `onza new console demo` | `app.oz` | `console` |
| Concurrent tasks with a shared deadline | `onza new routines demo` | `app.oz` | `console` |
| Reusable library with tests | `onza new package demo` | `src/lib.oz` | `onza pkg pack` |
<!-- /starters -->

A single name creates a fullstack app. You can also write `onza new demo --template api`. To inspect planned files without writing anything, use `onza new api demo --dry-run --json`.

For the API, enter the new folder, run `onza dev` and open [the API reference](http://localhost:3000/_onza/docs). The example uses public routes. In another terminal try

```sh
curl -X POST http://localhost:3000/api/items -H 'Content-Type: application/json' -d '{"name":"Notebook"}'
curl http://localhost:3000/api/items
```

For mobile, run `onza build` from the new project folder, then `cd dist/mobile`, `npm install`, `npm run typecheck` and `npm start`. For a library, run `onza check`, `onza test` and `onza pkg pack`. A worker backed by a local SQLite file keeps pending and dead jobs on restart. Check the `storage` field at `GET /_aether/queues`. The `memory` queue is temporary.

## Try a worker

Run `onza new worker articles`, enter `articles` and run `onza dev`. In another terminal, submit an article.

```sh
curl -X POST http://localhost:3000/api/articles -H 'Content-Type: application/json' -d '{"title":"Hello World"}'
curl http://localhost:3000/_onza/queues
```

Use the article ID in `GET /api/articles/:id`. The worker changes the slug to `hello-world`. In `app.oz`, `db.transaction` saves the article and enqueues its ID together. The handler checks for an existing slug because delivery can repeat. `@retries 2` allows two attempts in total. To replay an exhausted job, keep its separate job ID from `queue.enqueue` and call `queue.retry(id)` from an authorized server operation.

Each README includes the commands for that starter. See [the command reference](06-cli-reference.md) for options. Para ver los comandos en español, ejecuta `onza help --es` o `onza help new --es`.
