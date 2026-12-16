// Onza Official Documentation Portal — Live REST API, Playground & Inline Tests

import "./models"
import "./content"
import "./spanish"

extern fn run_playground(mode: String, source: String) -> Result<String, String> from "./playground.mjs" uses [fs.write]

service DocsApi {
  @get "/api/docs/sections"
  @cache 300
  @rate_limit 240
  fn list_sections() -> Result<List<DocSection>, String> {
    ok(all_sections())
  }

  @get "/api/docs/sections/:slug"
  @cache 300
  @rate_limit 240
  fn get_section(slug: String) -> Result<DocSection, String> {
    find_section(slug).ok_or("Documentation section '{slug}' not found")
  }

  @get "/api/docs/search"
  @cache 60
  @rate_limit 240
  fn search(q: String) -> Result<List<DocSection>, String> {
    ok(search_sections(q))
  }

  @get "/api/docs/spec"
  @cache 300
  @rate_limit 240
  fn spec() -> Result<String, String> {
    ok(ai_spec())
  }

  @get "/api/docs/benchmarks"
  @cache 300
  @rate_limit 240
  fn benchmarks() -> Result<List<BenchmarkItem>, String> {
    ok(all_benchmarks())
  }

  @get "/api/docs/errors"
  @cache 300
  @rate_limit 240
  fn errors(q: String) -> Result<List<ErrorCodeEntry>, String> {
    ok(filter_errors(q))
  }

  @post "/api/playground/run"
  @rate_limit 30
  fn playground(mode: String, source: String) -> Result<String, String> uses [fs.write] {
    run_playground(mode, source)
  }
}

test "all 17 documentation sections exist with syntax snippets" {
  let secs = all_sections()
  assert secs.len() == 17
  assert secs.all((s) => !s.snippet_code.is_empty() && !s.highlights.is_empty())
}

test "instant search finds OpenAPI, @ref, CodeBlock, MCP, Packages and Playground sections" {
  assert search_sections("--iterations").any((s) => s.slug == "cli")
  assert search_sections("onza_schema").any((s) => s.slug == "agents")
  let oa = search_sections("openapi")
  assert oa.len() >= 1
  let fk = search_sections("@ref")
  assert fk.any((s) => s.slug == "models")
  let cb = search_sections("CodeBlock")
  assert cb.any((s) => s.slug == "ui")
  let mcp = search_sections("onza_context")
  assert mcp.any((s) => s.slug == "agents")
  let pkg = search_sections("E0309")
  assert pkg.any((s) => s.slug == "packages")
  let ws = search_sections("optimistic")
  assert ws.any((s) => s.slug == "playground")
}

test "Project templates are discoverable by command and localized description" {
  assert search_sections("onza new mobile").any((s) => s.slug == "overview")
  assert search_sections("cola local").any((s) => s.slug == "overview")
  assert starter_commands(false).any((c) => c.id == "api" && c.example == "onza new api demo")
}

test "Agent tools expose the project workflow" {
  let tools = all_mcp_tools()
  assert tools.any((t) => t.name == "onza_new")
  assert tools.any((t) => t.name == "onza_generate")
  assert tools.any((t) => t.name == "onza_verify")
  assert search_sections("onza_plan").any((s) => s.slug == "agents")
}

test "error code filter matches E0301 and E0120 accurately" {
  let e301 = filter_errors("E0301")
  assert e301.len() == 1
  assert e301[0].category == "Realm, Async & Sandbox"
  let e120 = filter_errors("E0120")
  assert e120.len() == 1
  assert filter_errors("E0143").len() == 1
  assert filter_errors("E0145").len() == 1
  assert search_sections("E0145").any((s) => s.slug == "cli")
  assert search_sections("E0144").any((s) => s.slug == "cli")
  assert search_sections("queue.retry").any((s) => s.slug == "api")
}

test "Spanish navigation keeps each route and its searchable content" {
  let secs = all_sections().map((s) => section_es(s))
  assert secs.len() == 17
  assert secs.all((s) => !s.title.is_empty() && !s.highlights.is_empty() && !s.snippet_code.is_empty())
  assert secs.all((s) => all_sections()[section_index(s.slug)].slug == s.slug)
  assert search_in(secs, " PERMISOS ", true).any((s) => s.slug == "effects")
  assert search_in(secs, "importaciones", true).any((s) => s.slug == "overview")
  assert search_in(secs, "tienda", true).any((s) => s.slug == "store")
  assert search_in(secs, "@before", true).any((s) => s.slug == "middleware")
  assert search_in(secs, "Expo", true).any((s) => s.slug == "mobile")
  assert search_in(secs, "PostgreSQL", true).any((s) => s.slug == "native")
  assert search_in(secs, "trait", true).any((s) => s.slug == "traits")
  assert search_in(secs, "onza-money", true).any((s) => s.slug == "ecosystem")
  assert all_cli_commands(true).any((c) => c.cmd == "onza new" && c.summary.contains("Crea"))
}

test "REST DocsApi returns sections, spec and an error for an unknown slug" {
  assert DocsApi.list_sections().is_ok()
  assert DocsApi.get_section("overview").is_ok()
  assert DocsApi.get_section("playground").is_ok()
  assert DocsApi.get_section("does-not-exist").is_err()
  match DocsApi.spec() {
    Ok(text) => {
      assert text.starts_with("# Onza (.oz) v")
      assert text.contains("verify --json")
      assert text.contains("theme Aurora")
      assert text.contains("CodeBlock")
      assert text.contains("context [--json]")
      assert text.contains("E0309")
      assert text.contains("optimistic")
      assert text.contains("ai.stream")
      assert text.contains("FileUpload")
      assert text.contains("Chart")
      assert text.contains("onza sdk")
      assert text.contains("/_onza/metrics")
    }
    Err(_) => { assert false }
  }
}
