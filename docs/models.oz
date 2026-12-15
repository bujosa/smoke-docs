// Onza Official Documentation Portal — Data Models
// Shared by the web and mobile views and the REST API.

model DocSection {
  id: String
  @unique slug: String
  num: String
  title: String
  eyebrow: String
  lead: String
  snippet_title: String
  snippet_lang: String
  snippet_code: String
  callout: String
  highlights: List<String>
}

model BenchmarkItem {
  id: String
  asset: String
  before_label: String
  after_label: String
  wire_label: String
  savings_pct: Int
}

model CliCommand {
  id: String
  cmd: String
  example: String
  summary: String
}

model ErrorCodeEntry {
  id: String
  range: String
  category: String
  details: String
}

model McpToolEntry {
  id: String
  name: String
  summary: String
}

model ReleaseEntry {
  id: String
  version: String
  title: String
  tone: String
  summary: String
}
