// Local development bridge for the Orkalio Docs playground. Do not expose publicly.
// Runs ONLY read-only static compiler commands (`check`, `context`, `migrate`, `openapi`, `bench`)
// with a 16 KB input cap and 3-second timeout — never executes untrusted user code.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ALLOWED_MODES = new Set(["check", "context", "migrate", "openapi", "bench"]);
const MAX_SOURCE_BYTES = 16 * 1024;

function findOrkalioBin() {
  if (process.env.ORKALIO_BIN && fs.existsSync(process.env.ORKALIO_BIN)) return process.env.ORKALIO_BIN;
  if (process.env.AETHER_BIN && fs.existsSync(process.env.AETHER_BIN)) {
    return process.env.AETHER_BIN;
  }
  const here = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(here, "../../../../../../target/release/orkalio"),
    path.resolve(here, "../../../../../../target/debug/orkalio"),
    path.resolve(here, "../../../target/release/orkalio"),
    path.resolve(here, "../../../target/debug/orkalio"),
    path.resolve(here, "../../../../target/release/aether"),
    path.resolve(here, "../../../../../target/release/aether"),
    path.resolve(here, "../../../../target/debug/aether"),
    path.resolve(os.homedir(), ".orkalio/bin/orkalio"),
    path.resolve(os.homedir(), ".aether/bin/aether"),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return "orkalio";
}

export async function run_playground(mode, source) {
  const m = String(mode || "check").trim().toLowerCase();
  if (!ALLOWED_MODES.has(m)) {
    return { _tag: "Err", error: `Unsupported mode '${m}'. Use: check, context, migrate, openapi, or bench.` };
  }
  const code = String(source ?? "");
  if (code.trim().length === 0) {
    return { _tag: "Err", error: "Playground source cannot be empty." };
  }
  if (Buffer.byteLength(code, "utf8") > MAX_SOURCE_BYTES) {
    return { _tag: "Err", error: "Playground source exceeds 16 KB limit." };
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "orkalio-play-"));
  const tmpFile = path.join(tmpDir, "playground.oki");
  try {
    fs.writeFileSync(tmpFile, code, "utf8");
    const bin = findOrkalioBin();
    const args = m === "bench" ? ["bench", tmpFile, "--iterations", "3"] : [m, tmpFile];
    const out = execFileSync(bin, args, {
      encoding: "utf8",
      timeout: 3000,
      maxBuffer: 256 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    });
    return { _tag: "Ok", value: out.replaceAll(tmpFile, "playground.oki").trim() || "OK (0 errors)" };
  } catch (e) {
    const stdout = e && e.stdout ? String(e.stdout).trim() : "";
    const stderr = e && e.stderr ? String(e.stderr).trim() : "";
    const combined = [stdout, stderr].filter(Boolean).join("\n");
    if (combined) {
      return { _tag: "Ok", value: combined.replaceAll(tmpFile, "playground.oki") };
    }
    return { _tag: "Err", error: `Compiler unavailable: ${e && e.message ? e.message : e}` };
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}
