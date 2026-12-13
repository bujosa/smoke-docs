// Regenerate the Orkalio data used by the portal, its API and the Markdown guides.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const run = (args, input) =>
  execFileSync(process.env.ORKALIO_BIN || "orkalio", args, { input, encoding: "utf8" });
const { commands } = JSON.parse(run(["help", "--json"]));
const es = JSON.parse(run(["help", "--es", "--json"])).commands;
const translations = new Map(es.map(c => [c.name, c.summary]));
const starters = commands.find(c => c.name === "new")?.templates;
if (!starters?.length) throw new Error("Use an Orkalio compiler with orkalio new --list support.");
const localized = JSON.parse(run(["new", "--list", "--es", "--json"])).templates;
const summaries = new Map(localized.map(c => [c.name, c.summary]));
const { components } = JSON.parse(run(["help", "ui", "--json"]));
const spec = run(["spec"]);
const request = { jsonrpc: "2.0", id: 1, method: "tools/list" };
const { tools } = JSON.parse(run(["mcp"], JSON.stringify(request) + "\n")).result;
const checking = process.argv.includes("--check");

function replace(file, start, end, content) {
  const path = new URL("../" + file, import.meta.url);
  const source = readFileSync(path, "utf8");
  const at = source.indexOf(start);
  const until = end ? source.indexOf(end, at + start.length) : source.length;
  if (at < 0 || until < 0) throw new Error("Missing reference markers in " + file);
  const next = source.slice(0, at + start.length) + content + source.slice(until);
  if (next === source) return;
  if (checking) {
    console.error("Outdated reference in " + file);
    process.exitCode = 1;
  } else {
    writeFileSync(path, next);
  }
}

function literal(value) {
  if (value.includes('"##')) throw new Error("Unexpected raw string delimiter");
  return 'r##"' + value + '"##';
}
function list(items, format) {
  return "\n  [\n    " + items.map(format).join(",\n    ") + "\n  ]\n";
}
const data = "docs/content.oki";
const icon = readFileSync(new URL("../docs/orkalio.svg", import.meta.url), "utf8");
replace(data, "fn orkalio_icon() -> String {\n", "\n}\n",
  "  " + literal("data:image/svg+xml," + encodeURIComponent(icon)));
if (!tools.some(t => t.name === "orkalio_verify")) throw new Error("Use the development orkalio binary.");
// Spec snippets contain standalone closing braces. Stop at the next declaration.
replace(data, "fn ai_spec() -> String {\n", "\n}\n\nfn orkalio_icon() -> String {", "  " + literal(spec));
replace(data, "fn starter_commands(spanish: Bool) -> List<CliCommand> {", "}\n\nfn all_cli_commands",
  list(starters, c => 'CliCommand(id: ' + literal(c.name) + ', cmd: ' + literal(c.edit) +
    ', example: ' + literal(c.example) + ', summary: if spanish { ' +
    literal(summaries.get(c.name)) + ' } else { ' + literal(c.summary) + ' })'));
replace(data, "fn all_cli_commands(spanish: Bool) -> List<CliCommand> {", "}\n\nfn all_mcp_tools",
  list(commands, c => 'CliCommand(id: "' + c.name + '", cmd: "orkalio ' + c.name +
    '", example: ' + literal(c.example) + ', summary: if spanish { ' + literal(translations.get(c.name)) + ' } else { ' + literal(c.summary) + ' })'));
replace(data, "fn all_mcp_tools() -> List<McpToolEntry> {", "}\n\nfn all_error_codes",
  list(tools, t => 'McpToolEntry(id: "' + t.name + '", name: "' + t.name +
    '", summary: ' + literal(t.description) + ')'));

const code = value => String.fromCharCode(96) + value.replaceAll("|", "\\|") + String.fromCharCode(96);
replace("guides/01-getting-started.md", "<!-- starters -->", "<!-- /starters -->",
  "\n| Starter | Command | First file to edit | Build target |\n|---|---|---|---|\n" +
  starters.map(c => "| " + c.summary + " | " + code(c.example) + " | " + code(c.edit) +
    " | " + code(c.target || "orkalio pkg pack") + " |").join("\n") + "\n");
replace("guides/04-ui-components.md", "<!-- components -->", "<!-- /components -->",
  "\n| Component | Accepted properties |\n|---|---|\n" +
  components.sort((a, b) => a.name.localeCompare(b.name, "en")).map(c =>
    "| " + code(c.name) + " | " + c.props.map(code).join(", ") + " |").join("\n") + "\n");
replace("guides/06-cli-reference.md", "<!-- commands -->", "<!-- /commands -->",
  "\n| Command | Options | Purpose |\n|---|---|---|\n" +
  commands.map(c => "| " + code(("orkalio " + c.name + " " + c.input).trim()) +
    " | " + (c.options.map(code).join(" ") || "—") + " | " + c.summary + " |").join("\n") + "\n");
replace("guides/05-ai-agent-protocol.md", "<!-- tools -->", "<!-- /tools -->",
  "\n| MCP tool | Purpose |\n|---|---|\n" +
  tools.map(t => "| " + code(t.name) + " | " + t.description.replaceAll("|", "\\|") + " |").join("\n") + "\n");
replace("llms.txt", "<!-- spec -->\n", null, spec);
console.log(starters.length + " starters, " + components.length + " components, " + commands.length + " command entries, " + tools.length + " MCP tools");
