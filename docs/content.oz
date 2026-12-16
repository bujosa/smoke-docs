// Onza Official Documentation Portal — Content & Pure Search Helpers

import "./models"

fn ai_spec() -> String {
  r##"# Onza (.oz) v1.8.0 — AI-Agent Quick Reference

Compiles modular `.oz` files & capability-sandboxed packages into Backend (Node/Bun HTTP REST/Webhooks + True SSR with safe `on_mount` data prefetching & in-place hydration + Source Map v3 `.js.map` + Typed Raw SQL `db.sql`/`db.exec` + `node:*`/`npm:*` `extern` interop + Native AI/LLM `ai.*` & streaming + Local SQLite Job Queues `@worker`/`queue.*` + Email `email.*` + AES-256-GCM `crypto.*` + Turso/LibSQL Cloud Sync + Binary Uploads `/_onza/upload` + RFC 6455 WebSockets + Prometheus `/_onza/metrics` + OpenAPI 3.1 + Cache/RateLimit + Cron + Live SSE + SQLite FKs + Auth), Full-Stack Native C11 (`--target c` with `kqueue`/`epoll`, lock-free `SQLITE_OPEN_NOMUTEX` WAL readers, 64-shard `@cache`, O(1) warm boot, `HEAD` support, `List.sorted`/`take`/`skip`/`reverse`, pooled `libpq` Postgres, enums, `trait` & `impl` static dispatch, middleware, native SSE `on_live`, RFC 6455 WebSockets `on_channel`/`realtime.*`, 5-field `@cron`, and native `ai.complete`/`ai.extract`/`ai.stream`/`ai.cosine`), Zero-Toolchain Direct Native (`--target bin`), WASM (`--target wasm`), Reactive Web, Mobile (Expo), Edge Workers (`--target edge`), Typed TS/Python SDKs (`onza sdk`), and Deploy Bundles (`onza deploy`).

## Start here
Save as `hello.oz` and run `onza run hello.oz`. Run its tests with `onza test hello.oz`.
```onza
model Item { name: String price: Float }
enum Size { Small, Large(Int) }
let TAX = 0.21   // a fixed top-level value is visible in every function

fn total(items: List<Item>) -> Float {
  items.map((item) => item.price).sum() * (1 + TAX)
}

fn half(n: Int) -> Result<Int, String> {
  if n % 2 != 0 { return err("{n} is odd") }
  ok(floor(n / 2))
}

let cart = [Item(name: "Tea", price: 4.5), Item(name: "Cup", price: 9.0)]
for item in cart { print("{item.name}: {item.price}") }
print("Total: {total(cart)}")

match cart.find((item) => item.name == "Tea") {
  some(item) => print("Found {item.name}")
  none => print("Not found")
}

let mut count = 0
while count < 3 { count += 1 }
if count == 3 { print("three") } else { print("other") }

match Size.Large(42) {
  Size.Small => print("small")
  Size.Large(n) => print("large {n}")
}
print(half(10), half(3))   // ok(5) err("3 is odd")
let five = half(10)?       // here '?' would stop the program with "error: ..." on a failure
print(five)

test "total adds prices and tax" {
  assert total([Item(name: "A", price: 100.0), Item(name: "B", price: 100.0)]) == 242.0
}
```

## Core Rules
1. A file holds declarations (`fn`, `model`, `enum`, `service`, `view`, `test`...) and, for programs, statements at the top level that run in order. Write either top-level statements or `fn main() { ... }`, not both. A top-level `let` with a fixed value (number, text, list, map, model, enum value, or arithmetic on other such values) is a constant: every function, test and importing file can read it, in any order, and nothing can change it. A top-level value that changes (`let mut`) or is computed while running (`let started = time.now()`) is visible only to the top-level statements, so pass it to functions as an argument. So is a top-level `let` named like a built-in (`email`, `max`, `time`): rename it to share it. Another file is read with `import "./config"`, which makes its declarations and constants visible, or with `import "./config" as cfg` to write `cfg.LIMIT`.
2. `let` (immutable) / `let mut` (mutable) — NEVER `const`/`var`. `fn` — NEVER `function`/`def`. Every parameter has a type: `fn add(a: Int, b: Int) -> Int { a + b }`. The last expression is the result. `return` exits early. Leave out `-> Type` when a function returns nothing. A `let` may state its type: `let total: Float = 0.0`. Changing a list or map in place (`.push`, `.set`, `.remove`) needs `let mut`.
3. Equality `==`/`!=` (NEVER `===`). Logic `&&`, `||`, `!` (NEVER `and`/`or`/`not`). Compound ops `+=`, `-=`, `*=`, `/=` (NEVER `i++`). `/` always gives a Float, so use `floor(a / b)` for an Int. Loops: `for x in xs {}`, `for i in 0..n {}`, `while cond {}`, `break`, `continue`. Branches: `if a {} else if b {} else {}`.
4. NO `null`/`undefined` — use `Option<T>` (`some(x)`/`none`) & `Result<T, E>` (`ok(x)`/`err(e)`). Unwrap safely via `match` (exhaustive `E0120`), `if let some(x) = opt`, `.unwrap_or(def)`, or `?` + `.ok_or("msg")`. A `Result` must be used (`E0123`): handle it with `match`, pass it on with `?`, or drop it on purpose with `let _ = save(x)`. In a test write `save(x).unwrap()`. `?` passes a failure to the caller, so that function returns `Result` (or `Option`). In the starting point (top-level statements or `fn main`) `?` stops the program: it prints `error: <reason>` and exits with code 1, as a failed `unwrap()` or `assert` does.
5. Strings interpolate `{expr}` and show the value as `print` does. A quote inside the braces is written `\"`: `"{greet(\"Ana\")}"`. Use raw strings `r"..."` or `r#"{"a":1}"#` for JSON/regex without escaping `{`. `print(a, b)` shows `ok(5)`, `some("x")`, `none`, `["a", "b"]`, and `{name: "Tea"}` for a model or a map. A whole Float prints without decimals (`9.0` shows `9`) and any other Float in full (`0.1 + 0.2` shows `0.30000000000000004`), so round for display with `price.toFixed(2)`.
6. Data with named fields is a `model`, built with `Item(name: "Tea", price: 4.5)` and read with `item.name`. Maps `Map<T>` have string keys: `{ "key": val }` and empty `{:}` (index `m["k"]`, `.get(k)->Option`, `.has(k)`, `.set(k, v)`, `.remove(k)->Bool`, `.keys()`, `.values()`). Ranges: `0..n` & `0..=n`. An `enum` variant carries no value or one (`Large(Int)`); for several, carry a model: `Rect(Size)` and `Shape.Rect(s) => s.width * s.height`.
7. NO `async`/`await` — calls wait for their result automatically (`E0304`/`E0305` reject async inside `derived`/`render`/synchronous list callbacks).
8. Effects: a function that touches the outside world lists what it uses, `fn load() -> List<Task> uses [db.read] { ... }`, and so does every function that calls it. The compiler names the missing effect (`E0201`). The starting point of a program (top-level statements or `fn main`) needs no `uses`.
   - Server-only: `db.read`, `db.write`, `fs.read`, `fs.write`, `env`, `secrets`, `ai`, `auth.user`, `auth.admin`, `server.tasks`
   - Client-only: `ui`, `storage.local` | Mobile-only: `device.camera|gps|haptics|push|biometrics` | Universal: `net`, `time`, `rand`, `log`
9. Unified `snake_case` stdlib:
   - `String`: `.len()`, `.is_empty()`, `.trim()`, `.to_lower()`, `.to_upper()`, `.contains(s)`, `.starts_with(s)`, `.ends_with(s)`, `.split(sep)`, `.chars()`, `.repeat(n)`, `.replace(a, b)`, `.slice(a, b)`, `.parse_int()->Option<Int>`, `.parse_float()->Option<Float>`
   - `List<T>`: `.len()`, `.is_empty()`, `.first()->Option`, `.last()->Option`, `.find(f)->Option`, `.contains(x)`, `.push(x)`, `.filter(f)`, `.map(f)`, `.flat_map(f)`, `.flat()` (one level), `.concat(other)`, `.reduce(init, f)`, `.sum()`, `.unique()`, `.any(f)`, `.all(f)`, `.sorted()` (ascending numbers, strings or booleans), `.sorted((a, b) => a.price - b.price)` (a negative number puts `a` first), `.take(n)`, `.skip(n)`, `.reverse()`, `.join(sep)`
   - `Int`/`Float`/`Bool`: `.to_string()` | `Option`/`Result`: `.is_some()`, `.is_none()`, `.is_ok()`, `.is_err()`, `.unwrap()`, `.unwrap_or(def)`, `.ok_or(msg)`
   - Named synchronous functions and immutable aliases keep their signatures as list callbacks. `let f = double` then `xs.filter(even).map(f).reduce(0, add)`. Use one parameter for map/filter, two for reduce/sorted. Use `parallel.map` for bounded concurrent work or `for` to run sequentially.
   - Numeric `.toFixed(digits)` accepts 0 through 100 decimal places and `.toString(radix)` accepts bases 2 through 36. Both arguments are optional. E0145 flags an out-of-range integer literal. Check computed values before calling.
   - `match` and `if let` accept both `Some(n)` and `some(n)`, likewise `Ok`, `Err` and `None`. Match user enums by their qualified name. Keep `unwrap_or` defaults and propagated `?` errors type-compatible.
   - Pure numeric functions accept Int and Float without `uses`. `math.pi()`, `math.sin(radians)`, `math.cos(radians)`, `math.atan2(y, x)`, `math.sqrt(value)`, `math.lerp(start, end, fraction)` and `physics.fall(y, velocity, gravity, seconds)` return Float. `physics.bounce(y, velocity, gravity, floor, restitution, seconds)` returns Float with restitution from 0 (stop) to 1 (elastic). `physics.hit(x1, y1, radius1, x2, y2, radius2)` tests contact between two circles and returns Bool.

## Lambdas and generics
- Local lambdas capture their scope. `let double = (n) => n * 2` then `double(21)`, or `((n) => n * 2)(21)`. Use immutable `let` for async functions. Storing them in lists, maps or other contexts that erase the await contract is E0305. A local async lambda must stay in known direct calls or concurrent groups. Local `?` returns a failure from that lambda only.
- Generic top-level functions infer types from arguments. `fn identity<T>(x: T) -> T { x }` works with strings, models and collections. Declare each type parameter in a value parameter. Methods and externs use concrete signatures. Model parameters are inferred in constructors like `model Box<T> { value: T }` and `Box(value: 42)`. Use `fn twice<T: Number>(x: T) -> T { x+x }` for Int and Float. Persist concrete models with an id.

## Concurrency (console and server)
```onza
fn price(id: Int) -> Int uses [time] { time.wait(10) id * 100 }

print(parallel.map([1, 2, 3], price))          // ok([100, 200, 300])
print(parallel.all([price(1), price(2)]))      // ok([100, 200])

let inbox = channel<String>()
let sender = spawn { inbox.send("hello") }
print(inbox.receive())                         // ok("hello")
print(sender.join())                           // ok(true)
```
- `parallel.map(items, work)` runs up to 8 jobs at once with 30000 ms for the entire group and returns ordered `Result<List<T>,String>`. To choose both write `parallel.map(items, 2, 1000, work)` (limit 1..32, timeout 1..2147483647 ms). `work` is a named function, an immutable local lambda or `(n) => ...`. `parallel.settle` has the same shapes and keeps per-item errors in `Result<List<Result<T,String>>,String>`. Empty input succeeds.
- A job returns a plain value when it cannot fail, or `Result<T,String>` when it can. `err(reason)` fails the group. A job without a value yields `true`. A job that ends in `if` needs an `else` with the other value.
- `parallel.all([task1(), () => task2()])` takes a literal list of 1..32 calls or zero-argument functions (named or anonymous) and an optional timeout, `parallel.all([...], 1000)`. `all` and `map` stop on the first observed error. `race` returns the first result, `any` the first success or the first input error if all fail. Cancellation interrupts cooperative waits and HTTP requests and joins started work. Side effects are not undone. A direct task call and its arguments obey the same rules as `() => call()`, including `?`. Assertions and invalid unwraps fail the caller even in `any` and `settle`.
- `channel<String>()` waits for a reader. `channel<String>(16)` buffers 1..65536 messages FIFO. `send` returns `Result<Bool,String>` and `receive` returns `Result<T,String>`. Their optional final timeout is in ms, default 30000. `inbox.close()` rejects writers, then readers drain buffered values. `parallel.select([a, b])` receives just one message from 1..32 channels of the same type, breaks ties in input order and takes an optional timeout.
- `spawn { ... }` is a statement or a direct let initializer. Up to 32 children run per lexical block. Use `handle.cancel()` to request cooperative cancellation, `handle.join()` to get its result as `Result<T,String>`. On block exit unfinished children are cancelled and joined. Use a queue for durable work.
- Outside the starting point, a function that uses `parallel.*`, `spawn` or channels declares `uses [server.tasks]` plus the effects of its jobs.

## Programs, servers and builds
- Console: `onza run hello.oz` runs the file. `onza build --target console` creates `dist/console/main.mjs`.
- First endpoint: `onza new endpoint greeting` creates a tested API. To write one by hand use `service Greetings { @get "/hello" fn hello() -> String { "Hello, world!" } }`. Save as hello.oz, run `onza dev hello.oz` and GET http://localhost:3000/hello. JSON strings include quotes. Path parameters may be `String` or `Int`; a non-numeric value for an `Int` gets a 400.
- On Node/Bun servers `ONZA_HOST=127.0.0.1` binds to loopback. `ONZA_ORIGINS` accepts a comma-separated list of HTTP(S) origins. Use explicit authorization for private data.
- Built-in routes answer at `/_onza/...` (as well as `/_aether/...`), and runtime settings use `ONZA_X`. A POST, PUT, PATCH or DELETE to an unknown path gets a 404 whose JSON lists the declared routes.
- Multi-database backends: `onza build --target postgres`, `--target mysql` (or `mariadb`), and `--target mongo` (or `mongodb`) emit dedicated server bundles (`server.mjs`, `schema.sql`/`schema.mongosh.js`, `package.json`) with connection pooling, ACID transactions, durable queues, and `ONZA_POSTGRES_URL` / `ONZA_MARIADB_URL` / `ONZA_MONGO_URL`. In `--target server`, annotate models with `@db("store")`, `@table("name")`/`@collection("name")`, `@timestamps`, `@soft_delete`, and fields with `@secret`/`@hidden`, `@immutable`/`@readonly`, or `@check(expr)` for zero-setup isolated polyglot stores, automatic timestamping, soft deletion, immutable-field protection, and automatic HTTP/RPC secret redaction. In `--target c`, setting `ONZA_POSTGRES_URL` enables a configurable thread-safe `libpq` connection pool (`ONZA_PG_POOL`, default 8) with auto-reconnect (default SQLite WAL in `.onza-data`), plus native `db.sql`/`db.exec`, `@worker`/`@every`/`@cron`/`queue.*`/`/_onza/queues`, RFC 6455 WebSockets (`on_channel`/`realtime.publish`/`realtime.presence`/`/_onza/ws`), `net.get`/`net.post` (`dlopen` libcurl), `ai.complete`/`ai.extract`/`ai.stream`/`ai.cosine`, binary & multipart file uploads (`/_onza/upload` + `/_onza/files/:key`, supporting `ONZA_UPLOAD_ACCESS=private`), and native SSE `on_live` (`/_onza/events`).
- True SSR, hydration & source maps: `--target server` (`dist/server/ssr.mjs`) and `--target edge` render routes server-side (`X-Onza-Render: server`), prefetching statically safe public/GET `on_mount` service calls into `<script id="__ae_ssr_state">` and hydrating DOM nodes in place (set `ONZA_SSR=0` to disable). Builds emit pure-Rust Source Map v3 files (`dist/web/app.js.map`, `dist/server/server.mjs.map`) mapping generated JS back to `.oz` lines even under `--minify`.
- Observability & DNS: every HTTP response includes `X-Request-Id` and `Server-Timing`; set `ONZA_LOG=json` for structured JSON request logs (both JS and native C11). Call `net.dns(host)` (`uses [net]`) to resolve DNS addresses as `Result<List<String>, String>`, and query `/_onza/health?deep=1&dns=localhost` for live DB ping + DNS health checks.
- Experimental `onza build --target native` uses rustc to create dist/native/main (main.exe on Windows) for pure console functions with immutable locals, print, scalar literals and string interpolation. Unsupported syntax fails explicitly. Use console for general programs.

## Shared list in one file
Start with `onza new simple tasks` or ask `onza_examples` for template `simple`. This is a public shared list with writable REST and RPC routes. Use explicit services for per-user authorization.
```onza
model Task { title: String done: Bool = false }
api Task { crud }
page Home {
  title "My tasks"
  input "New task" -> Task.create
  for task in Task.all {
    checkbox task.done
    text task.title
  }
}
```
Place model, api and page together. CRUD assigns id: String and creates TaskApi.list/by_id/create/update/remove and set_done for the flag. POST takes required fields. PUT replaces editable fields. PATCH /api/tasks/:id/done takes the desired Boolean. Page owns /, reads live data and supports one list. Optional input needs one required String. Optional checkbox needs a Bool. Use view for custom layouts.

## Declarations
- `import "./m.oz"` | `import "./dir"` (resolves `dir/index.oz`, `mod.oz`, or `lib.oz`) | `import "pkg"` | `import "pkg/sub"` | `import "pkg" as p` | `import { A, B as C } from "pkg"` — bare imports resolve via `onza.json` dependencies with compile-time capability sandboxing (`E0309` enforces package `permissions`).
- `enum E { Unit, Pay(Type) }` — use `.` (`E.Unit`, `E.values()`), NEVER `::`. Unit enums (no payload variants) also provide `E.parse(text: String) -> Option<E>`, `val.to_string() -> String`, and work directly as `@get`/`@delete` path or query parameters (`Option<E>` for optional query params).
- `model M { id: String; @ref(Parent, cascade) @index @unique f: Type [where expr] [= def] }` — `db.*` requires `id: String` (`E0116`); `@ref(Target[, restrict|cascade|set_null])` enforces SQLite & JSON FKs; `rec.with(f: v)` updates immutably.
- `impl M { fn make(...) -> M { ... } fn area(self) -> Float { ... } }` — attach static methods (`M.make(...)`) and instance methods (`value.area()`, with `self` as first parameter) to any declared `model` or `enum` (`E0150` unknown type, `E0151` duplicate/collision); supports chaining, named arguments, `uses [...]`, cross-file imports, and all targets including `--target c`.
- `trait Printable { fn label(self) -> String  fn badge(self) -> String { "[{self.label()}]" } }` and `impl Printable for User { fn label(self) -> String { self.name } }` — declare reusable behavioral contracts with required methods and optional default method bodies, and constrain generic functions with `<T: Printable>` or `<T: Printable + Billable>` (`E0152` unknown trait, `E0153` missing method, `E0154` signature mismatch, `E0155` unsatisfied bound/duplicate impl). Monomorphized statically at compile time with zero dispatch overhead across JS, WASM, Rust, Zig, and C11.
- Package registries: `onza pkg search [query] [--registry dir|url]`, `onza pkg info <pkg> [--registry dir|url]`, `onza pkg publish <dir> --registry ./registry` (generates `index.json`), `onza add <pkg> --registry https://... --version x.y.z` (verifies SHA-256 digest before unpacking), and `onza pkg audit --locked`.
- `fn f(a: T) -> R [uses [...]] [requires expr] { ... }` | `extern fn f(...) -> R from "./mod.mjs" | "node:crypto" | "npm:pkg" | "@scope/pkg" uses [...]` (first-class Node/Bun built-ins and npm packages with ESM + CommonJS default fallback; `node:*` requires `server.*` effects)
- `service S { @get "/api/x/:id" @cache 30 @rate_limit 120 fn get_x(id: String) -> Result<X, String> ...; @post "/webhooks/hook" fn hook(body: String) ...; @every 60 fn tick() ...; @cron "0 9 * * *" fn daily() ... }` -> exposes typed RPC (`POST /_aether/rpc/S/m`), declarative HTTP REST/Webhook routes (`@get|@post|@put|@patch|@delete`), auto OpenAPI 3.1 (`/_aether/openapi.json` + `/_aether/docs`), a JSON body that fills the parameters by name (`{"title": "Tea"}` for `fn add(title: String)`; a lone `body: String` parameter receives the raw body), sliding-window `@rate_limit N` (429), DB-write-invalidated `@cache N` (X-Onza-Cache), and background jobs (`@every`/`@cron`).
- HTTP filters, middleware & error handler (Server, Edge & native C11): `@before ["/api/*"] fn f() [-> Result<Bool, String>]`, `@after ["/api/*"] fn f([status: Int])`, `@middleware fn guard() [-> Result<Bool, String>]` attached with `@use(guard, mw.other)` on a `service` or individual method, and `@on_error fn fmt(status: Int, message: String [, path: String]) -> ErrorModel`. Return `err("401: msg")` (or any `4xx:`/`5xx:` prefix) to reject with that HTTP status — no manual `next()` chain.
- `view V(p: T) uses [ui, net] { state x: T = init; derived d = expr; on_mount {} on_live [M1, M2] {} on_channel "room" (msg: String) {} fn act() uses [net] { optimistic { ... } } render { ... Slot() ... } }` (`E0310` restricts `optimistic` to views; auto-rolls back state on `Err`).
- `route "/path/:id" -> V` (`E0132` param check) | `test "name" { assert cond }` (isolated `:memory:` SQLite, auth, env, fs & `net.mock`). Call a service method as `S.method(args)`, in tests too. A failed `assert a == b` reports both values.

- Literal route segments win over parameters. Avoid equivalent paths such as `/items/:id` and `/items/:slug`. `@get`/`@delete` query parameters accept scalars (`String`, `Id`, `Int`, `Float`, `Bool`), unit enums, or `Option<...>` of those; use `@post`/`@put`/`@patch` for models, lists, or payload enums.
- `test --json` puts output in each case's optional `logs`; `test --filter <pattern>` runs matching tests; `test --watch` re-runs tests on file save; `onza repl` starts an interactive session. `verify --json` checks, tests, then builds. Check the exit status and parse stdout once.

## Backend APIs
- `db` (`db.read`/`db.write`): `db.all("M")`, `db.find("M", id)->Option<M>`, `db.exists("M", id)->Bool`, `db.search("M", query [, limit, offset])->List<M>`, `db.children("Child", "fk", parent_id)->List<Child>`, `db.parent("Parent", fk_id)->Option<Parent>`, `db.where("M", f: v, f_gt|gte|lt|lte|ne|contains|in: ..., order_by: "col"|"-col", limit: Int, offset: Int)->List<M>`, `db.first(...)`, `db.count(...)`, `db.sql("M", query [, params])->List<M>` (read-only parameterized SQL, blocks mutations with `E0305`), `db.exec(query [, params])->Int` (`db.write`, heterogeneous `[arg1, arg2]` bind params, auto `? -> $N` on Postgres), `db.insert("M", r)->M` (strict), `db.upsert("M", r)->M`, `db.update("M", id, r)->M`, `db.patch("M", id, f: v, ...)->Option<M>`, `db.delete("M", id)->Bool`, `db.delete_where("M", f: v, ...)->Int`, `db.transaction(() => { ... ok(v) })`; optional zero-dep Turso/LibSQL HTTP cloud sync via `AETHER_DB_URL` + `AETHER_DB_TOKEN`.
- `auth`: `auth.issue_token(id, role)`, `auth.verify_token(tok)`, `auth.hash_password(pwd)`, `auth.verify_password(pwd, hash)`, `auth.hmac_sha256(secret, payload)`, `auth.timing_safe_eq(a, b)` (`uses [secrets]`); `auth.user`, `auth.admin`; `auth.act_as(id, role)` (test-only).
- REST unwraps outer `Option` (404 for None) and `Result`, and serializes nested `Option<T>` fields as plain JSON values or `null` (matching OpenAPI 3.1). Model constraints apply to copies and writes (400), duplicate unique values return 409. Edge development sessions live for up to 24h on a single isolate and require a fresh sign-in after restarts.
- `http` (server-only, no `uses` required): `http.header(name)->Option<String>`, `http.cookie(name)->Option<String>`, `http.method()`, `http.path()`, `http.ip()`, `http.ctx(key)->Option<String>`, `http.set_ctx(key, val)`, `http.set_response_header(name, val)`, `http.set_cookie(name, val [, opts])`; `http.set_header(k, v)` (test-only).
- `queue` (`db.read`/`db.write`) & `@worker "topic" @retries 3`: `queue.enqueue(topic, payload)->String`, `queue.pending(topic)->Int`, `queue.dead_letters(topic)->Int`, `queue.drain()->Int`, `queue.retry(jobId)->Bool`. Reads need db.read. Other operations need db.write. Use one worker per topic taking zero arguments or one String. @retries sets the total attempt limit (default 3). E0143 invalid topic/signature, E0144 duplicate topic.
- Enqueue a record ID in the same db.transaction as the record. On a file-backed server, SQLite keeps pending jobs, dead letters and completed counts across restarts. Delivery may repeat. Make effects idempotent. After exhaustion, retry a dead job once per replay by its job ID. GET /_aether/queues reports counts, storage and topics. JSON, :memory: and edge queues are volatile. In tests and edge call queue.drain() explicitly outside transactions.
- `email` (`uses [net]`): `email.send(to:, subject:, body:, html?:, from?:)->Result<String,String>` (Resend/SendGrid/Postmark/dev mailbox `GET /_aether/mailbox`), `email.sent()`/`last_to()`/`last_subject()` (test-only).
- `crypto`: `crypto.sha256(s)`, `crypto.base64_encode(s)`, `crypto.base64_decode(s)->Result`, `crypto.uuid()` (pure universal); `crypto.encrypt(s)`/`decrypt(s)->Result` (AES-256-GCM, `uses [secrets]`).
- `fs` (`fs.read`/`fs.write`, sandboxed): `fs.read_text(p)->Result<String,String>`, `fs.write_text(p, s)->Result<Bool,String>`, `fs.exists(p)->Bool`, `fs.delete(p)->Result<Bool,String>`.
- `env` (`env`): `env.get(k)->Option<String>`, `env.require(k)->Result<String,String>`, `env.set(k, v)` (test-only).
- `net` (`net`): `net.get(url [, headers, auth, timeout_ms])`, `net.post(url, body [, headers, auth, timeout_ms])`, `net.mock(pat, status, body)` (test-only).
- `json`: `json.encode(x)`, `json.decode("M", text)->Result<M, String>`.
- `realtime` (`uses [net]`, Server/Web/Mobile): `realtime.publish(channel, payload)->Bool`, `realtime.presence(channel)->Int`; WebSocket endpoint `GET /_aether/ws?channel=<name>` + `on_channel "room" (msg: String) {}`.
- `ai` (`uses [ai]`, Server/Edge): `ai.complete(prompt [, system, model, temperature, max_tokens])->Result<String,String>`, `ai.stream(prompt [, channel, on_token, system, model])->Result<String,String>` (live SSE/WS token streaming), `ai.extract("Model", prompt [, system, model, temperature])->Result<Model,String>` (input JSON Schema via `onza_schema`, runtime `where` validation), `ai.embed(text [, model])->Result<List<Float>,String>`, `ai.cosine(a, b)->Float` (pure universal), `ai.mock(pattern, response)` (test-only).
- Media & Observability: `POST /_aether/upload` (raw/JSON/multipart) + `GET /_aether/files/:key` (immutable ETag); automatic `X-Request-Id`, `Server-Timing: app;dur=...`, and `GET /_aether/metrics` (Prometheus text or `?format=json`).
- Pure universal built-ins (no `uses`): `len`, `uid()`, `now()`, `print`, `floor`, `ceil`, `round`, `min`, `max`, `abs`, `crypto.uuid()`, `crypto.sha256`, `crypto.base64_encode/decode`, `ai.cosine`. Effectful universal namespaces: `time.wait(ms)`/`time.now()`/`time.iso()` (`uses [time]`), `rand.int(a, b)`/`rand.float()`/`rand.bool()`/`rand.uuid()`/`rand.pick(xs)` (`uses [rand]`), `log.info/warn/error` (`uses [log]`).

## UI Primitives & Tokens
Complete `view` + `render` pattern (methods declare their own `uses [...]`; `state` updates directly; `for`/`if`/`else` work inside `render`; `Heading`/`Subheading`/`Text` accept positional text, while `Badge`/`Banner` take `text:`):
```onza
view Board uses [ui, net] {
  state items: List<Item> = []
  state filter: String = "All"
  state title: String = ""
  state error: String = ""
  derived count = items.len()

  fn reload() uses [net] { items = Items.list(filter) }
  fn add() uses [net] {
    match Items.create(title) {
      Ok(_) => { title = "" error = "" reload() }
      Err(msg) => { error = msg }
    }
  }
  on_mount { reload() }
  on_live [Item] { reload() }

  render {
    Page(title: "Board", lang: "en", theme: "focus") {
      Column(gap: 16, width: "md") {
        Heading("Board ({count})")
        if error != "" { Banner(text: error, tone: "error") }
        Row(gap: 8, align: "end") {
          Input(value: bind title, label: "Title", placeholder: "New item", grow: true, on_submit: add)
          Select(value: bind filter, label: "Filter", options: ["All", "Open", "Done"], on_change: (_) => reload())
          Button(label: "Add", variant: "primary", on_click: add)
        }
        for item in items {
          Card(key: item.id, padding: 12) {
            Row(justify: "between", align: "center") {
              Text(item.name)
              Badge(text: "Active", tone: "success")
            }
          }
        }
      }
    }
  }
}
route "/" -> Board
```
- Shared themes use `theme Aurora { primary: "#55368A" background: "#F8F6FC" font: "serif" spacing: 18 radius: 16 motion: "rise" duration: 520 }`. Apply with `Page(theme: "Aurora")` or `page Home(theme: "Aurora")`. Other optional fields are `on_primary`, `text`, `muted`, `surface`, `border`, `font_size` and `title_size`. Colors are #RRGGBB. Wrap the elements to animate in `Motion()`. Explicit component options win. See `context --json` for theme names.
- For web and desktop use a local bare CSS import, e.g. `import "./theme.css"`, and `Heading("Hello", class: "hero")`. Built-in elements except Slot accept `class: String`, including conditional strings. Compact lists accept `page Home(class: "tasks") { ... }`. CSS is global in first-import order after the base styles. Use local UTF-8 files under the entry directory. No CSS preprocessing or asset copying. Native mobile uses themes and component props.
- Layout (`width: "auto|full|sm|md|lg"`, `grow: Bool`, `radius: "none|sm|md|lg|full"`, `tone: "default|muted|accent|success|warning|danger"`, `hide_on: "mobile|desktop"`): `Page(title, lang?: "en", theme: "focus|store|dark|docs|ocean", width?: "full|wide|lg|md|sm")`, `Column`, `Row(align: "start|center|end|stretch|baseline", justify: "start|center|end|between|around|evenly", compact: "wrap|stack|keep")`, `Grid`, `Split`, `Card(variant: "default|elevated|list|item|product|sidebar")`, `Divider`, `Slot`
- Display (20): `CodeBlock(code, lang?, title?, copyable?)`, `Chart(kind: "bar|line|area", title?, labels, values, tone?)`, `Accordion(title, open?) { ... }`, `Link(to, label, variant: "default|muted|button")`, `Spinner(label, size: "sm|md|lg")`, `Avatar(name, src?, size: "sm|md|lg", tone?)`, `Table(columns: List<String>, rows: List<List<String>>, empty_text?)`, `Image`, `Price(cents, size: "sm|md|lg")`, `SpecRow`, `Heading(text, control_id?)`, `Subheading`, `Text`, `Badge(text, tone: "neutral|info|accent|success|warning|danger")`, `Stat(label, value, tone: "neutral|info|accent|success|warning|danger")`, `ProgressBar`, `Banner(text, tone: "info|success|warning|error|danger")`, `EmptyState`, `Splash`, `Modal`
- Controls (7): `Input(value: bind s, kind: "text|password|email|number|search|tel|url|date", placeholder, label, on_submit)`, `Textarea`, `Select(value: bind s, options: List<String>, label?, on_change?: (v) => ...)`, `Button(label, variant: "primary|secondary|ghost|danger|nav", size: "sm|md|lg", accessibility_label?, on_click, on_long_press?)`, `Checkbox(checked: bind b, label, on_change?: (b) => ...)`, `Tabs(items: List<String>, active: String, on_change: (tab) => ...)`, `FileUpload(label?, accept?, on_upload: (url) => ..., on_error: (message) => ...)`
- Animated drawing: `onza new animation orbit` then `onza verify`. Inside `Canvas(width: 960, height: 540, fps: 30, duration: 8000) { Circle(x: 60 + 840 * progress, y: 270, radius: 40) }` each frame binds `progress` (0..1), `seconds` (Float) and `frame_ms` (Int). Use Rect, Circle, Line, Shape, Shader(kind: "aurora"|"plasma"|"ocean") and Particles(kind: "snow"|"rain"|"stars"|"sparks"). Put buttons outside Canvas. Set `paused` or seek with `time` in ms.
- Inside Canvas, `Shader(field: 0.5 + 0.5 * math.sin(6 * u + seconds), color: "#161642", accent: "#59F6CE")` mixes two colors. Normalized pixel coordinates u and v start at the top left. Supports numeric variables, + - * /, abs, min, max, math.pi(), math.sin, math.cos, math.sqrt, math.lerp and math.atan2. Preset props kind, speed and intensity cannot be combined with field.
- `onza video app.oz --out clip.mp4` runs trusted local code with one unconditional Canvas or Landscape in the root view. Renders initial state without controls. Optional `--audio track.mp3` uses a local audio track, trimmed or padded with silence to match the drawing and encoded as AAC. Silent by default. Requires Node, FFmpeg with libx264, and `npm install --prefix target/render --no-save @napi-rs/canvas@0.1.100`. Never overwrites existing files.
- Animation and drawing (11). Wrap UI in `Motion(effect: "rise", duration: 520, delay: 0, paused: false) { ... }`. Entries are `fade`, `rise`, `slide`, `pop`, `flip`, `bounce` and `spring`. Cycles are `float`, `drift`, `sway`, `spin`, `breathe` and `twinkle`. Use milliseconds and change `key` to replay. `amount` controls distance, angle or scale percentage. System reduced motion takes priority.
- `Landscape(sky: "aurora", terrain: "fjord", wind: 42, paused: false, alt: "Northern lights")` is an animated 16:9 scene. Pick sky aurora/night/dawn, terrain fjord/islands/open, wind and intensity 0..100, speed 0..300 percent, seed 0..65535, village Bool. Optional time 0..20000 pins a frame in ms. Omit time for playback. Web and macOS use Canvas, Expo uses a local WebView. No child nodes.
- `Solid(kind: "crystal", speed: 18, particles: 72, paused: false, alt: "Crystal")` projects a draggable 3D solid with inertia. Choose `crystal`, `cube`, `diamond` or `torus`. Speed is -180 to 180 degrees per second. Particles range from 0 to 160. Use `Motion(effect: "flip", key: screen)` for keyed screen transitions.
- `Scene(width: 100, height: 100, alt: "Triangle") { Shape(path: "M50 5L95 95H5Z", fill: "#65F6D2") }`. Layers paint in order. Group paths in a Motion inside a Scene to animate them together. Shape accepts a vertical gradient via `end`, `stroke`, `weight` and `opacity` from 0 to 100. Use #RRGGBB or none for colors.
- Client helpers: `ui.navigate`, `ui.back`, `ui.copy`, `ui.set_token`, `ui.clear_token`, `ui.get_token`, `ui.toast`, `ui.focus`, `ui.celebrate`, `ui.pulse`, `ui.burst`, `storage.get/set/remove`, `device.haptics.impact`, `device.camera.capture`, `device.gps.current`, `device.biometrics.authenticate`, `device.push.request_permission`.

FileUpload picks one document and posts multipart data to `/_aether/upload`. The callback receives a relative server path like `/_aether/files/...`. Both handlers take String. Cancellation calls neither handler. The sample endpoint is public. Use test files up to 5 MiB.

## CLI & MCP
Prefer relative imports such as `import "./src/models"`. Import resolution tries the source file’s own extension first.
From the project root, use `onza help --json` for commands, options and examples. Inspect allowed UI properties with `onza help ui Button --json`. Project commands take an optional `[file.oz]`. Explicit files override `onza.json` and the local `app.oz` fallback. Use `onza help build --es` for Spanish help.
- Create and run with `onza new hello`, `cd hello`, `onza dev` for apps, `onza run` for console projects. One name creates a fullstack app. Choose a template with `onza new api catalog` or `onza new catalog --template api`.
- Templates: fullstack (notes), simple (shared list), endpoint (GET /hello and a test), api (REST + SQLite), web (static), mobile (Expo), edge (Fetch handler), worker (local SQLite queue), minimal (one UI file), animation (Canvas to HTML), console (terminal), routines (bounded tasks, try `onza new routines demo`), package (library). Use `onza new --list --json` for examples and `onza new web demo --dry-run --json` to preview files.
- `onza build` uses the optional app manifest `target` (fallback all = server, web and mobile). An explicit file skips manifest defaults. Use `--target` to override the destination. For libraries run `onza pkg pack`.
- Export a single local UI page to a portable `dist/html/index.html` with `onza build --target html --minify`. Scripts and CSS are embedded. Use only local drawing or data URLs for images.
- For a local UI-only page on macOS use `onza build --target desktop` then `bash dist/desktop/build.sh`. Services, external modules and multi-page routing require another target.
- Offline library registry: `onza pkg publish utils --registry registry` and `onza add utils --registry registry --version 0.1.0`. Dependencies must come from the same registry and are pinned by version and integrity. Verify the entire graph with `onza pkg audit --locked` before building.
- For Expo, build, then run `npm install`, `npm run typecheck` and `npm start` in `dist/mobile`. Use Expo Go for SDK 52. Set `EXPO_PUBLIC_ONZA_API_URL` before starting Expo for a physical device or a custom server port. Never put secrets in public variables.
- Every check is always on: numeric narrowing (an `Int` never takes a `Float`), list and map literals of one type, and callback parameter types. Division of two numbers yields Float. Use floor, ceil or round to choose an Int deliberately. `--strict` (MCP `strict: true`) is still accepted and changes nothing.
- Modular references: `onza spec --core` (language only), `--fullstack` (rules + services + DB + UI views without animation/video/CLI), `--service` (rules + services + backend APIs), or `--ui` (views + UI primitives + themes + animation). MCP `onza_spec` accepts `section: "core"|"fullstack"|"service"|"ui"|"full"` (or `core: true`). Inspect exact prop types & allowed tokens with `onza help ui Button --json` or MCP `onza_ui`.
- Inspect with `onza context [--json]`, `outline --json` and `check --json`. Review diagnostics before `fix --json` or `fmt --write`, which edit files. Verify with `test --json` and `build --target all|web|server|mobile|edge|console|desktop [--minify]`.
- Use `onza schema --model Note` (MCP `onza_schema`), `openapi`, `migrate [--from old.oz] [--dialect sqlite|postgres|mysql|mariadb|mongo] [--out path] [--json]` or `onza sdk --lang ts|python`.
- Extend a project with `onza generate crud Product --dry-run` (also model, service, view). Run again without --dry-run to add a new file and its import. Check, test, then build with `onza verify --minify`.
- For MCP clients start `onza mcp` in a workspace. Use onza_examples, onza_ui, onza_plan, onza_new, onza_generate and onza_verify. Pass es: true to onza_examples, onza_plan and onza_new for Spanish guides and localized mobile and fullstack screens. Pass dir for an existing project, file for single-file tools. Review suggested fixes before calling onza_fix.
- Packages support `add <pkg> --path dir` or `--git url`, `install` and `pkg audit|pack`. Use `onza pkg audit --locked --json` or `onza_pkg_audit` with `locked: true` to check installed direct dependencies against onza.lock without rewriting it. Other tools include `doctor`, `bench`, `deploy` (local files), `lsp` and `mcp` (23 tools). Preview package contents without writing with `onza pkg pack --dry-run --json` or `onza_pkg_preview`.
"##
}

fn onza_icon() -> String {
  r##"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20role%3D%22img%22%20aria-label%3D%22Onza%22%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22onza-gold-d%22%20x1%3D%2218%25%22%20y1%3D%228%25%22%20x2%3D%2282%25%22%20y2%3D%2296%25%22%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23FFE082%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%2248%25%22%20stop-color%3D%22%23F59E0B%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23D97706%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22onza-badge-d%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23191F2C%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230B0D12%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%20%20%3Crect%20x%3D%2210%22%20y%3D%2210%22%20width%3D%22236%22%20height%3D%22236%22%20rx%3D%2254%22%20fill%3D%22url(%23onza-badge-d)%22%20stroke%3D%22%23F59E0B%22%20stroke-opacity%3D%220.4%22%20stroke-width%3D%223.5%22%2F%3E%0A%20%20%3Cg%20transform%3D%22translate(0%203)%22%3E%0A%20%20%20%20%3Cpath%20fill%3D%22url(%23onza-gold-d)%22%20d%3D%22M%2092%2063%20L%20128%2056%20L%20164%2063%20L%20180%2043%20Q%20193%2040%20200%2053%20L%20207%2083%20L%20217%20115%20L%20202%20146%20L%20185%20158%20L%20171%20186%20L%20148%20206%20Q%20128%20215%20108%20206%20L%2085%20186%20L%2071%20158%20L%2054%20146%20L%2039%20115%20L%2049%2083%20L%2056%2053%20Q%2063%2040%2076%2043%20Z%22%2F%3E%0A%20%20%20%20%3Cpath%20fill%3D%22%23FFF4CC%22%20opacity%3D%220.34%22%20d%3D%22M%20116%20106%20L%20140%20106%20L%20135%20148%20L%20121%20148%20Z%22%2F%3E%0A%20%20%20%20%3Cpath%20fill%3D%22%230B0D12%22%20d%3D%22M%2064%2058%20L%2081%2056%20L%2074%2078%20Z%22%2F%3E%0A%20%20%20%20%3Cpath%20fill%3D%22%230B0D12%22%20d%3D%22M%20192%2058%20L%20175%2056%20L%20182%2078%20Z%22%2F%3E%0A%20%20%20%20%3Cpath%20fill%3D%22%230B0D12%22%20d%3D%22M%20128%2067%20L%20135%2084%20L%20128%2097%20L%20121%2084%20Z%22%2F%3E%0A%20%20%20%20%3Cpath%20fill%3D%22%230B0D12%22%20d%3D%22M%20100%2073%20L%20110%2078%20L%20105%2095%20L%2095%2090%20Z%22%2F%3E%0A%20%20%20%20%3Cpath%20fill%3D%22%230B0D12%22%20d%3D%22M%20156%2073%20L%20146%2078%20L%20151%2095%20L%20161%2090%20Z%22%2F%3E%0A%20%20%20%20%3Cpath%20fill%3D%22%230B0D12%22%20d%3D%22M%2059%20109%20L%20109%20119%20L%2099%20135%20L%2067%20127%20Z%22%2F%3E%0A%20%20%20%20%3Cpath%20fill%3D%22%230B0D12%22%20d%3D%22M%20197%20109%20L%20147%20119%20L%20157%20135%20L%20189%20127%20Z%22%2F%3E%0A%20%20%20%20%3Cpath%20fill%3D%22%23FFFDF5%22%20d%3D%22M%2069%20115%20L%20102%20122%20L%2094%20129%20L%2073%20123%20Z%22%2F%3E%0A%20%20%20%20%3Cpath%20fill%3D%22%23FFFDF5%22%20d%3D%22M%20187%20115%20L%20154%20122%20L%20162%20129%20L%20183%20123%20Z%22%2F%3E%0A%20%20%20%20%3Cpath%20fill%3D%22%230B0D12%22%20d%3D%22M%2058%20139%20L%2092%20147%20L%2083%20156%20L%2067%20148%20Z%22%2F%3E%0A%20%20%20%20%3Cpath%20fill%3D%22%230B0D12%22%20d%3D%22M%20198%20139%20L%20164%20147%20L%20173%20156%20L%20189%20148%20Z%22%2F%3E%0A%20%20%20%20%3Cpath%20fill%3D%22%230B0D12%22%20d%3D%22M%20107%20151%20L%20149%20151%20L%20139%20168%20L%20128%20173%20L%20117%20168%20Z%22%2F%3E%0A%20%20%20%20%3Cpath%20fill%3D%22%230B0D12%22%20d%3D%22M%20124%20170%20L%20132%20170%20L%20132%20183%20L%20155%20191%20L%20150%20198%20L%20128%20189%20L%20106%20198%20L%20101%20191%20L%20124%20183%20Z%22%2F%3E%0A%20%20%3C%2Fg%3E%0A%3C%2Fsvg%3E%0A"##
}

fn start_commands() -> String {
  r#"onza new notes
cd notes
onza dev"#
}

fn first_app_es() -> DocSection {
  DocSection(
    id: "sec-overview",
    slug: "overview",
    num: "01",
    title: "Tu primera app",
    eyebrow: "PRIMEROS PASOS",
    lead: "Crea una app de notas con API, web y móvil. Su código vive en archivos .oz y se comparte entre las tres plataformas.",
    snippet_title: "1. Ejecuta en tu terminal",
    snippet_lang: "sh",
    snippet_code: r#"onza new notas --es
cd notas
onza dev"#,
    callout: "Necesitas Onza y Bun o Node.js con SQLite. Comprueba tu instalación con onza doctor.",
    highlights: [
      "Abre http://localhost:3000 y crea una nota.",
      "En src/views.oz, cambia el texto del primer Heading a Mis notas y guarda."
    ]
  )
}

fn all_sections() -> List<DocSection> {
  [
    DocSection(
      id: "sec-overview",
      slug: "overview",
      num: "01",
      title: "Your first app",
      eyebrow: "GET STARTED",
      lead: "Build a notes app with a working API. Save a note, then change the screen and watch it update.",
      snippet_title: "1. Run in your terminal",
      snippet_lang: "sh",
      snippet_code: start_commands(),
      callout: "You need Onza and either Bun or Node.js. Check your setup with onza doctor.",
      highlights: [
        "Open http://localhost:3000 and create a note.",
        "In src/views.oz, change the heading to My notes and save."
      ]
    ),
    DocSection(
      id: "sec-store",
      slug: "store",
      num: "02",
      title: "Build an API",
      eyebrow: "WALKTHROUGH",
      lead: "Create a SQLite store, generate a product resource and request the list of products from a second terminal.",
      snippet_title: "1. Run in a fresh workspace",
      snippet_lang: "sh",
      snippet_code: r#"onza new api shop
cd shop
onza generate crud Product --dry-run
onza generate crud Product
onza verify --minify
onza dev"#,
      callout: "Review the proposed source and import in the dry run. The next command writes the changes. Choose a new project folder.",
      highlights: [
        "2. Expect four passing tests. Inspect src/product.oz and its import in app.oz.",
        "3. Visit http://localhost:3000/_onza/docs. The sample routes are public. Add access control before sharing the API."
      ]
    ),
    DocSection(
      id: "sec-syntax",
      slug: "syntax",
      num: "03",
      title: "Language basics",
      eyebrow: "03 · CORE LANGUAGE",
      lead: "One canonical syntax built for local reasoning: immutable by default, zero function coloring (no async/await), no null/undefined, exhaustive match, raw strings, map literals, inclusive ranges, and a unified snake_case standard library.",
      snippet_title: "syntax.oz · Enums, pattern matching, ranges and maps",
      snippet_lang: "oz",
      snippet_code: r##"enum OrderStatus { Pending, Paid, Cancelled(String) }

fn describe(s: OrderStatus) -> String {
  match s {
    OrderStatus.Pending => "Waiting for payment"
    OrderStatus.Paid => "Confirmed"
    OrderStatus.Cancelled(reason) => "Cancelled: {reason}"
  }
}

fn summarize(nums: List<Int>) -> Map<String, Int> {
  let raw_json = r#"{"ok": true, "mode": "raw"}"#
  let mut acc = 0
  for n in 1..=5 { acc += n }
  let unique_sum = nums.unique().sum()
  { "range_sum": acc, "unique_sum": unique_sum, "len": raw_json.len() }
}

test "describe an order" {
  assert describe(OrderStatus.Paid) == "Confirmed"
}"##,
      callout: "Zero function coloring: never write `async` or `await`. The compiler computes transitive async graphs automatically and rejects async calls inside `derived`, `render`, and `db.transaction` (E0304-E0306).",
      highlights: [
        "let (immutable, E0115 on mutation) vs let mut — const/var/===/::/null auto-healed by onza fix",
        "Option<T> (some(x)/None) & Result<T, E> (ok(x)/err(e)) with exhaustive match (E0120), if let, ? and .ok_or()",
        r##"Raw strings r"..." / r#"..."#, map literals { "k": v } / {:}, ranges 0..n & 0..=n, while/break/continue"##,
        "Unified snake_case stdlib: .is_empty, .first, .last, .find (Option), .reduce, .flat_map, .sum, .unique, .parse_int, .unwrap_or"
      ]
    ),
    DocSection(
      id: "sec-models",
      slug: "models",
      num: "04",
      title: "Models & SQLite",
      eyebrow: "04 · RELATIONAL DATA LAYER",
      lead: "Every model compiles into its own typed SQLite WAL table with automatic schema evolution, declarative @index / @unique constraints, @ref Foreign Keys enforced on both SQLite and JSON fallback, rich parameterized queries, and ACID transactions.",
      snippet_title: "models.oz · @ref(Model, cascade|restrict|set_null), @unique, @index, db.patch & ACID tx",
      snippet_lang: "oz",
      snippet_code: r#"model Product {
  id: String
  @unique slug: String
  @index category: String = "General"
  price_cents: Int where price_cents > 0
  stock: Int = 0
}

model Review {
  id: String
  @ref(Product, cascade) @index product_id: String
  rating: Int where rating >= 1 && rating <= 5
  comment: String = ""
}

service Inventory {
  fn buy(product_id: String, qty: Int) -> Result<Product, String> uses [db.read, db.write] {
    db.transaction(() => {
      let p = db.find("Product", product_id).ok_or("Product not found")?
      if qty < 1 { return err("Quantity must be positive") }
      if p.stock < qty { return err("Out of stock") }
      let next = db.patch("Product", product_id, stock: p.stock - qty).ok_or("Update failed")?
      ok(next)
    })
  }
}"#,
      callout: "Relational integrity everywhere: `@ref(Target[, restrict|cascade|set_null])` emits `REFERENCES` with `PRAGMA foreign_keys = ON` in SQLite AND mirrors identical cascade/restrict/set_null rules in the JSON fallback store.",
      highlights: [
        "Queries: db.all, db.find (Option), db.exists (Bool), db.where / db.first / db.count",
        "Typed SQL filters: exact, _gt, _gte, _lt, _lte, _ne, _contains, _in + order_by, limit, offset",
        "Mutations: db.insert (strict), db.upsert, db.update, partial db.patch, db.delete, db.delete_where",
        r"ACID db.transaction(() => { ... }): BEGIN IMMEDIATE + nested SAVEPOINTs, rolls back on Err or ?"
      ]
    ),
    DocSection(
      id: "sec-api",
      slug: "api",
      num: "05",
      title: "APIs & scheduled jobs",
      eyebrow: "05 · PRODUCTION API ENGINE",
      lead: "Use annotations to expose an HTTP endpoint, handle a webhook or schedule a task — with automatic OpenAPI 3.1.0, interactive /_aether/docs, @cache, @rate_limit, Gzip, and ETag 304.",
      snippet_title: "api.oz · GET /hello, a catalog and scheduled jobs",
      snippet_lang: "oz",
      snippet_code: r#"service Saludos {
  @get "/hello"
  fn saludar() -> String {
    "Hello, world!"
  }
}

test "devuelve el saludo" {
  assert Saludos.saludar() == "Hello, world!"
}

model Product {
  id: String
  @index category: String
  price_cents: Int
}

service Catalog {
  @get "/api/products"
  @cache 30
  @rate_limit 120
  fn list(category: String) -> Result<List<Product>, String> uses [db.read] {
    ok(db.where("Product", category: category, order_by: "-price_cents", limit: 50))
  }

  @every 60
  fn heartbeat() uses [db.read, log] { log.info("Alive") }

  @cron "0 9 * * *"
  fn daily_summary() uses [db.read, log] { log.info("Daily report sent") }
}"#,
      callout: "Every Onza server automatically serves pre-gzipped `GET /_aether/openapi.json` (ETag 304), zero-dep interactive `GET /_aether/docs`, `GET /_aether/health`, security headers (`nosniff`, `DENY`), and optional `AETHER_LOG=json`.",
      highlights: [
        "Save the sample as api.oz, run onza dev api.oz and open http://localhost:3000/hello. GET returns the greeting as a JSON string.",
        "@get, @post, @put, @patch, @delete with :params, query strings, raw body: String & decoded JSON models",
        "@cache N caches GET responses (X-Onza-Cache: HIT|MISS) and auto-invalidates on any DB write",
        "@rate_limit N enforces per-IP 60s sliding windows (429 + Retry-After + X-RateLimit-* headers)",
        "@every N and 5-field @cron \"m h dom mon dow\" validated at compile time (E0102, E0139, E0301)"
      ]
    ),
    DocSection(
      id: "sec-effects",
      slug: "effects",
      num: "06",
      title: "Effects & permissions",
      eyebrow: "06 · CAPABILITY SECURITY & INTEROP",
      lead: "Every side effect is explicit in `uses [...]`. The compiler enforces strict Server/Web/Mobile security boundaries at compile time and strips server-only code from client bundles automatically.",
      snippet_title: "interop.oz · Service permissions, accounts and external data",
      snippet_lang: "oz",
      snippet_code: r#"model User {
  id: String
  @unique email: String
  pass_hash: String
  role: String
}

model Rate {
  id: String
  amount: Float
}

service Accounts {
  fn register(email: String, pass: String) -> Result<String, String> uses [db.write, secrets] {
    let hash = auth.hash_password(pass) // scryptSync + random salt
    db.insert("User", User(id: uid(), email: email, pass_hash: hash, role: "user"))
    ok(auth.issue_token(email, "user"))
  }

  fn sync_rates() -> Result<Rate, String> uses [env, net, fs.write] {
    let key = env.require("RATES_API_KEY")?
    let body = net.get("https://api.example.com/rate", headers: { "Authorization": "Bearer {key}" })?
    fs.write_text("rates.json", body)? // strictly sandboxed in .onza-data/files/
    json.decode("Rate", body)
  }
}"#,
      callout: "Forgetting any capability triggers `E0201` with a deterministic autofix (`onza fix`). Server effects inside `view` raise `E0301`; client effects inside `service` raise `E0302`.",
      highlights: [
        "Server-only: db.read, db.write, fs.read, fs.write, env, secrets, auth.user (401), auth.admin (403)",
        "Client-only: ui, storage.local | Mobile-only: device.camera/gps/haptics/push/biometrics",
        "Universal: net (blocked & mockable via net.mock in tests), time, rand, log",
        "Server http.* helpers: http.header(name)->Option, http.method(), http.path(), http.ip()"
      ]
    ),
    DocSection(
      id: "sec-ui",
      slug: "ui",
      num: "07",
      title: "Web & mobile UI",
      eyebrow: "07 · REACTIVE WEB + EXPO MOBILE",
      lead: "Use onza help ui Button to check property names. Write UI once in `view` with 46 compile-time-checked primitives (including native syntax-highlighted `CodeBlock` and `ui.copy`), typed layout tokens, stateful components with `Slot()`, SPA/Mobile Router, real-time `on_live` SSE, and first-class React Native / Expo output.",
      snippet_title: "ui.oz · Theme docs, Slot(), on_live SSE, Tabs, Table, CodeBlock & Mobile device.*",
      snippet_lang: "oz",
      snippet_code: r#"model Order {
  id: String
}

service Orders {
  fn list() -> Result<List<Order>, String> uses [db.read] {
    ok(db.all("Order"))
  }
}

view DocsCard(title: String) uses [ui] {
  render {
    Card(padding: 18, radius: "lg") {
      Column(gap: 10) {
        Subheading(title)
        Slot()
      }
    }
  }
}

view OpsBoard() uses [ui, net, device.haptics] {
  state tab: String = "Overview"
  state orders: List<Order> = []
  on_mount { reload() }
  on_live [Order] { reload() } // Transaction-safe GET /_aether/events SSE

  fn reload() uses [net] {
    match Orders.list() { Ok(xs) => { orders = xs } Err(_) => {} }
  }
  fn copy_cmd() uses [ui, device.haptics] {
    device.haptics.impact("medium")
    ui.copy("onza dev")
    ui.toast("Copied CLI command!")
  }

  render {
    Page(title: "Operations", theme: "docs") {
      Column(gap: 16, width: "lg") {
        Tabs(items: ["Overview", "Orders"], active: tab, on_change: (t) => { tab = t })
        CodeBlock(title: "terminal", lang: "sh", code: "onza dev")
        DocsCard(title: tab) {
          Text("Orders: {orders.len()}")
        }
        Button(label: "Copy & Haptic Ping", on_click: copy_cmd)
      }
    }
  }
}
route "/" -> OpsBoard"#,
      callout: "Every UI tag, prop, route param (`E0132`), and layout token (`width`, `grow`, `radius`, `tone`, `hide_on` -> `E0137`) is statically verified with did-you-mean autofixes. Mobile builds auto-generate `App.tsx`, `package.json`, and `app.json`.",
      highlights: [
        "Layout (8): Page (focus|store|dark|docs), Column, Row, Grid, Split, Card, Divider, Slot",
        "Display (20): Chart, Accordion, CodeBlock, Heading, Subheading, Text, Badge, Stat, ProgressBar, Banner, EmptyState, Image, Price, SpecRow, Link, Spinner, Avatar, Table, Splash, Modal",
        "Canvas (6) computes drawing layers per frame. Start with onza new animation moon and export a local page with onza verify.",
        "Motion (5) includes Motion, Scene, Shape, Solid and Landscape. Try examples/norte/app.oz.",
        "Controls (7): FileUpload, Input(kind:), Textarea, Select, Button, Checkbox, Tabs",
        "Client/Mobile runtime: ui.copy/toast/navigate/back/celebrate/pulse/burst, storage.*, device.*"
      ]
    ),
    DocSection(
      id: "sec-agents",
      slug: "agents",
      num: "08",
      title: "AI agents & MCP",
      eyebrow: "08 · AUTOMATION",
      lead: "Give an agent the language rules, a project summary and machine-readable feedback for each edit.",
      snippet_title: "From the project folder",
      snippet_lang: "sh",
      snippet_code: r#"onza help --json
onza spec
onza context --json
onza check --json
onza test --json"#,
      callout: "Use onza mcp for tools over stdio. The table below comes from the server’s tools/list response.",
      highlights: [
        "onza_context reports files, routes, services, views and diagnostics.",
        "Review the proposed changes before running onza fix. It edits source files.",
        "Use onza_schema to export a model and the types it references.",
        "Use onza_migrate with a previous entry to check an incremental migration."
      ]
    ),
    DocSection(
      id: "sec-cli",
      slug: "cli",
      num: "09",
      title: "Commands & errors",
      eyebrow: "09 · COMMAND LINE",
      lead: "Start in the folder with onza.json. Onza reads its entry file. Without a manifest it looks for app.oz. Pass a file explicitly to use a different one.",
      snippet_title: "Check, test and build your app",
      snippet_lang: "sh",
      snippet_code: r#"onza verify --minify
onza help generate"#,
      callout: "Try onza help --es for Spanish help, or add --help to any command for an example.",
      highlights: [
        "onza dev starts the app. Use onza dev --port 4000 if port 3000 is busy.",
        "onza build uses the project target. Without one it builds web, server and mobile. Use --target to override it.",
        "onza test prints each test by name. Add --json for automation.",
        "onza help ui Button lists the property names you can use on a button."
      ]
    ),
    DocSection(
      id: "sec-releases",
      slug: "releases",
      num: "10",
      title: "Release history",
      eyebrow: "10 · CHANGELOG",
      lead: "Review changes to the language, compiler and runtimes by release.",
      snippet_title: "Check your installed compiler",
      snippet_lang: "sh",
      snippet_code: r#"onza --version
onza doctor
onza help"#,
      callout: "This is the development reference. Check the help from your installed binary before using new options.",
      highlights: [
        "v1.7.0: First-class `impl` methods on models & enums, `onza repl`, `onza test --filter/--watch`, full C11 parity (`db.sql`/`db.exec`, `@worker`/`@every`/`queue.*`, `net.get`/`net.post`, uploads), and Pro LSP (References, Rename, Inlay Hints).",
        "v1.6.0: Jaguar brand identity, `.oz`/`.onza`, `onza.json`, `/_onza/*` routes, complete Web/Mobile/API/Middleware guides, and `bujosa/onza-vscode`.",
        "Use `.oz` for new projects; run `onza bench` in your project folder to measure compile time and bundle sizes."
      ]
    ),
    DocSection(
      id: "sec-packages",
      slug: "packages",
      num: "11",
      title: "Packages & migrations",
      eyebrow: "11 · SHARING CODE",
      lead: "Create a local package, add it to a notes app, then generate SQL from the app’s models.",
      snippet_title: "Run in an empty folder",
      snippet_lang: "sh",
      snippet_code: r#"onza new package utils
onza new notes
cd notes
onza add utils --path ../utils
onza pkg audit
onza check
onza migrate --out migrations/"#,
      callout: "The package template exports slugify and clamp from src/lib.oz. Add import \"utils\" to app.oz to use both functions.",
      highlights: [
        "The default package declares no capabilities. E0309 flags a use outside its declared permissions.",
        "onza install restores dependencies from the manifest and onza.lock.",
        "onza pkg pack creates an archive. Run it inside the package folder.",
        "Use onza migrate --from old.oz --json for a change plan. Review any blockers before applying SQL."
      ]
    ),
    DocSection(
      id: "sec-playground",
      slug: "playground",
      num: "12",
      title: "Playground",
      eyebrow: "12 · INTERACTIVE COMPILER",
      lead: "Try a sample or paste your own Onza code. The compiler checks your source without running the app.",
      snippet_title: r"v1_features.oz · optimistic { ... }, on_channel WebSockets, realtime.* & --target edge",
      snippet_lang: "oz",
      snippet_code: r#"service Chat {
  @post "/api/chat"
  fn send(room: String, text: String) -> Result<Bool, String> uses [net] {
    ok(realtime.publish(room, text))
  }
}

view LiveRoom() uses [ui, net] {
  state msgs: List<String> = []
  state draft: String = ""

  on_channel "lobby" (msg: String) { msgs.push(msg) }

  fn post() uses [ui, net] {
    let text = draft
    let res = optimistic {
      msgs.push(text)
      draft = ""
      Chat.send("lobby", text)
    }
    match res {
      Ok(_) => {}
      Err(e) => { ui.toast(e) } // Auto-rolled back `msgs` & `draft` on Err!
    }
  }

  render {
    Page(title: "Live Room", theme: "docs") {
      Column(gap: 10) {
        Input(value: bind draft, placeholder: "Say hi...", on_submit: post)
        for m in msgs { Text(m) }
      }
    }
  }
}"#,
      callout: "Compile any Onza service to Cloudflare Workers / Deno Deploy / Vercel Edge with `onza build app.oz --target edge --out dist --minify` (0 `node:*` imports!), pack VS Code `.vsix` via `bash scripts/pack-vsix.sh`, or install globally via `bash install.sh`.",
      highlights: [
        r"optimistic { ... } updates local state while waiting for a result and rolls back changes on Err.",
        "Bidirectional RFC 6455 WebSockets on Node 24 & native Bun.serve on Bun (/_onza/ws + realtime.* + on_channel)",
        "Web-Standard Edge Worker target (--target edge -> worker.mjs + wrangler.toml, 0 node:* imports)",
        "The playground invokes the compiler through an Onza extern function."
      ]
    ),
    DocSection(
      id: "sec-middleware",
      slug: "middleware",
      num: "13",
      title: "Middleware & modules",
      eyebrow: "13 · HTTP PIPELINE & FOLDER BARRELS",
      lead: "Organize large apps into models/, middleware/, services/, and views/ folders and compose declarative @before, @after, @middleware, @use, and @on_error hooks across Server, Edge, and Native C11.",
      snippet_title: "middleware.oz · @before, @after, @middleware, @use, @on_error & typed http.ctx",
      snippet_lang: "oz",
      snippet_code: r#"model ApiError {
  status: Int
  error: String
  path: String
}

@before "/api/*"
fn attach_tenant() {
  let tenant = http.header("x-tenant").unwrap_or("public")
  http.set_ctx("tenant", tenant)
  http.set_response_header("X-Powered-By", "Onza")
}

@middleware
fn require_api_key() -> Result<Bool, String> {
  match http.header("x-api-key") {
    some(key) => if key == "onza-secret" {
      http.set_ctx("actor", "client")
      ok(true)
    } else {
      err("401: Invalid API key")
    }
    none => err("401: Missing x-api-key header")
  }
}

@after "/api/*"
fn stamp_status(status: Int) {
  http.set_response_header("X-Onza-Status", "{status}")
}

@on_error
fn format_error(status: Int, message: String, path: String) -> ApiError {
  ApiError(status: status, error: message, path: path)
}

@use(require_api_key)
service Admin {
  @get "/api/admin/whoami"
  fn whoami() -> String {
    let tenant = http.ctx("tenant").unwrap_or("public")
    let actor = http.ctx("actor").unwrap_or("guest")
    "{actor}@{tenant}"
  }
}

test "middleware attaches tenant and enforces API key" {
  http.set_header("x-tenant", "jaguar")
  attach_tenant()
  assert require_api_key().is_err()
  http.set_header("x-api-key", "onza-secret")
  assert require_api_key().is_ok()
  assert Admin.whoami() == "client@jaguar"
}"#,
      callout: "Split larger apps into folder barrels (`import \"./models\"`, `import \"./middleware\" as mw`, `import \"./services\"`). Read the full guide in guides/10-middleware-and-modules.md.",
      highlights: [
        "Folder barrels auto-resolve index.oz, mod.oz, or lib.oz with clean extensionless imports",
        "@before / @after path filters and reusable @middleware + @use(...) stacks eliminate next() bugs",
        "Request-scoped arena-backed http.set_ctx / http.ctx, http.set_response_header, and http.set_cookie",
        "Identical middleware semantics on Node/Bun Server, Cloudflare Edge, and single-binary Native C11 (--target c)"
      ]
    ),
    DocSection(
      id: "sec-mobile",
      slug: "mobile",
      num: "14",
      title: "Mobile apps (iOS & Android)",
      eyebrow: "14 · REACT NATIVE & EXPO SDK 52",
      lead: "Compile the exact same .oz models, services, and reactive views into a typed Expo SDK 52 React Native app for iOS and Android with native haptics, camera, GPS, biometrics, and file uploads.",
      snippet_title: "mobile.oz · Shared models, Tabs, device.haptics & Expo SDK 52",
      snippet_lang: "oz",
      snippet_code: r#"model Habit {
  id: String
  name: String
  streak: Int = 0
}

service Habits {
  @get "/api/habits"
  fn list() -> List<Habit> uses [db.read] {
    db.all("Habit")
  }

  @post "/api/habits"
  fn create(name: String) -> Result<Habit, String> uses [db.write] {
    ok(db.insert("Habit", Habit(id: uid(), name: name.trim(), streak: 1)))
  }
}

view HabitApp() uses [ui, net, device.haptics] {
  state items: List<Habit> = []
  state name: String = ""

  fn reload() uses [net] {
    items = Habits.list()
  }

  fn add() uses [ui, net, device.haptics] {
    match Habits.create(name) {
      Ok(_) => {
        name = ""
        device.haptics.impact("medium")
        ui.toast("Saved!")
        reload()
      }
      Err(e) => { ui.toast(e) }
    }
  }

  on_mount { reload() }

  render {
    Page(title: "Habits", theme: "focus") {
      Column(gap: 12) {
        Heading("Daily Habits ({items.len()})")
        Row(gap: 8, align: "end") {
          Input(value: bind name, label: "Habit", placeholder: "Run 5km", grow: true, on_submit: add)
          Button(label: "Add", variant: "primary", on_click: add)
        }
        for h in items {
          Card(key: h.id, padding: 12) {
            Row(justify: "between", align: "center") {
              Text(h.name)
              Badge("{h.streak}d", tone: "accent")
            }
          }
        }
      }
    }
  }
}

route "/" -> HabitApp"#,
      callout: "Run `onza new mobile tracker && cd tracker && onza build --target mobile`, then inside `dist/mobile` run `npm install && npm run typecheck && npm start`. Set `EXPO_PUBLIC_ONZA_API_URL` for physical devices (see guides/08-mobile-apps.md).",
      highlights: [
        "Emits ready-to-run Expo SDK 52 TypeScript app (App.tsx, onza-runtime.js, package.json, app.json, tsconfig.json)",
        "Compile-time mobile capabilities: device.haptics, device.camera, device.gps, device.biometrics, device.push",
        "Automatic Bearer token persistence (ui.set_token) and typed RPC/REST calls to your Onza backend",
        "Zero-bloat packaging: expo-document-picker is only added when a view renders FileUpload"
      ]
    ),
    DocSection(
      id: "sec-native",
      slug: "native",
      num: "15",
      title: "Native C11, WASM & Multi-DB",
      eyebrow: "15 · ULTRA-FAST BACKENDS & DEPLOY",
      lead: "Compile one .oz service to a 68 KB–250 KB native C11 binary (6.9 ms warm boot, 35k–308k req/s), zero-toolchain machine code (--target bin), 375 B WebAssembly (--target wasm), or pooled PostgreSQL, MariaDB, and MongoDB.",
      snippet_title: "native_api.oz · Typed raw SQL, @cache, @timestamps & multi-DB contracts",
      snippet_lang: "oz",
      snippet_code: r#"@timestamps
model CatalogItem {
  id: String
  @unique sku: String
  title: String
  price_cents: Int where price_cents >= 0
}

service Catalog {
  @cache 30
  @get "/api/catalog"
  fn list() -> List<CatalogItem> uses [db.read] {
    db.sql("CatalogItem", "SELECT * FROM CatalogItem WHERE price_cents >= ? ORDER BY price_cents ASC", [0])
  }

  @post "/api/catalog"
  fn add(sku: String, title: String, price_cents: Int) -> Result<CatalogItem, String> uses [db.write] {
    ok(db.insert("CatalogItem", CatalogItem(id: uid(), sku: sku, title: title, price_cents: price_cents)))
  }
}

test "catalog raw SQL and insert" {
  let item = Catalog.add("OZ-01", "Jaguar Mug", 2400).unwrap()
  assert item.sku == "OZ-01"
  assert Catalog.list().len() == 1
}"#,
      callout: "Build a single native binary with `onza build app.oz --target c --minify` or a ~10 MB Alpine container with `onza deploy app.oz --native --out deploy`. Switch SQLite WAL to pooled PostgreSQL at runtime via `ONZA_POSTGRES_URL` + `ONZA_PG_POOL=16` (see guides/09-apis-and-databases.md).",
      highlights: [
        "Native C11 (--target c): kqueue/epoll + SO_REUSEPORT, lock-free SQLITE_OPEN_NOMUTEX WAL, 64-shard @cache, 6.9 ms warm boot, db.sql/db.exec, @worker/@every/@cron/queue.*, RFC 6455 WebSockets (on_channel/realtime.*), net.get/net.post, ai.*, and /_onza/upload + /_onza/files/:key",
        "Zero-toolchain machine code (--target bin): pure-Rust ARM64 Mach-O / ELF64 / PE32+ (~16 KB, beats Go on CPU compute)",
        "Polyglot databases: --target server (SQLite WAL + @db), --target postgres, --target mariadb, --target mongo",
        "Built-in observability: /_onza/health?deep=1&dns=localhost, /_onza/metrics, /_onza/queues, /_onza/ws/stats, X-Request-Id, Server-Timing, X-Onza-Cache, X-Onza-Render, ONZA_LOG=json"
      ]
    ),
    DocSection(
      id: "sec-traits",
      slug: "traits",
      num: "16",
      title: "Traits, impl & Polymorphism",
      eyebrow: "16 · ZERO-COST ABSTRACTIONS",
      lead: "Attach methods to models and enums with impl, define reusable behavioral contracts with trait (including default method bodies), and write generic functions constrained by <T: TraitA + TraitB> with compile-time static monomorphization across JS and Native C11.",
      snippet_title: "traits.oz · trait default methods, impl Trait for Type & multi-trait bounds",
      snippet_lang: "oz",
      snippet_code: r#"trait Printable {
  fn label(self) -> String
  fn badge(self) -> String {
    "[{self.label()}]"
  }
}

trait Billable {
  fn cents(self) -> Int
}

model Plan {
  name: String
  cents: Int
}

impl Printable for Plan {
  fn label(self) -> String { self.name }
}

impl Billable for Plan {
  fn cents(self) -> Int { self.cents }
}

fn summarize<T: Printable + Billable>(item: T) -> String {
  "{item.badge()} = {item.cents()}c"
}

test "traits and multi-bound generics" {
  let pro = Plan(name: "Pro", cents: 2900)
  assert(summarize(pro) == "[Pro] = 2900c")
}"#,
      callout: "Traits are monomorphized statically at compile time with zero runtime overhead on JS, WASM, Rust, Zig, and Native C11 (see guides/13-traits-and-abstractions.md).",
      highlights: [
        "Declare required signatures and optional default method bodies inside trait Name \{ ... \}",
        "Implement traits for models and enums via impl Trait for Type \{ ... \} (E0152-E0155 static verification)",
        "Constrain generic functions with <T: Trait> or <T: A + B>, including cross-file imported traits",
        "Full LSP support: hover signatures, document outline, go-to-definition, references, rename, and dot-completion"
      ]
    ),
    DocSection(
      id: "sec-ecosystem",
      slug: "ecosystem",
      num: "17",
      title: "Packages, Registry & Community",
      eyebrow: "17 · CAPABILITY-AUDITED ECOSYSTEM",
      lead: "Zero postinstall scripts, compile-time capability sandboxing (E0309), SHA-256 verified local and HTTP/HTTPS registries, 6 official onza-* packages, a self-hostable registry built in .oz, and full open-source community tooling.",
      snippet_title: "registry_pkg.oz · Pure capability-sandboxed library with tests",
      snippet_lang: "oz",
      snippet_code: r#"model Money {
  cents: Int
  currency: String
}

impl Money {
  fn usd(cents: Int) -> Money {
    Money(cents: cents, currency: "USD")
  }

  fn apply_discount(self, pct: Int) -> Money {
    let off = round((self.cents * pct) / 100)
    Money(cents: self.cents - off, currency: self.currency)
  }
}

test "pure money package logic" {
  let m = Money.usd(2500).apply_discount(20)
  assert(m.cents == 2000)
}"#,
      callout: "Search packages with `onza pkg search --registry packages`, inspect permissions with `onza pkg info onza-money`, install from HTTP/HTTPS with `onza add pkg --registry https://... --version 1.0.0`, and lock-audit in CI with `onza pkg audit --locked` (see guides/14-packages-and-registry.md & guides/17-community-and-v180.md).",
      highlights: [
        "6 official audited packages in packages/: onza-validate, onza-money, onza-datetime, onza-http, onza-auth (all pure []), and onza-ui ([ui])",
        "HTTP/HTTPS registries verify SHA-256 integrity digests before unpacking any archive into cache",
        "Self-hostable Onza Package Registry (apps/onza-registry/app.oz) compiles to a single native C11 binary",
        "Community-ready: CONTRIBUTING.md, SECURITY.md, ROADMAP.md, Homebrew formula, and VS Code/Cursor v1.8.0 extension"
      ]
    )
  ]
}

fn playground_preset(name: String) -> String {
  match name {
    "WebSocket Chat" => r#"service Chat {
  @post "/api/chat"
  fn send(room: String, msg: String) -> Result<Bool, String> uses [net] {
    ok(realtime.publish(room, msg))
  }
}

view Lobby() uses [ui, net] {
  state feed: List<String> = []
  on_channel "lobby" (msg: String) { feed.push(msg) }
  render { Page(title: "Chat") { for m in feed { Text(m) } } }
}
route "/" -> Lobby"#
    "AI Extract" => r##"model Ticket {
  id: String
  title: String
  severity: Int where severity >= 1 && severity <= 5
  urgent: Bool = false
}

service TriageAI {
  @post "/api/triage"
  @rate_limit 30
  fn triage(raw: String) -> Result<Ticket, String> uses [ai] {
    ai.extract("Ticket", raw, system: "Classify incident severity 1-5", model: "gpt-4o-mini")
  }
}

test "deterministic offline AI extraction" {
  ai.mock("outage", r#"{"id":"t1","title":"DB Failover","severity":5}"#)
  let t = TriageAI.triage("Production DB outage!").unwrap()
  assert t.severity == 5
  assert ai.cosine([1.0, 0.0], [1.0, 0.0]) == 1.0
}"##
    "FK + Optimistic" => r#"model Project {
  id: String
  @unique slug: String
  name: String
}

model Issue {
  id: String
  @ref(Project, cascade) @index project_id: String
  title: String
  done: Bool = false
}

service Tracker {
  @get "/api/projects/:id/issues"
  @cache 30
  fn issues(id: String) -> Result<List<Issue>, String> uses [db.read] {
    ok(db.children("Issue", "project_id", id))
  }
}"#
    _ => r#"model Task {
  id: String
  @index title: String where len(title) >= 1
  done: Bool = false
}

service Tasks {
  @get "/api/tasks"
  @cache 30
  @rate_limit 120
  fn list() -> Result<List<Task>, String> uses [db.read] {
    ok(db.all("Task"))
  }

  @post "/api/tasks"
  fn create(title: String) -> Result<Task, String> uses [db.write] {
    let t = Task(id: uid(), title: title.trim(), done: false)
    db.insert("Task", t)
    ok(t)
  }
}"#
  }
}

fn all_benchmarks() -> List<BenchmarkItem> {
  [
    BenchmarkItem(
      id: "b-web-js",
      asset: "web/app.js",
      before_label: "191.5 KB",
      after_label: "116.3 KB (-39.3%)",
      wire_label: "22.5 KB gzip",
      savings_pct: 88
    ),
    BenchmarkItem(
      id: "b-web-css",
      asset: "web/styles.css",
      before_label: "28.5 KB",
      after_label: "24.0 KB (-15.7%)",
      wire_label: "5.5 KB gzip",
      savings_pct: 81
    ),
    BenchmarkItem(
      id: "b-openapi",
      asset: "/_aether/openapi.json",
      before_label: "9.4 KB raw",
      after_label: "Pre-gzip + ETag",
      wire_label: "1.6 KB gzip (304)",
      savings_pct: 83
    ),
    BenchmarkItem(
      id: "b-mobile",
      asset: "mobile/App.tsx",
      before_label: "161.5 KB",
      after_label: "133.0 KB (-17.6%)",
      wire_label: "Tree-shaken TSX",
      savings_pct: 18
    ),
    BenchmarkItem(
      id: "b-server",
      asset: "server/server.mjs",
      before_label: "143.4 KB",
      after_label: "128.4 KB (-10.5%)",
      wire_label: "Zero-npm ESM",
      savings_pct: 11
    )
  ]
}

fn starter_commands(spanish: Bool) -> List<CliCommand> {
  [
    CliCommand(id: r##"fullstack"##, cmd: r##"src/views.oz"##, example: r##"onza new fullstack demo"##, summary: if spanish { r##"App de notas con API y SQLite"## } else { r##"Notes app with an API and SQLite"## }),
    CliCommand(id: r##"simple"##, cmd: r##"app.oz"##, example: r##"onza new simple demo"##, summary: if spanish { r##"Tareas compartidas, API y SQLite en un archivo"## } else { r##"One file for a shared task list, API and SQLite"## }),
    CliCommand(id: r##"endpoint"##, cmd: r##"app.oz"##, example: r##"onza new endpoint demo"##, summary: if spanish { r##"Hello, world! en GET /hello con una prueba"## } else { r##"Hello, world! at GET /hello with a test"## }),
    CliCommand(id: r##"api"##, cmd: r##"src/services.oz"##, example: r##"onza new api demo"##, summary: if spanish { r##"API REST con SQLite y OpenAPI"## } else { r##"REST API with SQLite and OpenAPI"## }),
    CliCommand(id: r##"web"##, cmd: r##"app.oz"##, example: r##"onza new web demo"##, summary: if spanish { r##"Web estática con lista de tareas local"## } else { r##"Static site with a local checklist"## }),
    CliCommand(id: r##"mobile"##, cmd: r##"app.oz"##, example: r##"onza new mobile demo"##, summary: if spanish { r##"App Expo sin conexión con respuesta háptica"## } else { r##"Offline Expo app with haptics"## }),
    CliCommand(id: r##"edge"##, cmd: r##"app.oz"##, example: r##"onza new edge demo"##, summary: if spanish { r##"Worker HTTP sin estado con fetch"## } else { r##"Stateless HTTP worker using fetch"## }),
    CliCommand(id: r##"worker"##, cmd: r##"app.oz"##, example: r##"onza new worker demo"##, summary: if spanish { r##"Tareas en segundo plano con cola local de SQLite"## } else { r##"Background jobs with a local SQLite queue"## }),
    CliCommand(id: r##"minimal"##, cmd: r##"app.oz"##, example: r##"onza new minimal demo"##, summary: if spanish { r##"Un archivo para aprender Onza"## } else { r##"One file to learn Onza"## }),
    CliCommand(id: r##"animation"##, cmd: r##"app.oz"##, example: r##"onza new animation demo"##, summary: if spanish { r##"Animación en un archivo HTML portátil"## } else { r##"Animated canvas with a portable HTML file"## }),
    CliCommand(id: r##"console"##, cmd: r##"app.oz"##, example: r##"onza new console demo"##, summary: if spanish { r##"Hello, world! en la terminal"## } else { r##"Hello, world! in the terminal"## }),
    CliCommand(id: r##"routines"##, cmd: r##"app.oz"##, example: r##"onza new routines demo"##, summary: if spanish { r##"Tareas concurrentes con un plazo compartido"## } else { r##"Concurrent tasks with a shared deadline"## }),
    CliCommand(id: r##"package"##, cmd: r##"src/lib.oz"##, example: r##"onza new package demo"##, summary: if spanish { r##"Biblioteca reutilizable con pruebas"## } else { r##"Reusable library with tests"## })
  ]
}

fn all_cli_commands(spanish: Bool) -> List<CliCommand> {
  [
    CliCommand(id: "new", cmd: "onza new", example: r##"onza new api catalog"##, summary: if spanish { r##"Crea una app o un paquete"## } else { r##"Create an app or package"## }),
    CliCommand(id: "run", cmd: "onza run", example: r##"onza run hola.oz"##, summary: if spanish { r##"Ejecuta un programa de consola o inicia el servidor de la app"## } else { r##"Run a console program or start the app server"## }),
    CliCommand(id: "dev", cmd: "onza dev", example: r##"onza dev --port 4000"##, summary: if spanish { r##"Inicia el servidor local con recarga automática"## } else { r##"Start a local server with live reload"## }),
    CliCommand(id: "check", cmd: "onza check", example: r##"onza check"##, summary: if spanish { r##"Busca errores sin ejecutar la app"## } else { r##"Find errors without running the app"## }),
    CliCommand(id: "test", cmd: "onza test", example: r##"onza test --filter auth"##, summary: if spanish { r##"Ejecuta las pruebas del proyecto"## } else { r##"Run the tests in your code"## }),
    CliCommand(id: "repl", cmd: "onza repl", example: r##"onza repl"##, summary: if spanish { r##"Inicia un REPL interactivo de Onza"## } else { r##"Start an interactive Onza REPL"## }),
    CliCommand(id: "build", cmd: "onza build", example: r##"onza build --target web"##, summary: if spanish { r##"Compila la app en dist/"## } else { r##"Compile your app into dist/"## }),
    CliCommand(id: "video", cmd: "onza video", example: r##"onza video app.oz --out clip.mp4"##, summary: if spanish { r##"Graba un Canvas o Landscape en MP4"## } else { r##"Render one Canvas or Landscape to MP4"## }),
    CliCommand(id: "verify", cmd: "onza verify", example: r##"onza verify --minify"##, summary: if spanish { r##"Verifica, prueba y compila el proyecto"## } else { r##"Check, test and build a project"## }),
    CliCommand(id: "doctor", cmd: "onza doctor", example: r##"onza doctor"##, summary: if spanish { r##"Comprueba si tienes Bun o Node"## } else { r##"Check local runtimes"## }),
    CliCommand(id: "generate", cmd: "onza generate", example: r##"onza generate crud Product --dry-run"##, summary: if spanish { r##"Agrega un modelo, servicio, vista o CRUD"## } else { r##"Add a model, service, view or CRUD module"## }),
    CliCommand(id: "fmt", cmd: "onza fmt", example: r##"onza fmt --check"##, summary: if spanish { r##"Muestra el formato o guárdalo con -w"## } else { r##"Preview formatting or write it with -w"## }),
    CliCommand(id: "fix", cmd: "onza fix", example: r##"onza fix app.oz"##, summary: if spanish { r##"Aplica correcciones en el archivo"## } else { r##"Apply compiler fixes in place"## }),
    CliCommand(id: "outline", cmd: "onza outline", example: r##"onza outline"##, summary: if spanish { r##"Lista las definiciones del proyecto"## } else { r##"List what the project defines"## }),
    CliCommand(id: "bench", cmd: "onza bench", example: r##"onza bench --iterations 5"##, summary: if spanish { r##"Mide tiempos y tamaños"## } else { r##"Measure compile time and output sizes"## }),
    CliCommand(id: "openapi", cmd: "onza openapi", example: r##"onza openapi --out openapi.json"##, summary: if spanish { r##"Exporta la API en formato OpenAPI"## } else { r##"Export the HTTP API as OpenAPI"## }),
    CliCommand(id: "schema", cmd: "onza schema", example: r##"onza schema --model Note"##, summary: if spanish { r##"Exporta un modelo o enum como JSON Schema"## } else { r##"Export a model or enum as JSON Schema"## }),
    CliCommand(id: "migrate", cmd: "onza migrate", example: r##"onza migrate --from old.oz --json"##, summary: if spanish { r##"Genera esquemas SQL/MongoDB o compara dos versiones"## } else { r##"Generate SQL/MongoDB schemas or compare two versions"## }),
    CliCommand(id: "sdk", cmd: "onza sdk", example: r##"onza sdk --lang python --out sdk"##, summary: if spanish { r##"Genera un cliente tipado"## } else { r##"Generate a typed client"## }),
    CliCommand(id: "deploy", cmd: "onza deploy", example: r##"onza deploy --native --out deploy"##, summary: if spanish { r##"Genera archivos de despliegue locales"## } else { r##"Generate deployment files locally"## }),
    CliCommand(id: "add", cmd: "onza add", example: r##"onza add utils --path ../utils"##, summary: if spanish { r##"Agrega una dependencia desde una carpeta, Git o registro (local/HTTP)"## } else { r##"Add a dependency from a folder, Git or registry (local/HTTP)"## }),
    CliCommand(id: "install", cmd: "onza install", example: r##"onza install"##, summary: if spanish { r##"Instala las dependencias del proyecto"## } else { r##"Restore project dependencies"## }),
    CliCommand(id: "pkg search", cmd: "onza pkg search", example: r##"onza pkg search money"##, summary: if spanish { r##"Busca paquetes en un registro local o HTTP"## } else { r##"Search packages in a local or HTTP registry"## }),
    CliCommand(id: "pkg info", cmd: "onza pkg info", example: r##"onza pkg info onza-money"##, summary: if spanish { r##"Muestra permisos, versiones e integridad de un paquete"## } else { r##"Show permissions, versions, and integrity for a package"## }),
    CliCommand(id: "pkg audit", cmd: "onza pkg audit", example: r##"onza pkg audit --json"##, summary: if spanish { r##"Revisa permisos e integridad de las dependencias"## } else { r##"Check dependency permissions and integrity"## }),
    CliCommand(id: "pkg publish", cmd: "onza pkg publish", example: r##"onza pkg publish utils --registry ./registry"##, summary: if spanish { r##"Guarda una versión en un registro local"## } else { r##"Save a version to a local registry"## }),
    CliCommand(id: "pkg pack", cmd: "onza pkg pack", example: r##"onza pkg pack --dry-run"##, summary: if spanish { r##"Empaqueta la biblioteca"## } else { r##"Create a package archive"## }),
    CliCommand(id: "spec", cmd: "onza spec", example: r##"onza spec --fullstack"##, summary: if spanish { r##"Consulta la referencia del lenguaje"## } else { r##"Read the language reference"## }),
    CliCommand(id: "context", cmd: "onza context", example: r##"onza context --json"##, summary: if spanish { r##"Resume el proyecto para un agente"## } else { r##"Summarize the project for an agent"## }),
    CliCommand(id: "lsp", cmd: "onza lsp", example: r##"onza lsp"##, summary: if spanish { r##"Inicia el servidor del editor por stdio"## } else { r##"Start the editor server over stdio"## }),
    CliCommand(id: "mcp", cmd: "onza mcp", example: r##"onza mcp"##, summary: if spanish { r##"Inicia el servidor MCP por stdio"## } else { r##"Start the MCP server over stdio"## })
  ]
}

fn all_mcp_tools() -> List<McpToolEntry> {
  [
    McpToolEntry(id: "onza_spec", name: "onza_spec", summary: r##"Read the Onza language rules and the CLI and MCP workflow for agents. Pass section ('core', 'fullstack', 'service', 'ui', or 'full') or core: true for a smaller slice."##),
    McpToolEntry(id: "onza_check", name: "onza_check", summary: r##"Check types, effects and server/client boundaries. Return diagnostics and suggested_fixes."##),
    McpToolEntry(id: "onza_fix", name: "onza_fix", summary: r##"Automatically apply all deterministic compiler suggested_fixes in place across the project."##),
    McpToolEntry(id: "onza_outline", name: "onza_outline", summary: r##"Return a compact multi-file semantic outline (models, enums, services, views, routes, functions, line ranges)."##),
    McpToolEntry(id: "onza_test", name: "onza_test", summary: r##"Run inline tests with an isolated SQLite in-memory database."##),
    McpToolEntry(id: "onza_build", name: "onza_build", summary: r##"Compile the project using its manifest target by default. Choose either dir or file."##),
    McpToolEntry(id: "onza_verify", name: "onza_verify", summary: r##"Check and run tests before building. Libraries skip build unless target is explicit."##),
    McpToolEntry(id: "onza_examples", name: "onza_examples", summary: r##"List the starter catalog or read a complete example with template. Does not create files."##),
    McpToolEntry(id: "onza_ui", name: "onza_ui", summary: r##"List built-in UI components or inspect the accepted properties of a component."##),
    McpToolEntry(id: "onza_new", name: "onza_new", summary: r##"Create a starter in an empty project folder. Set dry_run=true to preview."##),
    McpToolEntry(id: "onza_generate", name: "onza_generate", summary: r##"Add one checked module and its import. CRUD creates public REST example routes. Set dry_run=true to preview."##),
    McpToolEntry(id: "onza_plan", name: "onza_plan", summary: r##"Preview without writing. Provide a project name and optional template, or kind and a module name for an existing project."##),
    McpToolEntry(id: "onza_symbol", name: "onza_symbol", summary: r##"Inspect a single symbol (Model, Enum, Service, Service.method, View, or fn) and return its exact file, line range, signature, and source snippet."##),
    McpToolEntry(id: "onza_fmt", name: "onza_fmt", summary: r##"Format the source file (2-space indentation, comment-preserving, idempotent)."##),
    McpToolEntry(id: "onza_schema", name: "onza_schema", summary: r##"Export JSON Schema for one Onza model or enum, including reachable types and supported where constraints."##),
    McpToolEntry(id: "onza_openapi", name: "onza_openapi", summary: r##"Generate an OpenAPI 3.1.0 JSON specification from the project's models, enums, HTTP routes, and RPC endpoints."##),
    McpToolEntry(id: "onza_context", name: "onza_context", summary: r##"Single-call ultra-compact project snapshot (files, packages, health/errors, models + FKs, services + REST/cache/rate_limit/cron, views + routes, tests) designed for instant AI-agent onboarding."##),
    McpToolEntry(id: "onza_pkg_preview", name: "onza_pkg_preview", summary: r##"Preview the files, declared permissions and SHA-256 content digest of a package. Does not create an archive or publish anything."##),
    McpToolEntry(id: "onza_pkg_audit", name: "onza_pkg_audit", summary: r##"Check dependency permissions, compilation, extern bindings and SHA-256 integrity. Set locked=true to compare installed direct dependencies with onza.lock."##),
    McpToolEntry(id: "onza_migrate", name: "onza_migrate", summary: r##"Generate full SQLite or PostgreSQL DDL, or pass from to plan an additive migration. A blocked plan reports blockers and returns no SQL. Never executes SQL."##),
    McpToolEntry(id: "onza_bench", name: "onza_bench", summary: r##"Benchmark Onza compiler pipeline latency (analyze + Server/Web/Mobile/Edge emit in microseconds, KLOC/s) and output bundle/AI-context sizes."##),
    McpToolEntry(id: "onza_deploy", name: "onza_deploy", summary: r##"Generate a complete zero-dependency production deployment bundle (Dockerfile, docker-compose.yml, fly.toml, render.yaml, wrangler.toml, SQLite+PostgreSQL migrations, and minified builds). Set native=true for a ~10 MB single-binary Alpine C11 container."##),
    McpToolEntry(id: "onza_sdk", name: "onza_sdk", summary: r##"Generate a zero-dependency typed TypeScript or Python client SDK directly from the project's models, enums, and services."##)
  ]
}

fn all_error_codes() -> List<ErrorCodeEntry> {
  [
    ErrorCodeEntry(id: "e1", range: "E0001-E0039", category: "Syntax & Anti-Habits", details: "Auto-fixable const/var/===/function/def/async/await/::/null, string interpolation (E0020), extern syntax (E0021), reserved numeric namespace (E0036)"),
    ErrorCodeEntry(id: "e2", range: "E0040-E0046", category: "Modules, Packages & FFI", details: "Import cycle (E0040), missing file (E0041), unknown export (E0042), missing .mjs FFI (E0043), alias shadow (E0045), undeclared package (E0046)"),
    ErrorCodeEntry(id: "e3", range: "E0100-E0119", category: "Types & Schema", details: "Duplicate decl/route (E0100), arity/job params (E0102), gradual type/field/immutability (E0110-E0115), missing id: String (E0116)"),
    ErrorCodeEntry(id: "e4", range: "E0120", category: "Exhaustiveness", details: "Non-exhaustive match on enum, Option, Result, Bool or literals (functions & render)"),
    ErrorCodeEntry(id: "e5", range: "E0130-E0137", category: "UI & Layout Tokens", details: "Unknown UI tag/prop with did-you-mean autofix, route param mismatch (E0132), invalid layout token, SVG path or shader expression (E0137)"),
    ErrorCodeEntry(id: "e6", range: "E0138-E0142", category: "REST, Cron, FKs & Policies", details: "Reserved /_aether/ route (E0138), invalid @cron/@every/@retries (E0139), @ref FK checks (E0140-E0141), @cache/@rate_limit (E0142)"),
    ErrorCodeEntry(id: "workers", range: "E0143-E0144", category: "Workers", details: "Use a non-empty topic with zero arguments or one String (E0143). Keep one worker per topic (E0144)."),
    ErrorCodeEntry(id: "format-range", range: "E0145", category: "Number formatting", details: "Use 0 through 100 decimal places for toFixed or a base from 2 through 36 for toString. Check computed arguments before the call."),
    ErrorCodeEntry(id: "e7", range: "E0201", category: "Effects", details: "Undeclared capability in uses [...] — always provides a deterministic autofix"),
    ErrorCodeEntry(id: "e8", range: "E0301-E0310", category: "Realm, Async & Sandbox", details: "Server in view (E0301), client in service (E0302), async in pure/render/tx (E0304-E0306), extern realm (E0308), package capability violation (E0309), optimistic outside view (E0310)"),
    ErrorCodeEntry(id: "e9", range: "E0401-E0406", category: "Control Flow", details: "? / .ok_or() propagation rules (E0401-E0404), break/continue outside loop (E0406)")
  ]
}

fn all_releases() -> List<ReleaseEntry> {
  [
    ReleaseEntry(id: "r1600", version: "v1.6.0", title: "Onza Identity, Jaguar Brand, Full Web/Mobile/Middleware Docs & Lock-Free C11", tone: "success", summary: r"Unified Onza (.oz / .onza) brand with the obsidian/amber Jaguar mark, onza.json manifests, /_onza/* routes, ONZA_* env vars, complete compiler-verified guides for Web, Mobile (Expo SDK 52), APIs/Multi-DB, and Middleware, lock-free SQLITE_OPEN_NOMUTEX WAL readers, 64-shard @cache, 6.91 ms warm boot, pooled libpq Postgres, native on_live SSE, and Page(width) validation."),
    ReleaseEntry(id: "r1500", version: "v1.5.0", title: "Zero-Toolchain Direct Native, Multi-Core Reactor, Lock-Free SQLite & Auto-Native", tone: "success", summary: r"Direct zero-toolchain ARM64 Mach-O & x86_64/ARM64 ELF64 machine-code emitter (--target bin, ~2.3ms compile, 16KB binary), smart --target auto, multi-core kqueue/epoll --target c reactor with lock-free mmap SQLite WAL + HMAC-SHA256 @auth/@rate_limit/@cache/metrics, Rust native HTTP, zero-dep WASM, Zig SIMD, and Segment Trie server routing."),
    ReleaseEntry(id: "r1300", version: "v1.3.0", title: "Queues/@worker, Email, AES-256-GCM Crypto, SVG Charts & TS/Python SDKs", tone: "success", summary: r"queue.enqueue/drain + @worker/@retries (/_aether/queues), email.send + /_aether/mailbox, universal crypto.* + AES-256-GCM encrypt/decrypt, http.cookie, SVG Chart (#34), Accordion (#35), onza sdk --lang ts|python & 15 MCP tools."),
    ReleaseEntry(id: "r1200", version: "v1.2.0", title: "Streaming AI, Cloud DB Sync, Uploads & One-Command Deploy", tone: "success", summary: r"Live ai.stream over WebSockets, db.search, PostgreSQL migrations (--dialect postgres), zero-dep Turso/LibSQL HTTP cloud sync, /_aether/upload + FileUpload (#33), onza deploy, 14 MCP tools & apps/ai-studio.ae."),
    ReleaseEntry(id: "r1100", version: "v1.1.0", title: "Native AI Stdlib, Prometheus Metrics, SSR/SEO & Bench", tone: "success", summary: r"Server-only uses [ai] (ai.complete, typed ai.extract with where validation, ai.embed, pure ai.cosine, test ai.mock), /_aether/metrics + Server-Timing + X-Request-Id, SEO/SSR Web HTML shell, onza bench & 13th MCP tool."),
    ReleaseEntry(id: "r1000", version: "v1.0.0", title: "Full-Stack GA: Optimistic UI, WebSockets, Edge & Playground", tone: "success", summary: r"Declarative optimistic { ... } rollback (E0310), zero-dep RFC 6455 WebSockets & presence (on_channel + realtime.*), Web-Standard --target edge, Live Playground in docs.ae, .vsix & install.sh."),
    ReleaseEntry(id: "r100", version: "v0.10.0", title: "Capability-Sandboxed Packages & SQL Migrations", tone: "success", summary: "onza new --template package, onza add/install/pkg audit|pack, SHA-256 onza.lock, compile-time E0309 sandboxing, db.children/db.parent, onza migrate & 12 MCP tools."),
    ReleaseEntry(id: "r91", version: "v0.9.1", title: "Dogfooded Docs, CodeBlock & ui.copy", tone: "success", summary: "Added native syntax-highlighted CodeBlock primitive (#32), ui.copy(), docs theme, subpath-safe assets, and rebuilt onza-docs in pure Onza (.oz)."),
    ReleaseEntry(id: "r90", version: "v0.9.0", title: "AI-Agent Context Engine", tone: "success", summary: "Single-call ~400-token onza context [--json], 10th native MCP tool onza_context, and llms.txt."),
    ReleaseEntry(id: "r81", version: "v0.8.1", title: "Ultra-Optimization Engine", tone: "accent", summary: "Routed-view dedup, cross-target reachability tree-shaking, zero-dep --minify (JS/CSS), automatic Gzip + ETag 304 (-88.3% wire Web JS)."),
    ReleaseEntry(id: "r80", version: "v0.8.0", title: "Production API Engine", tone: "accent", summary: "Auto OpenAPI 3.1.0 (/_aether/openapi.json & /_aether/docs), @rate_limit, DB-invalidated @cache, security headers, AETHER_LOG=json & onza doctor."),
    ReleaseEntry(id: "r70", version: "v0.7.x", title: "REST, Cron, FKs & Stdlib", tone: "neutral", summary: "@get-@delete REST/Webhooks, @every/@cron jobs, @ref FKs (restrict/cascade/set_null), db.exists/patch/delete_where, universal log/rand/time, ..=, webhook HMAC & http.header."),
    ReleaseEntry(id: "r60", version: "v0.6.x", title: "Live SSE, MCP & Mobile Parity", tone: "neutral", summary: "Transaction-safe on_live SSE, @index/@unique rich SQL queries, onza mcp, onza fmt, raw strings, maps, while, scrypt, fs, Expo device.* & Tabs/Avatar/Table."),
    ReleaseEntry(id: "r50", version: "v0.5.0", title: "Relational SQLite, LSP & HMR", tone: "neutral", summary: "Per-model SQLite tables + ACID db.transaction, env/net/json/extern fn, zero-dep onza lsp + VS Code extension, onza dev HMR & onza new."),
    ReleaseEntry(id: "r40", version: "v0.4.0", title: "Modules, Router & Auth", tone: "neutral", summary: "Multi-file import, match/if let in render, stateful components + Slot(), SPA/Mobile Router, SQLite WAL & HMAC-SHA256 Bearer Auth.")
  ]
}

fn ui_catalog_rows(category: String) -> List<List<String>> {
  match category {
    "Layout (8)" => [
      ["Page", "title, theme (focus|store|dark|docs|ocean)", "Root container & theme switcher"],
      ["Column / Row", "gap, padding, align, justify, width, grow, radius, tone, hide_on", "Flex stack primitives with responsive tokens"],
      ["Grid / Split", "columns, gap, width, hide_on", "Responsive grid & sticky sidebar/main split"],
      ["Card", "padding, variant (elevated|sidebar|list|item), radius, tone", "Themed surface container"],
      ["Divider / Slot", "key", "Horizontal divider & component children slot"]
    ]
    "Canvas (6)" => [
      ["Canvas", "width, height, duration, fps, time, paused, background, alt, key, class", "Runs a drawing function at each frame. Clock values are seconds, progress, frame_ms."],
      ["Circle", "x, y, radius, fill, end, stroke, weight, opacity", "Draw a disk or ring around its center."],
      ["Rect", "x, y, width, height, fill, end, stroke, weight, opacity", "Draw from a top-left origin."],
      ["Line", "x1, y1, x2, y2, stroke, weight, opacity", "Draw a line with rounded caps."],
      ["Shader", "kind, field, color, accent, speed, intensity", "Choose aurora, plasma or ocean, or use field to mix two colors at each pixel."],
      ["Particles", "kind, seed, count, size, wind, gravity, speed, color, opacity", "Choose stars, snow, rain or sparks."]
    ]
    "Motion (5)" => [
      ["Motion", "effect, duration, delay, amount, paused, key", "Animate a group. Use rise for an entrance or float for a loop. Times are in milliseconds."],
      ["Landscape", "sky, terrain, wind, intensity, seed, village, speed, time, paused, alt, class, key", "Animate a sky over water. Set time in milliseconds to pin a frame in a 20-second loop."],
      ["Solid", "kind, speed, particles, paused, alt, key", "Drag a crystal, cube or diamond to rotate it. Use speed in degrees per second."],
      ["Scene", "width, height, alt, key", "Stack vector layers in a responsive drawing area."],
      ["Shape", "path, fill, end, stroke, weight, opacity, key", "Draw an SVG path. Use #RRGGBB colors. Add end for a vertical gradient."]
    ]
    "Controls (7)" => [
      ["Input", "value: bind s, kind (text|password|email|number|search|tel|url|date), on_submit", "Two-way bound input with keyboard shortcuts"],
      ["Textarea", "value: bind s, rows, max_length, placeholder, label", "Multi-line bound text editor"],
      ["Select", "value: bind s, options, label, on_cancel", "Native dropdown (Web) / modal picker (Mobile)"],
      ["Button", "label, variant (primary|secondary|ghost|danger|nav), active, on_click", "Accessible button with pressed/disabled states"],
      ["Checkbox", "checked: bind b, label, on_change", "Boolean toggle (Checkbox on Web, Switch on Mobile)"],
      ["Tabs", "items: List<String>, active: String, on_change: (t) => ...", "ARIA tablist compiled to Web & React Native"],
      ["FileUpload", "label, accept, on_upload, on_error", "Choose one document up to 5 MiB on web or mobile. Receive the server path after upload."]
    ]
    _ => [
      ["Heading", "text, control_id", "Use ui.focus with the heading ID when switching sections"],
      ["CodeBlock", "code, lang, title, copyable", "XSS-safe syntax-highlighted code block + Copy"],
      ["Chart", "kind (bar|line|area), title, labels, values, tone (v1.3 NEW)", "Zero-dep responsive SVG chart on Web & native bars on Mobile"],
      ["Accordion", r"title, open { ... } (v1.3 NEW)", "Accessible collapsible section on Web (<details>) & Mobile"],
      ["Table", "columns: List<String>, rows: List<List<String>>, empty_text", "Structured responsive data table"],
      ["Avatar / Badge / Stat", "name, src, size, tone, label, value", "Visual indicators, initials avatars & KPI cards"],
      ["ProgressBar / Spinner", "value, max, label, size", "Progress meters & loading indicators"],
      ["Banner / EmptyState / Modal / Splash", "title, subtitle, open, on_close, tone", "Feedback banners, empty views & dialogs"],
      ["Link / Image / Price / SpecRow", "to, label, variant, src, cents", "Sanitized router/external links & commerce display"]
    ]
  }
}

fn search_sections(query: String) -> List<DocSection> {
  search_in(all_sections(), query, false)
}

fn search_in(sections: List<DocSection>, query: String, spanish: Bool) -> List<DocSection> {
  let q = query.trim().to_lower()
  if q.is_empty() {
    return sections
  }
  sections.filter((s) => {
    s.title.to_lower().contains(q)
      || s.snippet_title.to_lower().contains(q)
      || s.eyebrow.to_lower().contains(q)
      || (s.slug == "overview" && (q == "editor" || q == "vscode" || q == "vs code" || q == "cursor" || q == "imports" || q == "importaciones"))
      || s.slug.to_lower().contains(q)
      || s.lead.to_lower().contains(q)
      || s.snippet_code.to_lower().contains(q)
      || s.callout.to_lower().contains(q)
      || (s.slug == "overview" && starter_commands(false).any((c) => c.example.contains(q) || c.summary.to_lower().contains(q)))
      || (s.slug == "overview" && starter_commands(true).any((c) => c.summary.to_lower().contains(q)))
      || (s.slug == "api" && ["@worker", "@retries", "queue.retry", "queue.enqueue", "queue.drain", "queue.pending", "queue.dead_letters", "cola de tareas", "background jobs"].any((keyword) => keyword.contains(q)))
      || (s.slug == "cli" && !filter_errors(q).is_empty())
      || (s.slug == "cli" && all_cli_commands(spanish).any((c) => c.example.to_lower().contains(q) || c.summary.to_lower().contains(q)))
      || (s.slug == "agents" && all_mcp_tools().any((t) => t.name.contains(q)))
      || s.highlights.any((h) => h.to_lower().contains(q))
  })
}

fn filter_errors(query: String) -> List<ErrorCodeEntry> {
  let q = query.trim().to_lower()
  if q.is_empty() {
    return all_error_codes()
  }
  all_error_codes().filter((e) => {
    e.range.to_lower().contains(q)
      || e.category.to_lower().contains(q)
      || e.details.to_lower().contains(q)
  })
}

fn find_section(slug: String) -> Option<DocSection> {
  all_sections().find((s) => s.slug == slug)
}

fn section_index(slug: String) -> Int {
  let secs = all_sections()
  let mut idx = 0
  let mut i = 0
  for s in secs {
    if s.slug == slug { idx = i }
    i += 1
  }
  idx
}
