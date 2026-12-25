import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const compiler = process.env.SMOKE_BIN || "smoke";
const content = readFileSync(new URL("../docs/content.smoke", import.meta.url), "utf8");
const tmp = mkdtempSync(join(tmpdir(), "smoke-examples-"));
let verified = 0;
let failed = 0;
function check(label, code) {
  const path = join(tmp, "app.smoke");
  writeFileSync(path, code + "\n");
  try {
    execFileSync(compiler, ["check", path], { cwd: tmp, stdio: "pipe" });
    if (/^test "/m.test(code)) execFileSync(compiler, ["test", path], { cwd: tmp, stdio: "pipe" });
    console.log("OK", label);
    verified++;
  } catch (err) {
    console.error(label, String(err.stdout) + String(err.stderr));
    failed++;
  }
}
try {
  const sections = [...content.matchAll(/snippet_lang: "(?:oz|smoke)",\s*snippet_code: r(#+)"([\s\S]*?)"\1,/g)];
  const presets = [...content.slice(content.indexOf("fn playground_preset"), content.indexOf("fn all_benchmarks")).matchAll(/=> r(#+)"([\s\S]*?)"\1(?=\s*\n)/g)];
  const totalOzSnippets = (content.match(/snippet_lang: "(?:oz|smoke)"/g) || []).length;
  if (sections.length !== totalOzSnippets || sections.length < 8 || presets.length !== 4) {
    throw Error("Some examples are missing. Check the extraction patterns.");
  }
  for (const [i, [, , source]] of sections.entries()) check("section " + (i + 1), source);
  for (const [i, [, , source]] of presets.entries()) check("preset " + (i + 1), source);
  const guides = new URL("../guides/", import.meta.url);
  for (const file of readdirSync(guides).filter(name => /^(?:0[0-9]|1[0-7])-.*\.md$/.test(name)).sort()) {
    const text = readFileSync(new URL(file, guides), "utf8");
    const examples = [...text.matchAll(/^```(?:oz|smoke)\r?\n([\s\S]*?)^```[ \t]*\r?$/gm)];
    if (examples.length !== (text.match(/^```(?:oz|smoke)\b/gm) || []).length) {
      throw Error("Unclosed example in " + file);
    }
    for (const [index, [, code]] of examples.entries()) check(file + " #" + (index + 1), code);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
console.log(verified, "verified,", failed, "failed");
if (failed) process.exitCode = 1;
