# Build an internal tool with Smokestack

Smokestack is the application framework of Smoke. You describe the records people work with, and it writes the accounts, the permissions, an HTTP API, the lists and the forms. What it writes is ordinary Smoke source, so the compiler checks all of it and you can take it over when you want.

## Start one

```sh
smoke new smokestack workshop
cd workshop
smoke dev
```

Open [localhost:3000](http://localhost:3000) and create the first account. It is the administrator, so create it before you give anybody the address.

## An app in one file

```smoke
enum JobStatus { Open, InProgress, Done }

model Client {
  id: String
  name: String
  @unique email: Option<String> = None
}

@timestamps
model Job {
  id: String
  title: String
  @ref(Client) @index client: String
  @ref(StackAccount, set_null) @index assignee: Option<String> = None
  status: JobStatus = JobStatus.Open
  hours: Float where hours >= 0.0 = 0.0
  due: String = ""
}

app Workshop {
  title "North Workshop"
  accent "#0F766E"
  resource Job { columns client, status, assignee, due }
  resource Client
}
```

| You write | People get |
| --- | --- |
| `resource Job` | A page with search, a filter by status, pages of 25 and live updates, and a form to create, edit and delete |
| `@ref(Client)` | A list to choose the client, and the latest jobs on the page of that client |
| `@ref(StackAccount)` | A person of the team |
| `where hours >= 0.0` | A message next to the field when the number is wrong |
| `@unique` | "Another record already uses this value" before saving |
| `lang "es"` in the block | Every text in Spanish |

The same operations are an HTTP API. Open `/_smoke/docs` to read it. `smoke test` includes a test that calls each one without a session and expects `401`.

## Add a page of your own

`stack_member()` returns the person who is signed in, or a `401`. `StackShell` is the frame of every page.

```smoke
enum TaskStatus { Open, Done }

model Task {
  id: String
  title: String
  @ref(StackAccount, set_null) @index assignee: Option<String> = None
  status: TaskStatus = TaskStatus.Open
}

app Board {
  resource Task
  link "Reports" -> "/reports"
}

service Reports {
  @get "/api/reports/pending"
  fn pending() -> Result<Int, String> uses [auth.user, db.read] {
    let me = stack_member()?
    ok(db.count("Task", assignee: Some(me.id), status_ne: TaskStatus.Done))
  }
}

view ReportsPage() uses [ui, net, storage.local] {
  state count: Int = 0
  on_mount {
    if let Ok(found) = Reports.pending() { count = found }
  }
  render {
    StackShell(section: "/reports", title: "Reports") {
      Heading("Reports")
      Text("You have {count} tasks to finish")
    }
  }
}

route "/reports" -> ReportsPage
```

To replace a page that Smokestack writes, declare its route in your program.

## Deploy it

```sh
smoke build --target c --minify    # one native binary with the pages inside
smoke build --target server        # JavaScript for Bun or Node.js
```

Set `SMOKE_AUTH_SECRET` to a random value of at least 32 characters, so sessions survive a restart. SQLite is the default. Set `SMOKE_POSTGRES_URL` to use PostgreSQL.

## Take the source over

```sh
smoke eject            # print the source Smokestack writes
smoke eject --write    # put it in your file, in place of the app block
```

After the second command it is your code. Smokestack has no runtime left to depend on.

Every option of the block, the rules for each type of field and the limits are in the [Smokestack reference](https://github.com/bujosa/smoke/blob/main/docs/smokestack.md).
