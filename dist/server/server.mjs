import __aeNodeHttp from "node:http";
import { EventEmitter as __AeEventEmitter } from "node:events";
import __aeNodeFs from "node:fs";
import __aeNodeZlib from "node:zlib";
import path from "node:path";
import crypto from "node:crypto";
import { AsyncLocalStorage } from "node:async_hooks";
import { fileURLToPath } from "node:url";
function ok(value) { return { _tag: "Ok", value }; }
function err(error) { return { _tag: "Err", error }; }
function some(value) { return { _tag: "Some", value }; }
const None = { _tag: "None" };
function none() { return None; }
function Ok(value) { return ok(value); }
function Err(error) { return err(error); }
function Some(value) { return some(value); }
function __ae_is_ok(v) { return Boolean(v && v._tag === "Ok"); }
function __ae_is_err(v) { return Boolean(v && v._tag === "Err"); }
function __ae_is_some(v) { return Boolean(v && v._tag === "Some"); }
function __ae_is_none(v) { return Boolean(v && v._tag === "None"); }
function __ae_unwrap(v) {
if (v && (v._tag === "Ok" || v._tag === "Some")) return v.value;
throw new Error("Aether unwrap failed: " + JSON.stringify(v));
}
function __ae_unwrap_or(v, fallback) {
if (v && (v._tag === "Ok" || v._tag === "Some")) return v.value;
return fallback;
}
function __ae_is_empty(v) { return __ae_len(v) === 0; }
function __ae_first(arr) { return Array.isArray(arr) && arr.length > 0 ? some(arr[0]) : None; }
function __ae_last(arr) { return Array.isArray(arr) && arr.length > 0 ? some(arr[arr.length - 1]) : None; }
function __ae_map_get(m, k) {
return (m && typeof m === "object" && Object.prototype.hasOwnProperty.call(m, k)) ? some(m[k]) : None;
}
function __ae_map_has(m, k) {
return Boolean(m && typeof m === "object" && Object.prototype.hasOwnProperty.call(m, k));
}
function __ae_try(v) {
if (v && (v._tag === "Ok" || v._tag === "Some")) return v.value;
throw { __aeBail: true, v };
}
function __ae_ok_or(v, e) {
return (v && v._tag === "Some") ? ok(v.value) : err(e);
}
function __ae_eq(a, b) {
if (a === b) return true;
if (a == null || b == null || typeof a !== "object" || typeof b !== "object") return false;
if (Array.isArray(a) || Array.isArray(b)) {
if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
for (let i = 0; i < a.length; i++) {
if (!__ae_eq(a[i], b[i])) return false;
}
return true;
}
const ka = Object.keys(a);
const kb = Object.keys(b);
if (ka.length !== kb.length) return false;
for (const k of ka) {
if (!Object.prototype.hasOwnProperty.call(b, k) || !__ae_eq(a[k], b[k])) return false;
}
return true;
}
function __ae_includes(col, item) {
if (typeof col === "string") return col.includes(item);
if (Array.isArray(col)) return col.some((x) => __ae_eq(x, item));
return false;
}
function __ae_len(v) {
if (typeof v === "string" || Array.isArray(v)) return v.length;
if (v && typeof v === "object") return Object.keys(v).length;
return 0;
}
function len(v) { return __ae_len(v); }
function uid() {
const c = typeof crypto !== "undefined" ? crypto : undefined;
if (c && typeof c.randomBytes === "function") return c.randomBytes(8).toString("hex");
if (c && typeof c.getRandomValues === "function") {
const bytes = new Uint8Array(8);
c.getRandomValues(bytes);
let out = "";
for (const b of bytes) out += b.toString(16).padStart(2, "0");
return out;
}
let out = "";
for (let i = 0; i < 16; i++) out += Math.floor(Math.random() * 16).toString(16);
return out;
}
function now() { return Date.now(); }
function print(...args) { console.log(...args); }
function floor(n) { return Math.floor(Number(n)); }
function ceil(n) { return Math.ceil(Number(n)); }
function round(n) { return Math.round(Number(n)); }
function min(...a) { return Math.min(...a); }
function max(...a) { return Math.max(...a); }
function abs(n) { return Math.abs(Number(n)); }
function __ae_range(start, end, inclusive) {
const s = Math.trunc(Number(start) || 0);
const e = Math.trunc(Number(end) || 0);
const len = inclusive ? (e - s + 1) : (e - s);
if (len <= 0) return [];
return Array.from({ length: len }, (_, i) => s + i);
}
function __ae_find(arr, pred) {
if (!Array.isArray(arr)) return None;
for (let i = 0; i < arr.length; i++) {
if (pred(arr[i], i)) return some(arr[i]);
}
return None;
}
function __ae_reduce(arr, a, b) {
if (!Array.isArray(arr)) return a;
if (typeof b === "function") return arr.reduce(b, a);
if (typeof a === "function") return b === undefined ? arr.reduce(a) : arr.reduce(a, b);
return a;
}
function __ae_sum(arr) {
if (!Array.isArray(arr)) return 0;
let total = 0;
for (const x of arr) total += Number(x) || 0;
return total;
}
function __ae_unique(arr) {
if (!Array.isArray(arr)) return [];
const out = [];
for (const x of arr) {
if (!out.some((y) => __ae_eq(y, x))) out.push(x);
}
return out;
}
function __ae_parse_int(s) {
const t = String(s ?? "").trim();
if (!/^-?\d+$/.test(t)) return None;
const n = Number(t);
return Number.isSafeInteger(n) ? some(n) : None;
}
function __ae_parse_float(s) {
const t = String(s ?? "").trim();
if (!t) return None;
const n = Number(t);
return Number.isFinite(n) ? some(n) : None;
}
function __ae_map_set(m, k, v) {
if (m && typeof m === "object") m[String(k)] = v;
}
function __ae_map_remove(m, k) {
if (!m || typeof m !== "object") return false;
const key = String(k);
if (!Object.prototype.hasOwnProperty.call(m, key)) return false;
delete m[key];
return true;
}
const time = {
wait(ms) { return new Promise((resolve) => setTimeout(resolve, Math.max(0, Number(ms) || 0))); },
now() { return Date.now(); },
iso() { return new Date().toISOString(); },
};
const log = {
info: (...a) => console.log("[aether]", ...a),
warn: (...a) => console.warn("[aether]", ...a),
error: (...a) => console.error("[aether]", ...a),
};
const rand = {
float() {
const c = typeof crypto !== "undefined" ? crypto : undefined;
if (c && typeof c.randomBytes === "function") {
return c.randomBytes(4).readUInt32BE(0) / 0x100000000;
}
if (c && typeof c.getRandomValues === "function") {
const a = new Uint32Array(1);
c.getRandomValues(a);
return a[0] / 0x100000000;
}
return Math.random();
},
int(minVal, maxVal) {
const lo = Math.ceil(Number(minVal));
const hi = Math.floor(Number(maxVal));
if (hi <= lo) return lo;
return lo + Math.floor(this.float() * (hi - lo + 1));
},
bool() { return this.float() >= 0.5; },
uuid() {
const c = typeof crypto !== "undefined" ? crypto : undefined;
if (c && typeof c.randomUUID === "function") return c.randomUUID();
const h = uid() + uid();
return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
},
pick(list) {
if (!Array.isArray(list) || list.length === 0) return None;
return some(list[Math.floor(this.float() * list.length)]);
},
};
function __ae_kind(v) {
if (v === null) return "null";
if (Array.isArray(v)) return "List";
if (typeof v === "number") return Number.isInteger(v) ? "Int" : "Float";
if (typeof v === "string") return "String";
if (typeof v === "boolean") return "Bool";
return typeof v;
}
function __ae_fail(path, msg) { throw new Error(path + ": " + msg); }
function __ae_own(o, k) { return Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined; }
function __ae_dec_any(v, p) { return v; }
function __ae_dec_void(v, p) { return undefined; }
function __ae_dec_string(v, p) {
if (typeof v !== "string") __ae_fail(p, "expected String, got " + __ae_kind(v));
return v;
}
function __ae_dec_int(v, p) {
if (typeof v !== "number" || !Number.isInteger(v)) __ae_fail(p, "expected Int, got " + __ae_kind(v));
return v;
}
function __ae_dec_float(v, p) {
if (typeof v !== "number" || !Number.isFinite(v)) __ae_fail(p, "expected Float, got " + __ae_kind(v));
return v;
}
function __ae_dec_bool(v, p) {
if (typeof v !== "boolean") __ae_fail(p, "expected Bool, got " + __ae_kind(v));
return v;
}
function __ae_dec_list(v, p, f) {
if (!Array.isArray(v)) __ae_fail(p, "expected List, got " + __ae_kind(v));
return v.map((x, i) => f(x, p + "[" + i + "]"));
}
function __ae_dec_option(v, p, f) {
if (v === null || v === undefined) return None;
if (typeof v === "object" && v._tag === "None") return None;
if (typeof v === "object" && v._tag === "Some") return some(f(v.value, p));
return some(f(v, p));
}
function __ae_dec_result(v, p, fo, fe) {
if (v && typeof v === "object" && v._tag === "Ok") return ok(fo(v.value, p));
if (v && typeof v === "object" && v._tag === "Err") return err(fe(v.error, p));
return __ae_fail(p, "expected Result (Ok/Err), got " + __ae_kind(v));
}
function __ae_dec_map(v, p, f) {
if (v === null || typeof v !== "object" || Array.isArray(v)) __ae_fail(p, "expected Map, got " + __ae_kind(v));
const out = {};
for (const k of Object.keys(v)) {
if (k === "__proto__" || k === "constructor" || k === "prototype") continue;
out[k] = f(v[k], p + "." + k);
}
return out;
}
function __ae_dec_enum(v, p, name, units, payloads) {
if (typeof v === "string") {
if (units.includes(v)) return v;
return __ae_fail(p, "'" + v + "' is not a variant of " + name);
}
if (v && typeof v === "object" && typeof v._tag === "string"
&& Object.prototype.hasOwnProperty.call(payloads, v._tag)) {
return { _tag: v._tag, value: payloads[v._tag](v.value, p + "." + v._tag) };
}
return __ae_fail(p, "expected " + name + ", got " + __ae_kind(v));
}
function __ae_dec_object(v, p, name) {
if (v === null || typeof v !== "object" || Array.isArray(v)) {
__ae_fail(p, "expected " + name + " object, got " + __ae_kind(v));
}
return v;
}
function __ae_errmsg(e) { return String(e && e.message ? e.message : e); }
function __ae_json_decode(dec, text) {
if (typeof text !== "string") return err("json.decode expects a String");
let raw;
try {
raw = JSON.parse(text);
} catch (e) {
return err("Invalid JSON: " + __ae_errmsg(e));
}
try {
return ok(dec(raw, "$"));
} catch (e) {
return err(__ae_errmsg(e));
}
}
function __ae_extern_value(kind, raw, label, d1, d2) {
if (kind === "result") {
if (raw && typeof raw === "object" && raw._tag === "Err") return err(d2(raw.error, label));
if (raw && typeof raw === "object" && raw._tag === "Ok") return ok(d1(raw.value, label));
return ok(d1(raw, label));
}
if (kind === "option") {
if (raw === null || raw === undefined) return None;
if (typeof raw === "object" && raw._tag === "None") return None;
if (typeof raw === "object" && raw._tag === "Some") return some(d1(raw.value, label));
return some(d1(raw, label));
}
return d1(raw, label);
}
let __aeNetMocks = null; // null = real network; array = test mode (unmocked calls return Err)
function __ae_net_glob(pattern, target) {
const parts = String(pattern).split("*").map((s) => s.replace(/[.+?^${}()|[\]\\\/-]/g, "\\$&"));
return new RegExp("^" + parts.join(".*") + "$").test(target);
}
async function __ae_net_request(method, url, body, opts) {
const o = opts || {};
const target = String(url);
const label = "net." + method.toLowerCase();
if (__aeNetMocks !== null) {
for (let i = __aeNetMocks.length - 1; i >= 0; i--) {
const m = __aeNetMocks[i];
if ((m.method === null || m.method === method) && __ae_net_glob(m.pattern, target)) {
if (m.status >= 200 && m.status < 300) return ok(m.body);
return err("HTTP " + m.status + ": " + m.body.slice(0, 300));
}
}
return err(label + " blocked in tests: no net.mock matches '" + target + "'");
}
if (typeof fetch !== "function") return err(label + ": fetch is not available in this runtime");
const timeoutMs = Number(o.timeout_ms) > 0 ? Number(o.timeout_ms) : 10000;
const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
try {
const headers = {};
if (o.headers && typeof o.headers === "object") {
for (const k of Object.keys(o.headers)) headers[k] = String(o.headers[k]);
}
if (o.auth) headers["Authorization"] = String(o.auth);
const init = { method, headers };
if (controller) init.signal = controller.signal;
if (method !== "GET") {
init.body = typeof body === "string" ? body : JSON.stringify(body === undefined ? null : body);
if (!Object.keys(headers).some((k) => k.toLowerCase() === "content-type")) {
headers["Content-Type"] = o.content_type ? String(o.content_type) : "application/json";
}
}
const res = await fetch(target, init);
const text = await res.text();
if (!res.ok) return err("HTTP " + res.status + ": " + text.slice(0, 300));
return ok(text);
} catch (e) {
if (e && e.name === "AbortError") return err(label + " timed out after " + timeoutMs + "ms");
return err("Network error: " + __ae_errmsg(e));
} finally {
if (timer) clearTimeout(timer);
}
}
const net = {
get(url, opts) { return __ae_net_request("GET", url, undefined, opts); },
post(url, body, opts) { return __ae_net_request("POST", url, body, opts); },
mock(pattern, status, body) {
if (__aeNetMocks === null) __aeNetMocks = [];
let method = null;
let pat = String(pattern);
const m = /^(GET|POST)\s+(.*)$/.exec(pat);
if (m) { method = m[1]; pat = m[2]; }
__aeNetMocks.push({
method,
pattern: pat,
status: Number(status),
body: typeof body === "string" ? body : JSON.stringify(body === undefined ? null : body),
});
},
};
function __ae_net_test_mode() { __aeNetMocks = []; }
let __aeAiMocks = null; // null = live provider; array = test mode (unmocked calls return Err)
function __ae_ai_test_mode() { __aeAiMocks = []; }
function __ae_ai_env(k) {
try {
if (typeof env !== "undefined" && env && typeof env.get === "function") {
const r = env.get(k);
if (r && r._tag === "Some" && r.value) return String(r.value);
}
} catch (_) {}
if (typeof globalThis !== "undefined" && globalThis.__aeEdgeEnv && globalThis.__aeEdgeEnv[k]) {
return String(globalThis.__aeEdgeEnv[k]);
}
if (typeof process !== "undefined" && process.env && process.env[k]) {
return String(process.env[k]);
}
return "";
}
function __ae_ai_match_mock(target) {
if (__aeAiMocks === null) return null;
const hay = String(target || "");
for (let i = __aeAiMocks.length - 1; i >= 0; i--) {
const m = __aeAiMocks[i];
const pat = m.pattern;
const hit = pat.includes("*")
? __ae_net_glob(pat, hay)
: hay.toLowerCase().includes(pat.toLowerCase());
if (hit) return m.response;
}
return undefined;
}
function __ae_ai_strip_fences(raw) {
const s = String(raw || "").trim();
const fenced = /^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i.exec(s);
return fenced ? fenced[1].trim() : s;
}
function __ae_ai_provider(model) {
const m = String(model || __ae_ai_env("AI_MODEL") || "");
const lower = m.toLowerCase();
if (lower.startsWith("claude")) return { kind: "anthropic", model: m || "claude-3-5-sonnet-latest" };
if (lower.startsWith("gemini")) return { kind: "gemini", model: m || "gemini-2.0-flash" };
const baseUrl = __ae_ai_env("AI_BASE_URL") || __ae_ai_env("OPENAI_BASE_URL");
if (baseUrl || __ae_ai_env("AI_API_KEY") || __ae_ai_env("OPENAI_API_KEY")) {
return { kind: "openai", model: m || "gpt-4o-mini" };
}
if (__ae_ai_env("ANTHROPIC_API_KEY")) return { kind: "anthropic", model: m || "claude-3-5-sonnet-latest" };
if (__ae_ai_env("GEMINI_API_KEY")) return { kind: "gemini", model: m || "gemini-2.0-flash" };
return { kind: "openai", model: m || "gpt-4o-mini" };
}
async function __ae_ai_complete_raw(prompt, opts, jsonMode) {
const o = opts || {};
const promptStr = String(prompt ?? "");
if (__aeAiMocks !== null) {
const hit = __ae_ai_match_mock(promptStr);
if (hit !== undefined) return ok(hit);
return err("ai.complete blocked in tests: no ai.mock matches '" + promptStr.slice(0, 80) + "'");
}
if (typeof fetch !== "function") return err("ai: fetch is not available in this runtime");
const { kind, model } = __ae_ai_provider(o.model);
const timeoutMs = Number(o.timeout_ms) > 0 ? Number(o.timeout_ms) : 30000;
const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
try {
const sys = o.system ? String(o.system) : "";
const temp = o.temperature !== undefined && o.temperature !== null ? Number(o.temperature) : undefined;
const maxTok = o.max_tokens !== undefined && o.max_tokens !== null ? Number(o.max_tokens) : 1024;
let url = "";
let headers = { "Content-Type": "application/json" };
let bodyObj = {};
if (kind === "anthropic") {
const key = __ae_ai_env("ANTHROPIC_API_KEY") || __ae_ai_env("AI_API_KEY");
if (!key) return err("ai: missing ANTHROPIC_API_KEY for model '" + model + "'");
url = (__ae_ai_env("AI_BASE_URL") || "https://api.anthropic.com/v1").replace(/\/+$/, "") + "/messages";
headers["x-api-key"] = key;
headers["anthropic-version"] = "2023-06-01";
bodyObj = { model, max_tokens: maxTok, messages: [{ role: "user", content: promptStr }] };
if (sys) bodyObj.system = sys;
if (temp !== undefined) bodyObj.temperature = temp;
} else if (kind === "gemini") {
const key = __ae_ai_env("GEMINI_API_KEY") || __ae_ai_env("AI_API_KEY");
if (!key) return err("ai: missing GEMINI_API_KEY for model '" + model + "'");
const base = (__ae_ai_env("AI_BASE_URL") || "https://generativelanguage.googleapis.com/v1beta").replace(/\/+$/, "");
url = `${base}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
bodyObj = { contents: [{ role: "user", parts: [{ text: promptStr }] }], generationConfig: { maxOutputTokens: maxTok } };
if (sys) bodyObj.systemInstruction = { parts: [{ text: sys }] };
if (temp !== undefined) bodyObj.generationConfig.temperature = temp;
if (jsonMode) bodyObj.generationConfig.responseMimeType = "application/json";
} else {
const key = __ae_ai_env("AI_API_KEY") || __ae_ai_env("OPENAI_API_KEY");
const base = (__ae_ai_env("AI_BASE_URL") || __ae_ai_env("OPENAI_BASE_URL") || "https://api.openai.com/v1").replace(/\/+$/, "");
if (!key && !base.includes("localhost") && !base.includes("127.0.0.1")) {
return err("ai: missing OPENAI_API_KEY or AI_API_KEY (or set AI_BASE_URL for local Ollama)");
}
url = base + "/chat/completions";
if (key) headers["Authorization"] = "Bearer " + key;
const messages = [];
if (sys) messages.push({ role: "system", content: sys });
messages.push({ role: "user", content: promptStr });
bodyObj = { model, messages, max_tokens: maxTok };
if (temp !== undefined) bodyObj.temperature = temp;
if (jsonMode) bodyObj.response_format = { type: "json_object" };
}
const init = { method: "POST", headers, body: JSON.stringify(bodyObj) };
if (controller) init.signal = controller.signal;
const res = await fetch(url, init);
const text = await res.text();
if (!res.ok) return err("ai HTTP " + res.status + ": " + text.slice(0, 300));
const parsed = JSON.parse(text);
let content = "";
if (kind === "anthropic") {
content = Array.isArray(parsed.content) ? parsed.content.map((c) => c.text || "").join("") : "";
} else if (kind === "gemini") {
const parts = parsed.candidates?.[0]?.content?.parts || [];
content = parts.map((p) => p.text || "").join("");
} else {
content = parsed.choices?.[0]?.message?.content ?? "";
}
return ok(String(content));
} catch (e) {
if (e && e.name === "AbortError") return err("ai request timed out after " + timeoutMs + "ms");
return err("ai error: " + __ae_errmsg(e));
} finally {
if (timer) clearTimeout(timer);
}
}
const ai = {
complete(prompt, opts) { return __ae_ai_complete_raw(prompt, opts, false); },
async stream(prompt, opts) {
const o = opts || {};
const promptStr = String(prompt ?? "");
const emitChunk = (chunk) => {
if (!chunk) return;
if (typeof o.on_token === "function") { try { o.on_token(chunk); } catch (_) {} }
if (o.channel && typeof realtime !== "undefined" && realtime && typeof realtime.publish === "function") {
try { realtime.publish(String(o.channel), chunk); } catch (_) {}
}
};
if (__aeAiMocks !== null) {
const hit = __ae_ai_match_mock(promptStr);
if (hit === undefined) return err("ai.stream blocked in tests: no ai.mock matches '" + promptStr.slice(0, 80) + "'");
const parts = String(hit).match(/\S+\s*|\s+/g) || [String(hit)];
let acc = "";
for (const p of parts) { acc += p; emitChunk(p); }
return ok(acc);
}
if (typeof fetch !== "function") return err("ai.stream: fetch is not available in this runtime");
const { kind, model } = __ae_ai_provider(o.model);
const timeoutMs = Number(o.timeout_ms) > 0 ? Number(o.timeout_ms) : 60000;
const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
try {
const sys = o.system ? String(o.system) : "";
const temp = o.temperature !== undefined && o.temperature !== null ? Number(o.temperature) : undefined;
const maxTok = o.max_tokens !== undefined && o.max_tokens !== null ? Number(o.max_tokens) : 1024;
let url = "";
let headers = { "Content-Type": "application/json", "Accept": "text/event-stream" };
let bodyObj = {};
if (kind === "anthropic") {
const key = __ae_ai_env("ANTHROPIC_API_KEY") || __ae_ai_env("AI_API_KEY");
if (!key) return err("ai.stream: missing ANTHROPIC_API_KEY for model '" + model + "'");
url = (__ae_ai_env("AI_BASE_URL") || "https://api.anthropic.com/v1").replace(/\/+$/, "") + "/messages";
headers["x-api-key"] = key;
headers["anthropic-version"] = "2023-06-01";
bodyObj = { model, max_tokens: maxTok, stream: true, messages: [{ role: "user", content: promptStr }] };
if (sys) bodyObj.system = sys;
if (temp !== undefined) bodyObj.temperature = temp;
} else if (kind === "gemini") {
const key = __ae_ai_env("GEMINI_API_KEY") || __ae_ai_env("AI_API_KEY");
if (!key) return err("ai.stream: missing GEMINI_API_KEY for model '" + model + "'");
const base = (__ae_ai_env("AI_BASE_URL") || "https://generativelanguage.googleapis.com/v1beta").replace(/\/+$/, "");
url = `${base}/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(key)}`;
bodyObj = { contents: [{ role: "user", parts: [{ text: promptStr }] }], generationConfig: { maxOutputTokens: maxTok } };
if (sys) bodyObj.systemInstruction = { parts: [{ text: sys }] };
if (temp !== undefined) bodyObj.generationConfig.temperature = temp;
} else {
const key = __ae_ai_env("AI_API_KEY") || __ae_ai_env("OPENAI_API_KEY");
const base = (__ae_ai_env("AI_BASE_URL") || __ae_ai_env("OPENAI_BASE_URL") || "https://api.openai.com/v1").replace(/\/+$/, "");
if (!key && !base.includes("localhost") && !base.includes("127.0.0.1")) {
return err("ai.stream: missing OPENAI_API_KEY or AI_API_KEY");
}
url = base + "/chat/completions";
if (key) headers["Authorization"] = "Bearer " + key;
const messages = [];
if (sys) messages.push({ role: "system", content: sys });
messages.push({ role: "user", content: promptStr });
bodyObj = { model, messages, max_tokens: maxTok, stream: true };
if (temp !== undefined) bodyObj.temperature = temp;
}
const init = { method: "POST", headers, body: JSON.stringify(bodyObj) };
if (controller) init.signal = controller.signal;
const res = await fetch(url, init);
if (!res.ok) return err("ai.stream HTTP " + res.status + ": " + (await res.text()).slice(0, 300));
if (!res.body || typeof res.body.getReader !== "function") {
const txt = await res.text();
emitChunk(txt);
return ok(txt);
}
const reader = res.body.getReader();
const dec = new TextDecoder("utf-8");
let buf = "";
let full = "";
while (true) {
const { done, value } = await reader.read();
if (done) break;
buf += dec.decode(value, { stream: true });
let nl;
while ((nl = buf.indexOf("\n")) >= 0) {
const line = buf.slice(0, nl).trim();
buf = buf.slice(nl + 1);
if (!line.startsWith("data:")) continue;
const payload = line.slice(5).trim();
if (!payload || payload === "[DONE]") continue;
try {
const ev = JSON.parse(payload);
let delta = "";
if (kind === "anthropic") {
if (ev.type === "content_block_delta" && ev.delta && typeof ev.delta.text === "string") delta = ev.delta.text;
} else if (kind === "gemini") {
const parts = ev.candidates?.[0]?.content?.parts || [];
delta = parts.map((p) => p.text || "").join("");
} else {
delta = ev.choices?.[0]?.delta?.content ?? "";
}
if (delta) { full += delta; emitChunk(delta); }
} catch (_) {}
}
}
return ok(full);
} catch (e) {
if (e && e.name === "AbortError") return err("ai.stream timed out after " + timeoutMs + "ms");
return err("ai.stream error: " + __ae_errmsg(e));
} finally {
if (timer) clearTimeout(timer);
}
},
async extract(dec, modelName, schemaJson, prompt, opts) {
const o = Object.assign({}, opts || {});
const contract = `Return ONLY a single valid JSON object matching Aether model ${modelName} with schema ${schemaJson}. No markdown fences, no commentary.`;
o.system = o.system ? `${o.system}\n\n${contract}` : contract;
const rawRes = await __ae_ai_complete_raw(prompt, o, true);
if (rawRes._tag === "Err") return rawRes;
const cleaned = __ae_ai_strip_fences(rawRes.value);
return __ae_json_decode(dec, cleaned);
},
async embed(text, opts) {
const o = opts || {};
const input = String(text ?? "");
if (__aeAiMocks !== null) {
const hit = __ae_ai_match_mock(input);
if (hit === undefined) return err("ai.embed blocked in tests: no ai.mock matches '" + input.slice(0, 80) + "'");
try {
const arr = JSON.parse(__ae_ai_strip_fences(hit));
if (!Array.isArray(arr) || !arr.every((n) => typeof n === "number" && Number.isFinite(n))) {
return err("ai.embed mock must be a JSON array of numbers");
}
return ok(arr);
} catch (e) {
return err("ai.embed invalid mock JSON: " + __ae_errmsg(e));
}
}
if (typeof fetch !== "function") return err("ai.embed: fetch is not available in this runtime");
const model = String(o.model || __ae_ai_env("AI_EMBED_MODEL") || "text-embedding-3-small");
const timeoutMs = Number(o.timeout_ms) > 0 ? Number(o.timeout_ms) : 30000;
const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
try {
const isGemini = model.toLowerCase().includes("gemini") || (!__ae_ai_env("OPENAI_API_KEY") && !__ae_ai_env("AI_API_KEY") && Boolean(__ae_ai_env("GEMINI_API_KEY")));
let url = "";
let headers = { "Content-Type": "application/json" };
let bodyObj = {};
if (isGemini) {
const key = __ae_ai_env("GEMINI_API_KEY") || __ae_ai_env("AI_API_KEY");
if (!key) return err("ai.embed: missing GEMINI_API_KEY");
const gModel = model.includes("embedding") ? model : "text-embedding-004";
const base = (__ae_ai_env("AI_BASE_URL") || "https://generativelanguage.googleapis.com/v1beta").replace(/\/+$/, "");
url = `${base}/models/${encodeURIComponent(gModel)}:embedContent?key=${encodeURIComponent(key)}`;
bodyObj = { content: { parts: [{ text: input }] } };
} else {
const key = __ae_ai_env("AI_API_KEY") || __ae_ai_env("OPENAI_API_KEY");
const base = (__ae_ai_env("AI_BASE_URL") || __ae_ai_env("OPENAI_BASE_URL") || "https://api.openai.com/v1").replace(/\/+$/, "");
if (!key && !base.includes("localhost") && !base.includes("127.0.0.1")) {
return err("ai.embed: missing OPENAI_API_KEY or AI_API_KEY");
}
url = base + "/embeddings";
if (key) headers["Authorization"] = "Bearer " + key;
bodyObj = { model, input };
}
const init = { method: "POST", headers, body: JSON.stringify(bodyObj) };
if (controller) init.signal = controller.signal;
const res = await fetch(url, init);
const body = await res.text();
if (!res.ok) return err("ai.embed HTTP " + res.status + ": " + body.slice(0, 300));
const parsed = JSON.parse(body);
const vec = isGemini ? parsed.embedding?.values : parsed.data?.[0]?.embedding;
if (!Array.isArray(vec)) return err("ai.embed: provider returned no embedding vector");
return ok(vec.map(Number));
} catch (e) {
if (e && e.name === "AbortError") return err("ai.embed timed out after " + timeoutMs + "ms");
return err("ai.embed error: " + __ae_errmsg(e));
} finally {
if (timer) clearTimeout(timer);
}
},
cosine(a, b) {
if (!Array.isArray(a) || !Array.isArray(b) || a.length === 0 || a.length !== b.length) return 0;
let dot = 0, na = 0, nb = 0;
for (let i = 0; i < a.length; i++) {
const x = Number(a[i]) || 0;
const y = Number(b[i]) || 0;
dot += x * y; na += x * x; nb += y * y;
}
const denom = Math.sqrt(na) * Math.sqrt(nb);
return denom > 0 ? dot / denom : 0;
},
mock(pattern, response) {
if (__aeAiMocks === null) __aeAiMocks = [];
__aeAiMocks.push({
pattern: String(pattern),
response: typeof response === "string" ? response : JSON.stringify(response === undefined ? "" : response),
});
},
};
const __aeMailbox = [];
let __aeEmailTestMode = false;
function __ae_email_reset() { __aeMailbox.length = 0; __aeEmailTestMode = true; }
const email = {
async send(a, b, c, d) {
const opts = (a && typeof a === "object" && !Array.isArray(a))
? a
: Object.assign({ to: a, subject: b, body: c }, d || {});
const to = String(opts.to || "").trim();
const subject = String(opts.subject || "").trim();
const body = String(opts.body ?? "");
const html = opts.html ? String(opts.html) : "";
const from = String(opts.from || __ae_ai_env("AETHER_EMAIL_FROM") || "noreply@aether.local");
if (!to) return err("email.send: 'to' address is required");
const msgId = "msg-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
const record = { id: msgId, to, from, subject, body, html, sent_at: new Date().toISOString() };
const resendKey = !__aeEmailTestMode ? __ae_ai_env("RESEND_API_KEY") : "";
const sgKey = !__aeEmailTestMode ? __ae_ai_env("SENDGRID_API_KEY") : "";
const pmKey = !__aeEmailTestMode ? __ae_ai_env("POSTMARK_TOKEN") : "";
try {
if (resendKey && typeof fetch === "function") {
const res = await fetch("https://api.resend.com/emails", {
method: "POST",
headers: { "Content-Type": "application/json", "Authorization": "Bearer " + resendKey },
body: JSON.stringify({ from, to: [to], subject, text: body, ...(html ? { html } : {}) }),
});
if (!res.ok) return err("Resend HTTP " + res.status + ": " + (await res.text()).slice(0, 200));
const j = await res.json();
return ok(String(j.id || msgId));
}
if (sgKey && typeof fetch === "function") {
const content = [{ type: "text/plain", value: body }];
if (html) content.push({ type: "text/html", value: html });
const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
method: "POST",
headers: { "Content-Type": "application/json", "Authorization": "Bearer " + sgKey },
body: JSON.stringify({ personalizations: [{ to: [{ email: to }] }], from: { email: from }, subject, content }),
});
if (!res.ok) return err("SendGrid HTTP " + res.status + ": " + (await res.text()).slice(0, 200));
return ok(msgId);
}
if (pmKey && typeof fetch === "function") {
const res = await fetch("https://api.postmarkapp.com/email", {
method: "POST",
headers: { "Content-Type": "application/json", "X-Postmark-Server-Token": pmKey },
body: JSON.stringify({ From: from, To: to, Subject: subject, TextBody: body, ...(html ? { HtmlBody: html } : {}) }),
});
if (!res.ok) return err("Postmark HTTP " + res.status + ": " + (await res.text()).slice(0, 200));
return ok(msgId);
}
__aeMailbox.push(record);
if (__aeMailbox.length > 200) __aeMailbox.shift();
return ok(msgId);
} catch (e) {
return err("email.send error: " + __ae_errmsg(e));
}
},
sent() { return __aeMailbox.length; },
last_to() { return __aeMailbox.length ? some(__aeMailbox[__aeMailbox.length - 1].to) : None; },
last_subject() { return __aeMailbox.length ? some(__aeMailbox[__aeMailbox.length - 1].subject) : None; },
};
function __ae_pure_sha256_bytes(bytes) {
const K = [
0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
];
const H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
const l = bytes.length;
const padLen = ((l + 9 + 63) & ~63);
const m = new Uint8Array(padLen);
m.set(bytes);
m[l] = 0x80;
const view = new DataView(m.buffer);
view.setUint32(padLen - 8, Math.floor((l * 8) / 0x100000000), false);
view.setUint32(padLen - 4, (l * 8) >>> 0, false);
const w = new Uint32Array(64);
for (let off = 0; off < padLen; off += 64) {
for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false);
for (let i = 16; i < 64; i++) {
const s0 = ((w[i-15]>>>7)|(w[i-15]<<25)) ^ ((w[i-15]>>>18)|(w[i-15]<<14)) ^ (w[i-15]>>>3);
const s1 = ((w[i-2]>>>17)|(w[i-2]<<15)) ^ ((w[i-2]>>>19)|(w[i-2]<<13)) ^ (w[i-2]>>>10);
w[i] = (w[i-16] + s0 + w[i-7] + s1) >>> 0;
}
let [a,b,c,d,e,f,g,h] = H;
for (let i = 0; i < 64; i++) {
const S1 = ((e>>>6)|(e<<26)) ^ ((e>>>11)|(e<<21)) ^ ((e>>>25)|(e<<7));
const ch = (e & f) ^ ((~e) & g);
const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
const S0 = ((a>>>2)|(a<<30)) ^ ((a>>>13)|(a<<19)) ^ ((a>>>22)|(a<<10));
const maj = (a & b) ^ (a & c) ^ (b & c);
const t2 = (S0 + maj) >>> 0;
h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
}
H[0]=(H[0]+a)>>>0; H[1]=(H[1]+b)>>>0; H[2]=(H[2]+c)>>>0; H[3]=(H[3]+d)>>>0;
H[4]=(H[4]+e)>>>0; H[5]=(H[5]+f)>>>0; H[6]=(H[6]+g)>>>0; H[7]=(H[7]+h)>>>0;
}
return H.map((x) => x.toString(16).padStart(8, "0")).join("");
}
const __ae_crypto = {
sha256(text) {
const s = String(text ?? "");
if (typeof crypto !== "undefined" && crypto && typeof crypto.createHash === "function") {
return crypto.createHash("sha256").update(s, "utf8").digest("hex");
}
return __ae_pure_sha256_bytes(new TextEncoder().encode(s));
},
base64_encode(text) {
const s = String(text ?? "");
if (typeof Buffer !== "undefined") return Buffer.from(s, "utf8").toString("base64");
let bin = "";
for (const b of new TextEncoder().encode(s)) bin += String.fromCharCode(b);
return btoa(bin);
},
base64_decode(b64) {
try {
const s = String(b64 ?? "").trim();
if (!/^[A-Za-z0-9+/]*={0,2}$/.test(s)) return err("Invalid base64 string");
if (typeof Buffer !== "undefined") return ok(Buffer.from(s, "base64").toString("utf8"));
const bin = atob(s);
const bytes = new Uint8Array(bin.length);
for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
return ok(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
} catch (e) {
return err("Invalid base64: " + __ae_errmsg(e));
}
},
uuid() { return rand.uuid(); },
encrypt(plaintext) {
if (typeof crypto === "undefined" || typeof crypto.createCipheriv !== "function") {
return err("crypto.encrypt requires Node/Bun server runtime");
}
try {
const secret = __ae_ai_env("AETHER_AUTH_SECRET") || "aether-dev-secret-change-me";
const key = crypto.createHash("sha256").update(secret, "utf8").digest();
const iv = crypto.randomBytes(12);
const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
const ct = Buffer.concat([cipher.update(String(plaintext ?? ""), "utf8"), cipher.final()]);
const tag = cipher.getAuthTag();
return ok(`v1.${iv.toString("base64")}.${tag.toString("base64")}.${ct.toString("base64")}`);
} catch (e) {
return err("crypto.encrypt failed: " + __ae_errmsg(e));
}
},
decrypt(payload) {
if (typeof crypto === "undefined" || typeof crypto.createDecipheriv !== "function") {
return err("crypto.decrypt requires Node/Bun server runtime");
}
try {
const parts = String(payload ?? "").split(".");
if (parts.length !== 4 || parts[0] !== "v1") return err("Invalid ciphertext format");
const secret = __ae_ai_env("AETHER_AUTH_SECRET") || "aether-dev-secret-change-me";
const key = crypto.createHash("sha256").update(secret, "utf8").digest();
const iv = Buffer.from(parts[1], "base64");
const tag = Buffer.from(parts[2], "base64");
const ct = Buffer.from(parts[3], "base64");
const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
decipher.setAuthTag(tag);
const plain = Buffer.concat([decipher.update(ct), decipher.final()]).toString("utf8");
return ok(plain);
} catch (e) {
return err("crypto.decrypt failed: " + __ae_errmsg(e));
}
},
};
function __ae_db_plain(v) {
if (v && typeof v === "object" && v._tag === "Some") return v.value;
if (v === undefined || (v && typeof v === "object" && v._tag === "None")) return null;
return v;
}
function __ae_db_is_thenable(v) {
return Boolean(v && typeof v === "object" && typeof v.then === "function");
}
function createJsonDb(filePath = null) {
let tables = new Map();
let schema = {};
const txStack = [];
const txDirty = [];
const listeners = new Set();
function emitChange(models) {
if (!models || models.length === 0) return;
for (const fn of listeners) {
try { fn(models); } catch (_) {}
}
}
function recordWrite(name) {
if (txDirty.length > 0) txDirty[txDirty.length - 1].add(String(name));
else emitChange([String(name)]);
}
if (filePath && typeof __aeNodeFs !== "undefined" && __aeNodeFs.existsSync(filePath)) {
const raw = JSON.parse(__aeNodeFs.readFileSync(filePath, "utf8"));
for (const [k, v] of Object.entries(raw)) {
if (Array.isArray(v)) tables.set(k, v);
}
}
function cloneTables(src) {
const copy = new Map();
for (const [k, v] of src.entries()) copy.set(k, [...v]);
return copy;
}
function persist(nextTables) {
if (filePath && typeof __aeNodeFs !== "undefined") {
const dir = path.dirname(filePath);
__aeNodeFs.mkdirSync(dir, { recursive: true });
const obj = {};
for (const [k, v] of nextTables.entries()) obj[k] = v;
const tmp = path.join(
dir,
`.${path.basename(filePath)}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`
);
try {
__aeNodeFs.writeFileSync(tmp, JSON.stringify(obj, null, 2), "utf8");
__aeNodeFs.renameSync(tmp, filePath);
} catch (e) {
try { if (__aeNodeFs.existsSync(tmp)) __aeNodeFs.unlinkSync(tmp); } catch (_) {}
throw e;
}
}
}
function commitSnapshot(nextTables) {
if (txStack.length === 0) persist(nextTables);
tables = nextTables;
}
function table(name) {
if (!tables.has(name)) tables.set(name, []);
return tables.get(name);
}
function requireId(op, name, record) {
if (!record || record.id === undefined || record.id === null) {
throw new Error(`${op}("${name}") requires a record with an 'id'`);
}
}
function splitFilterKey(name, k) {
const t = schema[name];
if (t && t.fields.some((f) => f.name === k)) return [k, "eq"];
for (const [suf, op] of [["_contains", "contains"], ["_gte", "gte"], ["_lte", "lte"], ["_gt", "gt"], ["_lt", "lt"], ["_ne", "ne"], ["_in", "in"]]) {
if (k.endsWith(suf) && k.length > suf.length) return [k.slice(0, -suf.length), op];
}
return [k, "eq"];
}
function isQueryOpt(name, k) {
const t = schema[name];
return (k === "order_by" || k === "limit" || k === "offset") && !(t && t.fields.some((f) => f.name === k));
}
function parseQueryOpts(name, filters, allowOrder, allowPaging) {
let orderCol = null, orderDesc = false, limit = null, offset = null;
const preds = [];
const t = schema[name];
for (const k of Object.keys(filters || {})) {
if (isQueryOpt(name, k)) {
const val = filters[k];
if (k === "order_by") {
if (!allowOrder) throw new Error(`db: 'order_by' is not supported here`);
if (val !== undefined && val !== null && val !== "") {
const raw = String(val);
orderDesc = raw.startsWith("-");
orderCol = orderDesc ? raw.slice(1) : raw;
if (t && !t.fields.some((f) => f.name === orderCol)) {
throw new Error(`db: model '${name}' has no field '${orderCol}' for order_by`);
}
}
} else if (k === "limit") {
if (!allowPaging) throw new Error(`db: 'limit' is only supported on db.where`);
if (val !== undefined && val !== null) {
if (typeof val !== "number" || !Number.isInteger(val) || val < 0) throw new Error(`db: 'limit' must be a non-negative Int`);
limit = val;
}
} else if (k === "offset") {
if (!allowPaging) throw new Error(`db: 'offset' is only supported on db.where`);
if (val !== undefined && val !== null) {
if (typeof val !== "number" || !Number.isInteger(val) || val < 0) throw new Error(`db: 'offset' must be a non-negative Int`);
offset = val;
}
}
continue;
}
const [col, op] = splitFilterKey(name, k);
if (t && !t.fields.some((f) => f.name === col)) {
throw new Error(`db: model '${name}' has no field '${col}'`);
}
preds.push([col, op, filters[k]]);
}
return { preds, orderCol, orderDesc, limit, offset };
}
function matchesPreds(row, preds) {
for (const [col, op, rawVal] of preds) {
const rv = __ae_db_plain(row ? row[col] : undefined);
if (op === "eq") {
if (!__ae_eq(rv, __ae_db_plain(rawVal))) return false;
} else if (op === "ne") {
if (__ae_eq(rv, __ae_db_plain(rawVal))) return false;
} else if (op === "contains") {
const needle = String(rawVal ?? "").toLowerCase();
if (typeof rv !== "string" || !rv.toLowerCase().includes(needle)) return false;
} else if (op === "in") {
if (!Array.isArray(rawVal)) throw new Error(`db: '_in' filter on '${col}' expects a List`);
if (!rawVal.some((item) => __ae_eq(rv, __ae_db_plain(item)))) return false;
} else {
const cv = __ae_db_plain(rawVal);
if (rv === null || rv === undefined || cv === null || cv === undefined) return false;
if (op === "gt" && !(rv > cv)) return false;
if (op === "gte" && !(rv >= cv)) return false;
if (op === "lt" && !(rv < cv)) return false;
if (op === "lte" && !(rv <= cv)) return false;
}
}
return true;
}
function applyOrderAndPaging(rows, opts) {
let out = rows;
if (opts.orderCol) {
const col = opts.orderCol;
const desc = opts.orderDesc;
out = [...out].sort((a, b) => {
const av = __ae_db_plain(a ? a[col] : undefined);
const bv = __ae_db_plain(b ? b[col] : undefined);
if (av === null && bv === null) return 0;
if (av === null) return desc ? 1 : -1;
if (bv === null) return desc ? -1 : 1;
if (av < bv) return desc ? 1 : -1;
if (av > bv) return desc ? -1 : 1;
return 0;
});
}
if (opts.offset !== null || opts.limit !== null) {
const start = opts.offset || 0;
out = opts.limit !== null ? out.slice(start, start + opts.limit) : out.slice(start);
}
return out;
}
function checkUnique(op, name, record, skipId) {
const t = schema[name];
if (!t) return;
const rows = table(name);
for (const f of t.fields) {
if (!f.unique) continue;
const v = __ae_db_plain(record[f.name]);
if (v === null || v === undefined) continue;
if (rows.some((r) => r && r.id !== skipId && __ae_eq(__ae_db_plain(r[f.name]), v))) {
throw new Error(`${op} failed: UNIQUE constraint failed: ${name}.${f.name}`);
}
}
}
function checkForeignKeys(op, name, record, tablesRef) {
const t = schema[name];
if (!t) return;
for (const f of t.fields) {
if (!f.ref) continue;
const v = __ae_db_plain(record[f.name]);
if (v === null || v === undefined) continue;
const parentRows = tablesRef.get(f.ref.model) || [];
if (!parentRows.some((r) => r && r.id === v)) {
throw new Error(`${op} failed: FOREIGN KEY constraint failed: ${name}.${f.name} -> ${f.ref.model}.id`);
}
}
}
function applyDeleteCascade(next, parentName, deletedIds, dirty) {
if (!deletedIds || deletedIds.size === 0) return;
for (const [childName, childDef] of Object.entries(schema)) {
const childRows = next.get(childName);
if (!childRows || childRows.length === 0) continue;
for (const f of childDef.fields) {
if (!f.ref || f.ref.model !== parentName) continue;
const matching = childRows.filter((r) => r && deletedIds.has(__ae_db_plain(r[f.name])));
if (matching.length === 0) continue;
if (f.ref.onDelete === "restrict") {
throw new Error(`db.delete failed: FOREIGN KEY constraint failed: ${childName}.${f.name} references ${parentName}`);
} else if (f.ref.onDelete === "set_null") {
for (const r of matching) r[f.name] = None;
dirty.add(childName);
} else if (f.ref.onDelete === "cascade") {
const childIds = new Set(matching.map((r) => r.id));
next.set(childName, childRows.filter((r) => !childIds.has(r.id)));
dirty.add(childName);
applyDeleteCascade(next, childName, childIds, dirty);
}
}
}
}
return {
driver: "json",
__onChange(fn) {
listeners.add(fn);
return () => listeners.delete(fn);
},
__init(nextSchema) {
schema = nextSchema || {};
},
all(name) {
return [...table(name)];
},
find(name, id) {
const found = table(name).find((row) => row && row.id === id);
return found !== undefined ? some(found) : None;
},
exists(name, id) {
return table(name).some((row) => row && row.id === id);
},
children(name, fkField, parentId) {
return table(name).filter((row) => row && row[fkField] === parentId);
},
parent(name, fkId) {
if (fkId === null || fkId === undefined || (fkId && fkId._tag === "None")) return None;
const key = fkId && fkId._tag === "Some" ? fkId.value : fkId;
if (key === null || key === undefined || key === "") return None;
return this.find(name, key);
},
where(name, filters) {
const opts = parseQueryOpts(name, filters, true, true);
return applyOrderAndPaging(table(name).filter((row) => matchesPreds(row, opts.preds)), opts);
},
first(name, filters) {
const opts = parseQueryOpts(name, filters, true, false);
const list = applyOrderAndPaging(table(name).filter((row) => matchesPreds(row, opts.preds)), opts);
return list.length > 0 ? some(list[0]) : None;
},
count(name, filters) {
if (!filters) return table(name).length;
const opts = parseQueryOpts(name, filters, false, false);
return table(name).filter((row) => matchesPreds(row, opts.preds)).length;
},
search(name, query, opts) {
const q = String(query ?? "").trim().toLowerCase();
const o = opts || {};
let rows = table(name).slice();
if (q.length > 0) {
rows = rows.filter((row) => {
if (!row || typeof row !== "object") return false;
for (const k of Object.keys(row)) {
const v = __ae_db_plain(row[k]);
if (typeof v === "string" && v.toLowerCase().includes(q)) return true;
}
return false;
});
}
const off = o.offset != null ? Math.max(0, Number(o.offset) || 0) : 0;
if (off > 0) rows = rows.slice(off);
if (o.limit != null) rows = rows.slice(0, Math.max(0, Number(o.limit) || 0));
return rows;
},
insert(name, record) {
requireId("db.insert", name, record);
if (table(name).some((row) => row && row.id === record.id)) {
throw new Error(`db.insert failed: duplicate id '${record.id}' in table '${name}' (use db.upsert to replace)`);
}
checkUnique("db.insert", name, record, null);
const next = cloneTables(tables);
if (!next.has(name)) next.set(name, []);
next.get(name).push(record);
checkForeignKeys("db.insert", name, record, next);
commitSnapshot(next);
recordWrite(name);
return record;
},
upsert(name, record) {
requireId("db.upsert", name, record);
checkUnique("db.upsert", name, record, record.id);
const next = cloneTables(tables);
if (!next.has(name)) next.set(name, []);
const rows = next.get(name);
const idx = rows.findIndex((row) => row && row.id === record.id);
if (idx >= 0) rows[idx] = record;
else rows.push(record);
checkForeignKeys("db.upsert", name, record, next);
commitSnapshot(next);
recordWrite(name);
return record;
},
update(name, id, record) {
checkUnique("db.update", name, record, id);
const next = cloneTables(tables);
if (!next.has(name)) next.set(name, []);
const rows = next.get(name);
const idx = rows.findIndex((row) => row && row.id === id);
if (idx >= 0) {
rows[idx] = record;
checkForeignKeys("db.update", name, record, next);
commitSnapshot(next);
recordWrite(name);
}
return record;
},
patch(name, id, fields) {
const next = cloneTables(tables);
const rows = next.get(name);
if (!rows) return None;
const idx = rows.findIndex((row) => row && row.id === id);
if (idx < 0) return None;
const merged = { ...rows[idx], ...(fields || {}), id };
checkUnique("db.patch", name, merged, id);
rows[idx] = merged;
checkForeignKeys("db.patch", name, merged, next);
commitSnapshot(next);
recordWrite(name);
return some(merged);
},
delete(name, id) {
const next = cloneTables(tables);
if (!next.has(name)) return false;
const rows = next.get(name);
const idx = rows.findIndex((row) => row && row.id === id);
if (idx >= 0) {
rows.splice(idx, 1);
const dirty = new Set();
applyDeleteCascade(next, name, new Set([id]), dirty);
commitSnapshot(next);
recordWrite(name);
for (const m of dirty) recordWrite(m);
return true;
}
return false;
},
delete_where(name, filters) {
const opts = parseQueryOpts(name, filters || {}, false, false);
const next = cloneTables(tables);
const rows = next.get(name);
if (!rows || rows.length === 0) return 0;
const keep = [];
const removedIds = new Set();
for (const r of rows) {
if (matchesPreds(r, opts.preds)) removedIds.add(r.id);
else keep.push(r);
}
if (removedIds.size === 0) return 0;
next.set(name, keep);
const dirty = new Set();
applyDeleteCascade(next, name, removedIds, dirty);
commitSnapshot(next);
recordWrite(name);
for (const m of dirty) recordWrite(m);
return removedIds.size;
},
transaction(fn) {
txStack.push(tables);
txDirty.push(new Set());
let result;
try {
result = fn();
} catch (e) {
tables = txStack.pop();
txDirty.pop();
if (e && e.__aeBail === true) return e.v;
throw e;
}
if (__ae_db_is_thenable(result)) {
tables = txStack.pop();
txDirty.pop();
throw new Error("db.transaction callback must be synchronous");
}
if (result && result._tag === "Err") {
tables = txStack.pop();
txDirty.pop();
return result;
}
const snapshot = txStack.pop();
const dirty = txDirty.pop();
if (txStack.length === 0) {
try {
persist(tables);
} catch (e) {
tables = snapshot;
throw e;
}
if (dirty && dirty.size > 0) emitChange(Array.from(dirty));
} else if (dirty && dirty.size > 0) {
for (const m of dirty) txDirty[txDirty.length - 1].add(m);
}
return result;
},
reset() {
txStack.length = 0;
txDirty.length = 0;
commitSnapshot(new Map());
}
};
}
function createSqliteDb(SqliteCtor, dbPath) {
if (dbPath !== ":memory:" && typeof __aeNodeFs !== "undefined" && typeof path !== "undefined") {
__aeNodeFs.mkdirSync(path.dirname(dbPath), { recursive: true });
}
const conn = new SqliteCtor(dbPath);
try { conn.exec("PRAGMA foreign_keys = ON;"); } catch (_) {}
if (dbPath !== ":memory:") {
try {
conn.exec("PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 5000;");
} catch (_) {}
}
const SQL_TYPE = { text: "TEXT", int: "INTEGER", bool: "INTEGER", real: "REAL", json: "TEXT" };
let schema = {};
let seq = 0;
let txDepth = 0;
const txDirty = [];
const listeners = new Set();
const stmtCache = new Map();
function emitChange(models) {
if (!models || models.length === 0) return;
for (const fn of listeners) {
try { fn(models); } catch (_) {}
}
}
function recordWrite(name) {
if (txDirty.length > 0) txDirty[txDirty.length - 1].add(String(name));
else emitChange([String(name)]);
}
const q = (ident) => '"' + String(ident).replace(/"/g, '""') + '"';
function prep(sql) {
let stmt = stmtCache.get(sql);
if (!stmt) {
stmt = conn.prepare(sql);
stmtCache.set(sql, stmt);
}
return stmt;
}
function tableOf(name) {
const t = schema[String(name)];
if (!t) throw new Error(`db: unknown table '${name}' (declare a model with an 'id' field)`);
return t;
}
function enc(f, value) {
const v = f.opt ? __ae_db_plain(value) : value;
if (v === undefined || v === null) return null;
switch (f.kind) {
case "bool": return v ? 1 : 0;
case "json": return JSON.stringify(v);
case "int":
case "real": return typeof v === "number" ? v : Number(v);
default: return typeof v === "string" ? v : String(v);
}
}
function dec(f, raw) {
if (raw === null || raw === undefined) {
if (f.opt) return None;
return f.def ? f.def() : null;
}
let v;
switch (f.kind) {
case "bool": v = Number(raw) !== 0; break;
case "json": v = JSON.parse(raw); break;
case "int":
case "real": v = Number(raw); break;
default: v = raw;
}
return f.opt ? some(v) : v;
}
function hydrate(t, row) {
const out = {};
for (const f of t.fields) out[f.name] = dec(f, row[f.name]);
return out;
}
function valueFor(f, record) {
const v = record[f.name];
return v === undefined && f.def ? f.def() : v;
}
function ensureIndexes(t) {
for (const f of t.cols) {
if (f.unique) {
conn.exec(`CREATE UNIQUE INDEX IF NOT EXISTS ${q("uidx_" + t.name + "_" + f.name)} ON ${q(t.name)}(${q(f.name)})`);
} else if (f.indexed) {
conn.exec(`CREATE INDEX IF NOT EXISTS ${q("idx_" + t.name + "_" + f.name)} ON ${q(t.name)}(${q(f.name)})`);
}
}
}
function createTable(t) {
const cols = t.cols.map((f) => {
let def = `, ${q(f.name)} ${SQL_TYPE[f.kind]}`;
if (f.ref) {
const act = f.ref.onDelete === "cascade" ? "CASCADE" : f.ref.onDelete === "set_null" ? "SET NULL" : "RESTRICT";
def += ` REFERENCES ${q(f.ref.model)}(id) ON DELETE ${act}`;
}
return def;
}).join("");
conn.exec(`CREATE TABLE IF NOT EXISTS ${q(t.name)} (id TEXT PRIMARY KEY, _seq INTEGER NOT NULL${cols})`);
conn.exec(`CREATE INDEX IF NOT EXISTS ${q("idx_" + t.name + "_seq")} ON ${q(t.name)}(_seq)`);
ensureIndexes(t);
}
function markDependentTablesDirty(parentName, visited = new Set()) {
for (const t of Object.values(schema)) {
if (visited.has(t.name)) continue;
for (const f of t.cols) {
if (f.ref && f.ref.model === parentName && (f.ref.onDelete === "cascade" || f.ref.onDelete === "set_null")) {
visited.add(t.name);
recordWrite(t.name);
if (f.ref.onDelete === "cascade") markDependentTablesDirty(t.name, visited);
break;
}
}
}
}
function insertRow(t, record, seqVal, conflict) {
const names = ["id", "_seq", ...t.cols.map((f) => f.name)];
const sql = `INSERT ${conflict}INTO ${q(t.name)} (${names.map(q).join(", ")}) VALUES (${names.map(() => "?").join(", ")})`;
return prep(sql).run(String(record.id), seqVal, ...t.cols.map((f) => enc(f, valueFor(f, record))));
}
function tableExists(name) {
return Boolean(prep("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?").get(String(name)));
}
function migrateLegacy() {
if (!tableExists("aether_records")) return;
const rows = conn.prepare("SELECT table_name, id, seq, data FROM aether_records ORDER BY seq ASC").all();
let moved = 0;
for (const r of rows) {
const t = schema[r.table_name];
if (!t) continue;
let rec;
try { rec = JSON.parse(r.data); } catch (_) { continue; }
if (!rec || typeof rec !== "object") continue;
if (rec.id === undefined || rec.id === null) rec.id = r.id;
insertRow(t, rec, Number(r.seq), "OR IGNORE ");
moved++;
}
const backup = tableExists("aether_records_v04") ? `aether_records_v04_${Date.now()}` : "aether_records_v04";
conn.exec("DROP INDEX IF EXISTS idx_aether_table_seq");
conn.exec(`ALTER TABLE aether_records RENAME TO ${q(backup)}`);
console.log(`[aether] Migrated ${moved} legacy record(s) into per-model tables (backup kept in '${backup}')`);
}
function migrate(nextSchema) {
schema = {};
for (const [name, def] of Object.entries(nextSchema || {})) {
const fields = def.fields;
schema[name] = {
name,
fields,
cols: fields.filter((f) => f.name !== "id"),
byName: new Map(fields.map((f) => [f.name, f])),
};
}
stmtCache.clear();
conn.exec("BEGIN IMMEDIATE");
try {
for (const t of Object.values(schema)) {
const info = conn.prepare(`PRAGMA table_info(${q(t.name)})`).all();
if (info.length === 0) {
createTable(t);
continue;
}
const existing = new Map(info.map((c) => [String(c.name), String(c.type || "").toUpperCase()]));
if (!existing.has("id") || !existing.has("_seq")) {
throw new Error(`table '${t.name}' already exists but was not created by Aether`);
}
const rowCount = Number(conn.prepare(`SELECT COUNT(*) AS c FROM ${q(t.name)}`).get().c);
const changed = t.cols.find((f) => existing.has(f.name) && existing.get(f.name) !== SQL_TYPE[f.kind]);
if (changed) {
if (rowCount > 0) {
throw new Error(
`field '${t.name}.${changed.name}' changed storage type from ${existing.get(changed.name)} to ${SQL_TYPE[changed.kind]} ` +
`but table '${t.name}' has ${rowCount} row(s); migrate the data manually or restore the previous field type`
);
}
conn.exec(`DROP TABLE ${q(t.name)}`);
createTable(t);
continue;
}
for (const f of t.cols) {
if (existing.has(f.name)) continue;
if (rowCount > 0 && !f.opt && !f.def) {
throw new Error(
`model '${t.name}' added required field '${f.name}' but table '${t.name}' has ${rowCount} existing row(s); ` +
`give it a default ('${f.name}: Type = value') or make it Option<Type>`
);
}
conn.exec(`ALTER TABLE ${q(t.name)} ADD COLUMN ${q(f.name)} ${SQL_TYPE[f.kind]}`);
if (rowCount > 0 && f.def) {
conn.prepare(`UPDATE ${q(t.name)} SET ${q(f.name)} = ? WHERE ${q(f.name)} IS NULL`).run(enc(f, f.def()));
}
}
ensureIndexes(t);
}
migrateLegacy();
conn.exec("COMMIT");
} catch (e) {
try { conn.exec("ROLLBACK"); } catch (_) {}
throw new Error("Aether schema migration failed: " + (e && e.message ? e.message : e));
}
stmtCache.clear();
seq = 0;
for (const t of Object.values(schema)) {
const row = conn.prepare(`SELECT COALESCE(MAX(_seq), 0) AS m FROM ${q(t.name)}`).get();
seq = Math.max(seq, row ? Number(row.m) : 0);
}
}
function splitKey(t, k) {
if (t.byName.has(k)) return [k, "eq"];
for (const [suf, op] of [["_contains", "contains"], ["_gte", "gte"], ["_lte", "lte"], ["_gt", "gt"], ["_lt", "lt"], ["_ne", "ne"], ["_in", "in"]]) {
if (k.endsWith(suf) && k.length > suf.length) return [k.slice(0, -suf.length), op];
}
return [k, "eq"];
}
function buildQuery(t, filters, allowOrder, allowPaging) {
const clauses = [];
const params = [];
let orderSql = " ORDER BY _seq ASC";
let limit = null;
let offset = null;
for (const k of Object.keys(filters || {})) {
if ((k === "order_by" || k === "limit" || k === "offset") && !t.byName.has(k)) {
const val = filters[k];
if (k === "order_by") {
if (!allowOrder) throw new Error(`db: 'order_by' is not supported here`);
if (val !== undefined && val !== null && val !== "") {
const raw = String(val);
const desc = raw.startsWith("-");
const col = desc ? raw.slice(1) : raw;
const f = t.byName.get(col);
if (!f) throw new Error(`db: model '${t.name}' has no field '${col}' for order_by`);
if (f.kind === "json") throw new Error(`db: field '${t.name}.${col}' is not a scalar column and cannot be ordered`);
orderSql = ` ORDER BY ${q(col)} ${desc ? "DESC" : "ASC"}, _seq ASC`;
}
} else if (k === "limit") {
if (!allowPaging) throw new Error(`db: 'limit' is only supported on db.where`);
if (val !== undefined && val !== null) {
if (typeof val !== "number" || !Number.isInteger(val) || val < 0) throw new Error(`db: 'limit' must be a non-negative Int`);
limit = val;
}
} else if (k === "offset") {
if (!allowPaging) throw new Error(`db: 'offset' is only supported on db.where`);
if (val !== undefined && val !== null) {
if (typeof val !== "number" || !Number.isInteger(val) || val < 0) throw new Error(`db: 'offset' must be a non-negative Int`);
offset = val;
}
}
continue;
}
const [col, op] = splitKey(t, k);
const f = t.byName.get(col);
if (!f) throw new Error(`db: model '${t.name}' has no field '${col}'`);
if (f.kind === "json") throw new Error(`db: field '${t.name}.${col}' is not a scalar column and cannot be filtered`);
const val = filters[k];
if (op === "eq") {
const raw = enc({ kind: f.kind, opt: true }, val);
if (raw === null) clauses.push(`${q(col)} IS NULL`);
else { clauses.push(`${q(col)} = ?`); params.push(raw); }
} else if (op === "ne") {
const raw = enc({ kind: f.kind, opt: true }, val);
if (raw === null) clauses.push(`${q(col)} IS NOT NULL`);
else { clauses.push(`(${q(col)} IS NULL OR ${q(col)} != ?)`); params.push(raw); }
} else if (op === "contains") {
const esc = String(val ?? "").toLowerCase().replace(/[\\%_]/g, "\\$&");
clauses.push(`LOWER(${q(col)}) LIKE ? ESCAPE '\\'`);
params.push(`%${esc}%`);
} else if (op === "in") {
if (!Array.isArray(val)) throw new Error(`db: '_in' filter on '${t.name}.${col}' expects a List`);
const encoded = val.map((item) => enc({ kind: f.kind, opt: true }, item));
const hasNull = encoded.some((x) => x === null);
const nonNull = encoded.filter((x) => x !== null);
if (!hasNull && nonNull.length === 0) {
clauses.push("1 = 0");
} else {
const parts = [];
if (hasNull) parts.push(`${q(col)} IS NULL`);
if (nonNull.length > 0) {
parts.push(`${q(col)} IN (${nonNull.map(() => "?").join(", ")})`);
params.push(...nonNull);
}
clauses.push(parts.length > 1 ? `(${parts.join(" OR ")})` : parts[0]);
}
} else {
const raw = enc({ kind: f.kind, opt: true }, val);
if (raw === null) {
clauses.push("1 = 0");
} else {
const sym = op === "gt" ? ">" : op === "gte" ? ">=" : op === "lt" ? "<" : "<=";
clauses.push(`${q(col)} ${sym} ?`);
params.push(raw);
}
}
}
const whereSql = clauses.length ? " WHERE " + clauses.join(" AND ") : "";
let pageSql = "";
if (allowPaging) {
if (limit !== null && offset !== null) {
pageSql = " LIMIT ? OFFSET ?";
params.push(limit, offset);
} else if (limit !== null) {
pageSql = " LIMIT ?";
params.push(limit);
} else if (offset !== null) {
pageSql = " LIMIT -1 OFFSET ?";
params.push(offset);
}
}
return { whereSql, orderSql: allowOrder ? orderSql : "", pageSql, params };
}
function rollbackTo(depth) {
if (depth === 0) {
conn.exec("ROLLBACK");
} else {
conn.exec(`ROLLBACK TO SAVEPOINT ae_${depth}`);
conn.exec(`RELEASE SAVEPOINT ae_${depth}`);
}
}
return {
driver: "sqlite",
__onChange(fn) {
listeners.add(fn);
return () => listeners.delete(fn);
},
__init(nextSchema) {
migrate(nextSchema);
},
all(name) {
const t = tableOf(name);
return prep(`SELECT * FROM ${q(t.name)} ORDER BY _seq ASC`).all().map((r) => hydrate(t, r));
},
find(name, id) {
const t = tableOf(name);
const row = prep(`SELECT * FROM ${q(t.name)} WHERE id = ?`).get(String(id));
return row ? some(hydrate(t, row)) : None;
},
exists(name, id) {
const t = tableOf(name);
return Boolean(prep(`SELECT 1 AS x FROM ${q(t.name)} WHERE id = ?`).get(String(id)));
},
children(name, fkField, parentId) {
return this.where(name, { [String(fkField)]: parentId });
},
parent(name, fkId) {
if (fkId === null || fkId === undefined || (fkId && fkId._tag === "None")) return None;
const key = fkId && fkId._tag === "Some" ? fkId.value : fkId;
if (key === null || key === undefined || key === "") return None;
return this.find(name, key);
},
where(name, filters) {
const t = tableOf(name);
const b = buildQuery(t, filters, true, true);
return prep(`SELECT * FROM ${q(t.name)}${b.whereSql}${b.orderSql}${b.pageSql}`).all(...b.params).map((r) => hydrate(t, r));
},
first(name, filters) {
const t = tableOf(name);
const b = buildQuery(t, filters, true, false);
const row = prep(`SELECT * FROM ${q(t.name)}${b.whereSql}${b.orderSql} LIMIT 1`).get(...b.params);
return row ? some(hydrate(t, row)) : None;
},
count(name, filters) {
const t = tableOf(name);
const b = buildQuery(t, filters, false, false);
const row = prep(`SELECT COUNT(*) AS c FROM ${q(t.name)}${b.whereSql}`).get(...b.params);
return row ? Number(row.c) : 0;
},
search(name, query, opts) {
const t = tableOf(name);
const needle = String(query ?? "").trim().toLowerCase();
const o = opts || {};
const params = [];
let whereSql = "";
if (needle.length > 0) {
const textCols = t.fields.filter((f) => f.kind === "text" || f.kind === "json");
if (textCols.length === 0) return [];
const pat = `%${needle}%`;
whereSql = " WHERE (" + textCols.map((f) => {
params.push(pat);
return `LOWER(COALESCE(CAST(${q(f.name)} AS TEXT), '')) LIKE ?`;
}).join(" OR ") + ")";
}
let pageSql = "";
if (o.limit != null) {
pageSql += ` LIMIT ${Math.max(0, Number(o.limit) || 0)}`;
if (o.offset != null) pageSql += ` OFFSET ${Math.max(0, Number(o.offset) || 0)}`;
} else if (o.offset != null) {
pageSql += ` LIMIT -1 OFFSET ${Math.max(0, Number(o.offset) || 0)}`;
}
return prep(`SELECT * FROM ${q(t.name)}${whereSql} ORDER BY _seq ASC${pageSql}`).all(...params).map((r) => hydrate(t, r));
},
insert(name, record) {
const t = tableOf(name);
if (!record || record.id === undefined || record.id === null) {
throw new Error(`db.insert("${t.name}") requires a record with an 'id'`);
}
if (prep(`SELECT 1 AS x FROM ${q(t.name)} WHERE id = ?`).get(String(record.id))) {
throw new Error(`db.insert failed: duplicate id '${record.id}' in table '${t.name}' (use db.upsert to replace)`);
}
insertRow(t, record, ++seq, "");
recordWrite(t.name);
return record;
},
upsert(name, record) {
const t = tableOf(name);
if (!record || record.id === undefined || record.id === null) {
throw new Error(`db.upsert("${t.name}") requires a record with an 'id'`);
}
const names = ["id", "_seq", ...t.cols.map((f) => f.name)];
const action = t.cols.length
? "DO UPDATE SET " + t.cols.map((f) => `${q(f.name)} = excluded.${q(f.name)}`).join(", ")
: "DO NOTHING";
const sql = `INSERT INTO ${q(t.name)} (${names.map(q).join(", ")}) VALUES (${names.map(() => "?").join(", ")}) ON CONFLICT(id) ${action}`;
prep(sql).run(String(record.id), ++seq, ...t.cols.map((f) => enc(f, valueFor(f, record))));
recordWrite(t.name);
return record;
},
update(name, id, record) {
const t = tableOf(name);
if (t.cols.length === 0) return record;
const sql = `UPDATE ${q(t.name)} SET ${t.cols.map((f) => `${q(f.name)} = ?`).join(", ")} WHERE id = ?`;
const res = prep(sql).run(...t.cols.map((f) => enc(f, valueFor(f, record))), String(id));
if (Number(res && res.changes) > 0) recordWrite(t.name);
return record;
},
patch(name, id, fields) {
const t = tableOf(name);
const keys = Object.keys(fields || {}).filter((k) => k !== "id");
if (keys.length === 0) {
const cur = prep(`SELECT * FROM ${q(t.name)} WHERE id = ?`).get(String(id));
return cur ? some(hydrate(t, cur)) : None;
}
const cols = keys.map((k) => {
const f = t.byName.get(k);
if (!f) throw new Error(`db.patch: model '${t.name}' has no field '${k}'`);
return f;
});
const sql = `UPDATE ${q(t.name)} SET ${cols.map((f) => `${q(f.name)} = ?`).join(", ")} WHERE id = ?`;
const res = prep(sql).run(...cols.map((f) => enc(f, fields[f.name])), String(id));
if (Number(res && res.changes) === 0) return None;
recordWrite(t.name);
const updated = prep(`SELECT * FROM ${q(t.name)} WHERE id = ?`).get(String(id));
return updated ? some(hydrate(t, updated)) : None;
},
delete(name, id) {
const t = tableOf(name);
const res = prep(`DELETE FROM ${q(t.name)} WHERE id = ?`).run(String(id));
const deleted = Number(res && res.changes) > 0;
if (deleted) {
recordWrite(t.name);
markDependentTablesDirty(t.name);
}
return deleted;
},
delete_where(name, filters) {
const t = tableOf(name);
const b = buildQuery(t, filters || {}, false, false);
const res = prep(`DELETE FROM ${q(t.name)}${b.whereSql}`).run(...b.params);
const count = Number(res && res.changes) || 0;
if (count > 0) {
recordWrite(t.name);
markDependentTablesDirty(t.name);
}
return count;
},
transaction(fn) {
const depth = txDepth;
conn.exec(depth === 0 ? "BEGIN IMMEDIATE" : `SAVEPOINT ae_${depth}`);
txDepth = depth + 1;
txDirty.push(new Set());
let result;
try {
result = fn();
} catch (e) {
txDepth = depth;
txDirty.pop();
rollbackTo(depth);
if (e && e.__aeBail === true) return e.v;
throw e;
}
txDepth = depth;
if (__ae_db_is_thenable(result)) {
txDirty.pop();
rollbackTo(depth);
throw new Error("db.transaction callback must be synchronous");
}
if (result && result._tag === "Err") {
txDirty.pop();
rollbackTo(depth);
return result;
}
conn.exec(depth === 0 ? "COMMIT" : `RELEASE SAVEPOINT ae_${depth}`);
const dirty = txDirty.pop();
if (depth === 0) {
if (dirty && dirty.size > 0) emitChange(Array.from(dirty));
} else if (dirty && dirty.size > 0 && txDirty.length > 0) {
for (const m of dirty) txDirty[txDirty.length - 1].add(m);
}
return result;
},
reset() {
if (txDepth > 0) {
try { conn.exec("ROLLBACK"); } catch (_) {}
txDepth = 0;
}
txDirty.length = 0;
try { conn.exec("PRAGMA foreign_keys = OFF;"); } catch (_) {}
try {
for (const t of Object.values(schema)) conn.exec(`DELETE FROM ${q(t.name)}`);
} finally {
try { conn.exec("PRAGMA foreign_keys = ON;"); } catch (_) {}
}
seq = 0;
},
close() {
if (typeof conn.close === "function") conn.close();
}
};
}
async function createAetherDb() {
const isMemory = typeof process !== "undefined" && process.env.AETHER_DB_MEMORY === "1";
const envDriver = typeof process !== "undefined" ? process.env.AETHER_DB_DRIVER : "";
const envPath = typeof process !== "undefined" ? process.env.AETHER_DB_PATH : "";
const wantJson = envDriver === "json" || (!isMemory && envPath && envPath.endsWith(".json"));
if (!wantJson) {
let SqliteCtor = null;
if (typeof Bun !== "undefined") {
try {
const mod = await import("bun:sqlite");
if (mod && mod.Database) SqliteCtor = mod.Database;
} catch (_) {}
}
if (!SqliteCtor) {
try {
const mod = await import("node:sqlite");
if (mod && mod.DatabaseSync) SqliteCtor = mod.DatabaseSync;
} catch (_) {}
}
if (SqliteCtor) {
const dbPath = isMemory
? ":memory:"
: (envPath || (typeof path !== "undefined" && typeof process !== "undefined"
? path.resolve(process.cwd(), ".aether-data/aether.db")
: ":memory:"));
return createSqliteDb(SqliteCtor, dbPath);
}
}
const jsonPath = isMemory
? null
: (envPath || (typeof path !== "undefined" && typeof process !== "undefined" && typeof __aeNodeFs !== "undefined"
? path.resolve(process.cwd(), ".aether-data/db.json")
: null));
return createJsonDb(jsonPath);
}
const db = await createAetherDb();
const __aeAuthStore = new AsyncLocalStorage();
const __aeAuthSecret = (typeof process !== "undefined" && process.env.AETHER_AUTH_SECRET)
|| crypto.randomBytes(32).toString("hex");
let __aeTestAuthUser = null;
function __aeSignPayload(payload) {
const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
const sig = crypto.createHmac("sha256", __aeAuthSecret).update(body).digest("base64url");
return `${body}.${sig}`;
}
function __aeVerifyToken(token) {
if (typeof token !== "string") return null;
const dot = token.indexOf(".");
if (dot <= 0) return null;
const body = token.slice(0, dot);
const sig = token.slice(dot + 1);
const expected = crypto.createHmac("sha256", __aeAuthSecret).update(body).digest("base64url");
const a = Buffer.from(sig, "utf8");
const b = Buffer.from(expected, "utf8");
if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
try {
const data = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
if (!data || typeof data.id !== "string" || typeof data.role !== "string") return null;
if (typeof data.exp === "number" && Date.now() > data.exp) return null;
return { id: data.id, role: data.role };
} catch (_) {
return null;
}
}
const auth = {
get user() {
const store = __aeAuthStore.getStore();
if (store !== undefined) return store.user;
return __aeTestAuthUser;
},
get admin() {
const u = this.user;
return Boolean(u && u.role === "admin");
},
issue_token(id, role = "user", ttlMs = 7 * 24 * 60 * 60 * 1000) {
const nowMs = Date.now();
return __aeSignPayload({ id: String(id), role: String(role), iat: nowMs, exp: nowMs + Number(ttlMs) });
},
verify_token(token) {
const verified = __aeVerifyToken(token);
return verified ? some(verified) : None;
},
hash_password(password) {
const salt = crypto.randomBytes(16).toString("hex");
const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
return `scrypt$${salt}$${derived}`;
},
verify_password(password, stored) {
const parts = String(stored || "").split("$");
if (parts.length !== 3 || parts[0] !== "scrypt") return false;
const [, salt, hex] = parts;
if (!salt || !hex || hex.length !== 128) return false;
try {
const derived = crypto.scryptSync(String(password), salt, 64);
const expected = Buffer.from(hex, "hex");
return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
} catch (_) {
return false;
}
},
hmac_sha256(secret, payload) {
return crypto.createHmac("sha256", String(secret)).update(String(payload)).digest("hex");
},
timing_safe_eq(a, b) {
const ba = Buffer.from(String(a ?? ""), "utf8");
const bb = Buffer.from(String(b ?? ""), "utf8");
if (ba.length !== bb.length) return false;
return crypto.timingSafeEqual(ba, bb);
},
act_as(id, role = "user") {
__aeTestAuthUser = { id: String(id), role: String(role) };
},
clear() {
__aeTestAuthUser = null;
},
};
const __aeMemFs = new Map();
function __aeFsSafeRel(rel) {
const clean = String(rel || "").replace(/\\/g, "/").replace(/^\/+/, "");
if (!clean || clean.split("/").some((seg) => seg === ".." || seg === ".")) {
return null;
}
return clean;
}
function __aeFsResolve(rel) {
const clean = __aeFsSafeRel(rel);
if (!clean) return null;
const root = (typeof process !== "undefined" && process.env && process.env.AETHER_FS_ROOT)
? path.resolve(process.env.AETHER_FS_ROOT)
: path.resolve(process.cwd(), ".aether-data/files");
const full = path.resolve(root, clean);
if (full !== root && !full.startsWith(root + path.sep)) return null;
return { root, full, clean };
}
const fs = {
read_text(rel) {
const isMem = typeof process !== "undefined" && process.env && process.env.AETHER_DB_MEMORY === "1";
const clean = __aeFsSafeRel(rel);
if (!clean) return err("Invalid or unsafe file path");
if (isMem || typeof __aeNodeFs === "undefined") {
return __aeMemFs.has(clean) ? ok(__aeMemFs.get(clean)) : err(`File not found: ${clean}`);
}
const target = __aeFsResolve(clean);
if (!target) return err("Invalid or unsafe file path");
try {
return ok(__aeNodeFs.readFileSync(target.full, "utf8"));
} catch (e) {
return err(`fs.read_text failed: ${e && e.message ? e.message : e}`);
}
},
write_text(rel, content) {
const isMem = typeof process !== "undefined" && process.env && process.env.AETHER_DB_MEMORY === "1";
const clean = __aeFsSafeRel(rel);
if (!clean) return err("Invalid or unsafe file path");
if (isMem || typeof __aeNodeFs === "undefined") {
__aeMemFs.set(clean, String(content ?? ""));
return ok(true);
}
const target = __aeFsResolve(clean);
if (!target) return err("Invalid or unsafe file path");
try {
__aeNodeFs.mkdirSync(path.dirname(target.full), { recursive: true });
__aeNodeFs.writeFileSync(target.full, String(content ?? ""), "utf8");
return ok(true);
} catch (e) {
return err(`fs.write_text failed: ${e && e.message ? e.message : e}`);
}
},
exists(rel) {
const isMem = typeof process !== "undefined" && process.env && process.env.AETHER_DB_MEMORY === "1";
const clean = __aeFsSafeRel(rel);
if (!clean) return false;
if (isMem || typeof __aeNodeFs === "undefined") return __aeMemFs.has(clean);
const target = __aeFsResolve(clean);
return Boolean(target && __aeNodeFs.existsSync(target.full));
},
delete(rel) {
const isMem = typeof process !== "undefined" && process.env && process.env.AETHER_DB_MEMORY === "1";
const clean = __aeFsSafeRel(rel);
if (!clean) return err("Invalid or unsafe file path");
if (isMem || typeof __aeNodeFs === "undefined") {
return ok(__aeMemFs.delete(clean));
}
const target = __aeFsResolve(clean);
if (!target) return err("Invalid or unsafe file path");
try {
if (!__aeNodeFs.existsSync(target.full)) return ok(false);
__aeNodeFs.unlinkSync(target.full);
return ok(true);
} catch (e) {
return err(`fs.delete failed: ${e && e.message ? e.message : e}`);
}
},
};
function __ae_fs_reset() { __aeMemFs.clear(); }
const __aeTestHttpHeaders = new Map();
const http = {
header(name) {
const k = String(name || "").toLowerCase();
const store = __aeAuthStore.getStore();
if (store && store.req && store.req.headers) {
const v = store.req.headers[k];
if (v !== undefined) return some(Array.isArray(v) ? v.join(", ") : String(v));
}
if (__aeTestHttpHeaders.has(k)) return some(__aeTestHttpHeaders.get(k));
return None;
},
cookie(name) {
const target = String(name || "").trim();
if (!target) return None;
const hdr = http.header("cookie");
if (!hdr || hdr._tag !== "Some") return None;
for (const part of String(hdr.value).split(";")) {
const eq = part.indexOf("=");
if (eq < 0) continue;
if (part.slice(0, eq).trim() === target) {
try { return some(decodeURIComponent(part.slice(eq + 1).trim())); }
catch (_) { return some(part.slice(eq + 1).trim()); }
}
}
return None;
},
method() {
const store = __aeAuthStore.getStore();
return (store && store.req && store.req.method) || "";
},
path() {
const store = __aeAuthStore.getStore();
return (store && store.req && store.req.path) || "";
},
ip() {
const store = __aeAuthStore.getStore();
return (store && store.req && store.req.ip) || "";
},
set_header(name, val) {
__aeTestHttpHeaders.set(String(name || "").toLowerCase(), String(val ?? ""));
},
clear() {
__aeTestHttpHeaders.clear();
},
};
function __ae_http_reset() { __aeTestHttpHeaders.clear(); }
const __aeEnvOverrides = new Map();
const env = {
get(key) {
const k = String(key);
if (__aeEnvOverrides.has(k)) return some(__aeEnvOverrides.get(k));
const v = typeof process !== "undefined" && process.env ? process.env[k] : undefined;
return v !== undefined ? some(String(v)) : None;
},
require(key) {
const found = env.get(key);
return found._tag === "Some" ? ok(found.value) : err(`Missing required environment variable '${key}'`);
},
set(key, value) {
__aeEnvOverrides.set(String(key), String(value));
},
};
function __ae_env_reset() { __aeEnvOverrides.clear(); }
const __aeWsRooms = new Map();
function __aeWsJoin(channel, client) {
const ch = String(channel || "default");
if (!__aeWsRooms.has(ch)) __aeWsRooms.set(ch, new Set());
__aeWsRooms.get(ch).add(client);
return __aeWsRooms.get(ch).size;
}
function __aeWsLeave(channel, client) {
const ch = String(channel || "default");
const set = __aeWsRooms.get(ch);
if (!set) return 0;
set.delete(client);
if (set.size === 0) __aeWsRooms.delete(ch);
return set.size;
}
function __aeWsBroadcast(channel, payload) {
const ch = String(channel || "default");
const set = __aeWsRooms.get(ch);
if (!set || set.size === 0) return 0;
const frame = JSON.stringify({ channel: ch, payload: String(payload), presence: set.size, ts: Date.now() });
let count = 0;
for (const client of Array.from(set)) {
try { client.send(frame); count++; } catch (_) { set.delete(client); }
}
return count;
}
function __aeWsStats(filterChannel) {
const channels = {};
let total = 0;
for (const [ch, set] of __aeWsRooms.entries()) {
if (!filterChannel || filterChannel === ch) channels[ch] = set.size;
total += set.size;
}
return { channels, total };
}
const realtime = {
async publish(channel, payload) {
__aeWsBroadcast(channel, payload);
return true;
},
async presence(channel) {
const set = __aeWsRooms.get(String(channel || "default"));
return set ? set.size : 0;
},
};
const __aeQueueStore = [];
let __aeQueueWorkers = new Map();
let __aeQueueRunning = false;
function __ae_queue_register(workers) {
__aeQueueWorkers = new Map();
for (const w of workers || []) {
__aeQueueWorkers.set(String(w.topic), w);
}
}
function __ae_queue_reset() { __aeQueueStore.length = 0; }
function __ae_queue_stats() {
let pending = 0, running = 0, completed = 0, dead = 0;
for (const j of __aeQueueStore) {
if (j.status === "pending") pending++;
else if (j.status === "running") running++;
else if (j.status === "completed") completed++;
else if (j.status === "dead") dead++;
}
return { pending, running, completed, dead, total: __aeQueueStore.length, workers: Array.from(__aeQueueWorkers.keys()) };
}
const queue = {
enqueue(topic, payload) {
const t = String(topic || "default");
const w = __aeQueueWorkers.get(t);
const id = "job-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
__aeQueueStore.push({
id,
topic: t,
payload: String(payload ?? ""),
status: "pending",
attempts: 0,
max_retries: w && w.retries > 0 ? w.retries : 3,
last_error: "",
created_at: Date.now(),
});
return id;
},
pending(topic) {
const t = String(topic || "");
return __aeQueueStore.filter((j) => j.status === "pending" && (!t || j.topic === t)).length;
},
dead_letters(topic) {
const t = String(topic || "");
return __aeQueueStore.filter((j) => j.status === "dead" && (!t || j.topic === t)).length;
},
async drain() {
if (__aeQueueRunning) return 0;
__aeQueueRunning = true;
let processed = 0;
try {
for (const job of __aeQueueStore) {
if (job.status !== "pending") continue;
const worker = __aeQueueWorkers.get(job.topic);
if (!worker || typeof worker.run !== "function") continue;
job.status = "running";
while (job.attempts < job.max_retries) {
job.attempts += 1;
try {
const res = await worker.run(job.payload);
if (res && typeof res === "object" && res._tag === "Err") {
job.last_error = String(res.error || "Worker returned Err");
} else {
job.status = "completed";
processed += 1;
break;
}
} catch (e) {
job.last_error = String(e && e.message ? e.message : e);
}
}
if (job.status !== "completed") {
job.status = "dead";
processed += 1;
}
}
} finally {
__aeQueueRunning = false;
}
return processed;
},
};
function DocSection(input = {}) {
const id = input.id;
const slug = input.slug;
const num = input.num;
const title = input.title;
const eyebrow = input.eyebrow;
const lead = input.lead;
const snippet_title = input.snippet_title;
const snippet_lang = input.snippet_lang;
const snippet_code = input.snippet_code;
const callout = input.callout;
const highlights = input.highlights;
return { id, slug, num, title, eyebrow, lead, snippet_title, snippet_lang, snippet_code, callout, highlights };
}
function __ae_decode_DocSection(v, p = "DocSection") {
const o = __ae_dec_object(v, p, "DocSection");
const input = {};
let f;
f = __ae_own(o, "id");
if (f === undefined || f === null) __ae_fail(p + ".id", "missing required field");
input.id = __ae_dec_string(f, p + ".id");
f = __ae_own(o, "slug");
if (f === undefined || f === null) __ae_fail(p + ".slug", "missing required field");
input.slug = __ae_dec_string(f, p + ".slug");
f = __ae_own(o, "num");
if (f === undefined || f === null) __ae_fail(p + ".num", "missing required field");
input.num = __ae_dec_string(f, p + ".num");
f = __ae_own(o, "title");
if (f === undefined || f === null) __ae_fail(p + ".title", "missing required field");
input.title = __ae_dec_string(f, p + ".title");
f = __ae_own(o, "eyebrow");
if (f === undefined || f === null) __ae_fail(p + ".eyebrow", "missing required field");
input.eyebrow = __ae_dec_string(f, p + ".eyebrow");
f = __ae_own(o, "lead");
if (f === undefined || f === null) __ae_fail(p + ".lead", "missing required field");
input.lead = __ae_dec_string(f, p + ".lead");
f = __ae_own(o, "snippet_title");
if (f === undefined || f === null) __ae_fail(p + ".snippet_title", "missing required field");
input.snippet_title = __ae_dec_string(f, p + ".snippet_title");
f = __ae_own(o, "snippet_lang");
if (f === undefined || f === null) __ae_fail(p + ".snippet_lang", "missing required field");
input.snippet_lang = __ae_dec_string(f, p + ".snippet_lang");
f = __ae_own(o, "snippet_code");
if (f === undefined || f === null) __ae_fail(p + ".snippet_code", "missing required field");
input.snippet_code = __ae_dec_string(f, p + ".snippet_code");
f = __ae_own(o, "callout");
if (f === undefined || f === null) __ae_fail(p + ".callout", "missing required field");
input.callout = __ae_dec_string(f, p + ".callout");
f = __ae_own(o, "highlights");
if (f === undefined || f === null) __ae_fail(p + ".highlights", "missing required field");
input.highlights = ((v, p) => __ae_dec_list(v, p, __ae_dec_string))(f, p + ".highlights");
try {
return DocSection(input);
} catch (e) {
return __ae_fail(p, __ae_errmsg(e));
}
}
function BenchmarkItem(input = {}) {
const id = input.id;
const asset = input.asset;
const before_label = input.before_label;
const after_label = input.after_label;
const wire_label = input.wire_label;
const savings_pct = input.savings_pct;
return { id, asset, before_label, after_label, wire_label, savings_pct };
}
function __ae_decode_BenchmarkItem(v, p = "BenchmarkItem") {
const o = __ae_dec_object(v, p, "BenchmarkItem");
const input = {};
let f;
f = __ae_own(o, "id");
if (f === undefined || f === null) __ae_fail(p + ".id", "missing required field");
input.id = __ae_dec_string(f, p + ".id");
f = __ae_own(o, "asset");
if (f === undefined || f === null) __ae_fail(p + ".asset", "missing required field");
input.asset = __ae_dec_string(f, p + ".asset");
f = __ae_own(o, "before_label");
if (f === undefined || f === null) __ae_fail(p + ".before_label", "missing required field");
input.before_label = __ae_dec_string(f, p + ".before_label");
f = __ae_own(o, "after_label");
if (f === undefined || f === null) __ae_fail(p + ".after_label", "missing required field");
input.after_label = __ae_dec_string(f, p + ".after_label");
f = __ae_own(o, "wire_label");
if (f === undefined || f === null) __ae_fail(p + ".wire_label", "missing required field");
input.wire_label = __ae_dec_string(f, p + ".wire_label");
f = __ae_own(o, "savings_pct");
if (f === undefined || f === null) __ae_fail(p + ".savings_pct", "missing required field");
input.savings_pct = __ae_dec_int(f, p + ".savings_pct");
try {
return BenchmarkItem(input);
} catch (e) {
return __ae_fail(p, __ae_errmsg(e));
}
}
function CliCommand(input = {}) {
const id = input.id;
const cmd = input.cmd;
const speed = input.speed;
const summary = input.summary;
return { id, cmd, speed, summary };
}
function __ae_decode_CliCommand(v, p = "CliCommand") {
const o = __ae_dec_object(v, p, "CliCommand");
const input = {};
let f;
f = __ae_own(o, "id");
if (f === undefined || f === null) __ae_fail(p + ".id", "missing required field");
input.id = __ae_dec_string(f, p + ".id");
f = __ae_own(o, "cmd");
if (f === undefined || f === null) __ae_fail(p + ".cmd", "missing required field");
input.cmd = __ae_dec_string(f, p + ".cmd");
f = __ae_own(o, "speed");
if (f === undefined || f === null) __ae_fail(p + ".speed", "missing required field");
input.speed = __ae_dec_string(f, p + ".speed");
f = __ae_own(o, "summary");
if (f === undefined || f === null) __ae_fail(p + ".summary", "missing required field");
input.summary = __ae_dec_string(f, p + ".summary");
try {
return CliCommand(input);
} catch (e) {
return __ae_fail(p, __ae_errmsg(e));
}
}
function ErrorCodeEntry(input = {}) {
const id = input.id;
const range = input.range;
const category = input.category;
const details = input.details;
return { id, range, category, details };
}
function __ae_decode_ErrorCodeEntry(v, p = "ErrorCodeEntry") {
const o = __ae_dec_object(v, p, "ErrorCodeEntry");
const input = {};
let f;
f = __ae_own(o, "id");
if (f === undefined || f === null) __ae_fail(p + ".id", "missing required field");
input.id = __ae_dec_string(f, p + ".id");
f = __ae_own(o, "range");
if (f === undefined || f === null) __ae_fail(p + ".range", "missing required field");
input.range = __ae_dec_string(f, p + ".range");
f = __ae_own(o, "category");
if (f === undefined || f === null) __ae_fail(p + ".category", "missing required field");
input.category = __ae_dec_string(f, p + ".category");
f = __ae_own(o, "details");
if (f === undefined || f === null) __ae_fail(p + ".details", "missing required field");
input.details = __ae_dec_string(f, p + ".details");
try {
return ErrorCodeEntry(input);
} catch (e) {
return __ae_fail(p, __ae_errmsg(e));
}
}
function McpToolEntry(input = {}) {
const id = input.id;
const name = input.name;
const version = input.version;
const summary = input.summary;
return { id, name, version, summary };
}
function __ae_decode_McpToolEntry(v, p = "McpToolEntry") {
const o = __ae_dec_object(v, p, "McpToolEntry");
const input = {};
let f;
f = __ae_own(o, "id");
if (f === undefined || f === null) __ae_fail(p + ".id", "missing required field");
input.id = __ae_dec_string(f, p + ".id");
f = __ae_own(o, "name");
if (f === undefined || f === null) __ae_fail(p + ".name", "missing required field");
input.name = __ae_dec_string(f, p + ".name");
f = __ae_own(o, "version");
if (f === undefined || f === null) __ae_fail(p + ".version", "missing required field");
input.version = __ae_dec_string(f, p + ".version");
f = __ae_own(o, "summary");
if (f === undefined || f === null) __ae_fail(p + ".summary", "missing required field");
input.summary = __ae_dec_string(f, p + ".summary");
try {
return McpToolEntry(input);
} catch (e) {
return __ae_fail(p, __ae_errmsg(e));
}
}
function ReleaseEntry(input = {}) {
const id = input.id;
const version = input.version;
const title = input.title;
const tone = input.tone;
const summary = input.summary;
return { id, version, title, tone, summary };
}
function __ae_decode_ReleaseEntry(v, p = "ReleaseEntry") {
const o = __ae_dec_object(v, p, "ReleaseEntry");
const input = {};
let f;
f = __ae_own(o, "id");
if (f === undefined || f === null) __ae_fail(p + ".id", "missing required field");
input.id = __ae_dec_string(f, p + ".id");
f = __ae_own(o, "version");
if (f === undefined || f === null) __ae_fail(p + ".version", "missing required field");
input.version = __ae_dec_string(f, p + ".version");
f = __ae_own(o, "title");
if (f === undefined || f === null) __ae_fail(p + ".title", "missing required field");
input.title = __ae_dec_string(f, p + ".title");
f = __ae_own(o, "tone");
if (f === undefined || f === null) __ae_fail(p + ".tone", "missing required field");
input.tone = __ae_dec_string(f, p + ".tone");
f = __ae_own(o, "summary");
if (f === undefined || f === null) __ae_fail(p + ".summary", "missing required field");
input.summary = __ae_dec_string(f, p + ".summary");
try {
return ReleaseEntry(input);
} catch (e) {
return __ae_fail(p, __ae_errmsg(e));
}
}
function ai_spec_v09() {
return "# Aether (.ae) v1.3.0 — AI-Agent Quick Reference\n\nCompiles modular `.ae` files into Backend (Node/Bun HTTP REST/Webhooks + Native AI `ai.*`/`ai.stream` + Durable Queues `@worker`/`queue.*` + Email `email.*` + AES-256-GCM `crypto.*` + Turso/LibSQL Sync + Uploads + WebSockets + Prometheus `/_aether/metrics` + OpenAPI 3.1 + Cache/RateLimit + Cron + Live SSE + SQLite FKs + Auth), Reactive Web (DOM + SSR/SEO + Optimistic UI + FileUpload + SVG Charts + Accordion), Mobile (Expo), Edge (`--target edge`), TS/Python SDKs (`aether sdk`), and Deploy Bundles (`aether deploy`).\n\n## Core Rules\n1. `let` (immutable) / `let mut` (mutable) — NEVER `const`/`var`. `fn` — NEVER `function`/`def`.\n2. NO `async`/`await` — inferred transitively across calls (`E0304`/`E0305`).\n3. Strict equality `==`/`!=` (NEVER `===`). Loops: `for x in xs {}`, `while cond {}`, `break`, `continue`. Ranges: `0..n` & `0..=n`.\n4. NO `null`/`undefined` — `Option<T>` (`some(x)`/`None`) & `Result<T, E>` (`ok(x)`/`err(e)`). Exhaustive `match` (`E0120`), `if let`, `.unwrap_or(def)`, `?` + `.ok_or(\"msg\")`.\n5. Raw strings: `r\"...\"`, `r#\"{\"a\":1}\"#`. Map literals: `{ \"k\": v }`, `{:}`.\n6. Explicit effects `uses [...]` (`E0301`/`E0302`):\n   - Server-only: `db.read`, `db.write`, `fs.read`, `fs.write`, `env`, `secrets`, `ai`, `auth.user`, `auth.admin`\n   - Client-only: `ui`, `storage.local` | Mobile-only: `device.*` | Universal: `net`, `time`, `rand`, `log`\n\n## Declarations\n- `import \"./m.ae\"` | `import \"pkg\"` | `import \"pkg/sub\"` | `import \"pkg\" as p` | `import { A, B as C } from \"pkg\"` (`E0046` / `E0309` capability sandbox)\n- `enum E { Unit, Pay(T) }` — dot notation (`E.Unit`, `E.values()`), NEVER `::`.\n- `model M { id: String; @ref(Parent, cascade) @index @unique f: Type [where expr] [= def] }`\n- `service S { @get \"/api/x/:id\" @cache 30 @rate_limit 120 fn ...; @post \"/webhooks/h\" fn (body: String) ...; @every 60 fn ...; @cron \"0 9 * * *\" fn ... }`\n- `view V(p: T) uses [ui, net] { state x = init; derived d = expr; on_mount {} on_live [M] {} on_channel \"room\" (msg: String) {} fn act() { optimistic { ... } } render { ... Slot() ... } }` (`E0310`)\n- `realtime.publish(ch, msg)->Bool`, `realtime.presence(ch)->Int` (`GET /_aether/ws?channel=...`) | `--target all|server|web|mobile|edge`\n- `ai` (`uses [ai]`): `ai.complete`, `ai.stream(prompt, channel:, on_token:)`, `ai.extract(\"Model\", prompt)` (typed schema + `where` validation), `ai.embed(text)`, `ai.cosine(a, b)` (pure), `ai.mock(pat, res)` (test-only)\n- Data, Queues, Email, Crypto & Telemetry: `db.search`, Turso/LibSQL Sync, `queue.enqueue`/`drain` + `@worker \"topic\" @retries N` (`/_aether/queues`), `email.send` (`/_aether/mailbox`), `crypto.sha256`/`base64`/`encrypt`/`decrypt`, `http.cookie`, `/_aether/upload`, `/_aether/metrics`\n- `route \"/path/:id\" -> V` | `test \"name\" { assert cond }`\n\n## UI Primitives (35) & Helpers\n- Layout: `Page(theme: \"focus|store|dark|docs\")`, `Column`, `Row`, `Grid`, `Split`, `Card`, `Divider`, `Slot`\n- Display: `CodeBlock`, `Chart(kind: \"bar|line|area\", labels, values)`, `Accordion(title, open?)`, `Link`, `Spinner`, `Avatar`, `Table`, `Image`, `Price`, `SpecRow`, `Heading`, `Subheading`, `Text`, `Badge`, `Stat`, `ProgressBar`, `Banner`, `EmptyState`, `Splash`, `Modal`\n- Controls: `Input(kind:)`, `Textarea`, `Select`, `Button`, `Checkbox`, `Tabs`, `FileUpload(label?, accept?, on_upload:)`\n- Helpers: `ui.navigate`, `ui.back`, `ui.copy`, `ui.toast`, `ui.focus`, `ui.celebrate`, `ui.set_token/get_token/clear_token`, `storage.*`, `device.*`\n\n## CLI (21) & MCP (15 Tools)\n`aether new` · `add` · `install` · `pkg audit|pack` · `migrate [--dialect sqlite|postgres]` · `sdk [--lang ts|python]` · `bench` · `deploy` · `context [--json]` · `spec` · `check --json` · `fix --json` · `fmt` · `outline --json` · `openapi` · `doctor` · `test --json` · `dev` · `build --target all|edge [--minify]` · `lsp` · `mcp`";
}
function all_sections() {
return [DocSection({ id: "sec-overview", slug: "overview", num: "01", title: "Overview & Benchmarks", eyebrow: "ZERO-DEPENDENCY RUST COMPILER · v1.3.0 · DOGFOODED IN .AE", lead: "Aether (.ae) compiles one canonical, strongly-checked language into Backend (REST/Webhooks, OpenAPI 3.1, SQLite FKs, @cache, @rate_limit, Gzip/ETag, Cron, Live SSE), Reactive Web DOM, and React Native / Expo — with 0 Rust crates and 0 npm packages. This entire docs portal is itself written in Aether!", snippet_title: "app.ae · Full-stack Backend + SQLite + OpenAPI + Cache + Web + Mobile in 32 lines", snippet_lang: "ae", snippet_code: "model Task {\n  id: String\n  @index title: String where len(title) >= 1\n  done: Bool = false\n}\n\nservice Tasks {\n  @get \"/api/tasks\"\n  @cache 30\n  @rate_limit 120\n  fn list() -> Result<List<Task>, String> uses [db.read] {\n    ok(db.all(\"Task\"))\n  }\n\n  @post \"/api/tasks\"\n  fn create(title: String) -> Result<Task, String> uses [db.write] requires len(title.trim()) > 0 {\n    let t = Task(id: uid(), title: title.trim(), done: false)\n    db.insert(\"Task\", t)\n    ok(t)\n  }\n}\n\nview TaskApp() uses [ui, net] {\n  state items: List<Task> = []\n  state draft: String = \"\"\n  on_mount { refresh() }\n  on_live [Task] { refresh() }\n\n  fn refresh() uses [net] {\n    match Tasks.list() { Ok(xs) => { items = xs } Err(_) => {} }\n  }\n  fn add() uses [net] {\n    match Tasks.create(draft) { Ok(_) => { draft = \"\" } Err(e) => { ui.toast(e) } }\n  }\n\n  render {\n    Page(title: \"Aether Tasks\", theme: \"focus\") {\n      Column(gap: 16, width: \"lg\") {\n        Heading(\"Aether Tasks\")\n        Row(gap: 8) {\n          Input(value: bind draft, placeholder: \"Add task...\", on_submit: add)\n          Button(label: \"+ Add\", on_click: add)\n        }\n        for t in items { Card(radius: \"md\") { Text(t.title, strike: t.done) } }\n      }\n    }\n  }\n}\nroute \"/\" -> TaskApp", callout: "Dogfooding proof: you are reading an app compiled by `aether build docs.ae --target all --out dist --minify` (Web DOM + REST API + OpenAPI 3.1 + Expo Mobile from the exact same `.ae` source!).", highlights: ["0 external Rust crates in Cargo.toml -> 2.0 MB stripped LTO binary compiling apps in 8-15 ms", "Routed-view deduplication + cross-target reachability tree-shaking + zero-dep --minify", "Automatic node:zlib Gzip + ETag 304 Not Modified on static assets & /_aether/openapi.json", "AI-Agent-First: single-call aether context (~400 tokens), 10 MCP tools, llms.txt & aether fix"] }), DocSection({ id: "sec-syntax", slug: "syntax", num: "02", title: "Syntax, Types & Stdlib", eyebrow: "02 · CORE LANGUAGE", lead: "One canonical syntax built for local reasoning: immutable by default, zero function coloring (no async/await), no null/undefined, exhaustive match, raw strings, map literals, inclusive ranges, and a unified snake_case standard library.", snippet_title: "syntax.ae · Multi-file import, enum, exhaustive match, while, ranges, raw strings & maps", snippet_lang: "ae", snippet_code: "import \"./models.ae\"\nimport { Product, Review as ItemReview } from \"./models.ae\"\n\nenum OrderStatus { Pending, Paid, Cancelled(String) }\n\nfn describe(s: OrderStatus) -> String {\n  match s {\n    OrderStatus.Pending => \"Waiting for payment\"\n    OrderStatus.Paid => \"Confirmed\"\n    OrderStatus.Cancelled(reason) => \"Cancelled: {reason}\"\n  }\n}\n\nfn summarize(nums: List<Int>) -> Map<String, Int> {\n  let raw_json = r#\"{\"ok\": true, \"mode\": \"raw\"}\"#\n  let mut acc = 0\n  for n in 1..=5 { acc += n }\n  let unique_sum = nums.unique().sum()\n  { \"range_sum\": acc, \"unique_sum\": unique_sum, \"len\": raw_json.len() }\n}", callout: "Zero function coloring: never write `async` or `await`. The compiler computes transitive async graphs automatically and rejects async calls inside `derived`, `render`, and `db.transaction` (E0304-E0306).", highlights: ["let (immutable, E0115 on mutation) vs let mut — const/var/===/::/null auto-healed by aether fix", "Option<T> (some(x)/None) & Result<T, E> (ok(x)/err(e)) with exhaustive match (E0120), if let, ? and .ok_or()", "Raw strings r\"...\" / r#\"...\"#, map literals { \"k\": v } / {:}, ranges 0..n & 0..=n, while/break/continue", "Unified snake_case stdlib: .is_empty, .first, .last, .find (Option), .reduce, .flat_map, .sum, .unique, .parse_int, .unwrap_or"] }), DocSection({ id: "sec-models", slug: "models", num: "03", title: "Models, @ref & SQLite", eyebrow: "03 · RELATIONAL DATA LAYER", lead: "Every model compiles into its own typed SQLite WAL table with automatic schema evolution, declarative @index / @unique constraints, @ref Foreign Keys enforced on both SQLite and JSON fallback, rich parameterized queries, and ACID transactions.", snippet_title: "models.ae · @ref(Model, cascade|restrict|set_null), @unique, @index, db.patch & ACID tx", snippet_lang: "ae", snippet_code: "model Product {\n  id: String\n  @unique slug: String\n  @index category: String = \"General\"\n  price_cents: Int where price_cents > 0\n  stock: Int = 0\n}\n\nmodel Review {\n  id: String\n  @ref(Product, cascade) @index product_id: String\n  rating: Int where rating >= 1 && rating <= 5\n  comment: String = \"\"\n}\n\nservice Inventory {\n  fn buy(product_id: String, qty: Int) -> Result<Product, String> uses [db.read, db.write] {\n    db.transaction(() => {\n      let p = db.find(\"Product\", product_id).ok_or(\"Product not found\")?\n      if p.stock < qty { return err(\"Out of stock\") } // Automatic rollback, no spurious SSE!\n      let next = db.patch(\"Product\", product_id, stock: p.stock - qty).ok_or(\"Update failed\")?\n      ok(next)\n    })\n  }\n}", callout: "Relational integrity everywhere: `@ref(Target[, restrict|cascade|set_null])` emits `REFERENCES` with `PRAGMA foreign_keys = ON` in SQLite AND mirrors identical cascade/restrict/set_null rules in the JSON fallback store.", highlights: ["Queries: db.all, db.find (Option), db.exists (Bool), db.where / db.first / db.count", "Typed SQL filters: exact, _gt, _gte, _lt, _lte, _ne, _contains, _in + order_by, limit, offset", "Mutations: db.insert (strict), db.upsert, db.update, partial db.patch, db.delete, db.delete_where", "ACID db.transaction(() => { ... }): BEGIN IMMEDIATE + nested SAVEPOINTs, rolls back on Err or ?"] }), DocSection({ id: "sec-api", slug: "api", num: "04", title: "REST, OpenAPI, Cache & Cron", eyebrow: "04 · PRODUCTION API ENGINE", lead: "Turn any service method into a hardened HTTP REST endpoint, raw-body Webhook handler, or scheduled background job using declarative annotations — with automatic OpenAPI 3.1.0, interactive /_aether/docs, @cache, @rate_limit, Gzip, and ETag 304.", snippet_title: "api.ae · Declarative @get/@post, @cache, @rate_limit, Webhook HMAC & @every/@cron", snippet_lang: "ae", snippet_code: "service Catalog {\n  @get \"/api/products\"\n  @cache 30\n  @rate_limit 120\n  fn list(category: String) -> Result<List<Product>, String> uses [db.read] {\n    ok(db.where(\"Product\", category: category, order_by: \"-price_cents\", limit: 50))\n  }\n\n  @post \"/webhooks/stripe\"\n  @rate_limit 60\n  fn stripe_hook(body: String) -> Result<Bool, String> uses [db.write, secrets] {\n    let sig = http.header(\"x-stripe-signature\").unwrap_or(\"\")\n    let expected = auth.hmac_sha256(\"whsec_live\", body)\n    if !auth.timing_safe_eq(sig, expected) { return err(\"Invalid signature\") }\n    ok(true)\n  }\n\n  @every 60\n  fn heartbeat() uses [db.read, log] { log.info(\"Alive\") }\n\n  @cron \"0 9 * * *\"\n  fn daily_summary() uses [db.read, log] { log.info(\"Daily report sent\") }\n}", callout: "Every Aether server automatically serves pre-gzipped `GET /_aether/openapi.json` (ETag 304), zero-dep interactive `GET /_aether/docs`, `GET /_aether/health`, security headers (`nosniff`, `DENY`), and optional `AETHER_LOG=json`.", highlights: ["@get, @post, @put, @patch, @delete with :params, query strings, raw body: String & decoded JSON models", "@cache N caches GET responses (X-Aether-Cache: HIT|MISS) and auto-invalidates on any DB write", "@rate_limit N enforces per-IP 60s sliding windows (429 + Retry-After + X-RateLimit-* headers)", "@every N and 5-field @cron \"m h dom mon dow\" validated at compile time (E0102, E0139, E0301)"] }), DocSection({ id: "sec-effects", slug: "effects", num: "05", title: "Effects, Auth & Interop", eyebrow: "05 · CAPABILITY SECURITY & INTEROP", lead: "Every side effect is explicit in `uses [...]`. The compiler enforces strict Server/Web/Mobile security boundaries at compile time and strips server-only code from client bundles automatically.", snippet_title: "interop.ae · Scrypt auth, HMAC tokens, sandboxed fs, env, net, json & extern fn FFI", snippet_lang: "ae", snippet_code: "extern fn render_pdf(html: String) -> Result<String, String> from \"./lib/pdf.mjs\" uses [fs.write]\n\nservice Accounts {\n  fn register(email: String, pass: String) -> Result<String, String> uses [db.write, secrets] {\n    let hash = auth.hash_password(pass) // scryptSync + random salt\n    db.insert(\"User\", User(id: uid(), email: email, pass_hash: hash, role: \"user\"))\n    ok(auth.issue_token(email, \"user\"))\n  }\n\n  fn sync_rates() -> Result<Rate, String> uses [env, net, fs.write] {\n    let key = env.require(\"RATES_API_KEY\")?\n    let body = net.get(\"https://api.example.com/rate\", headers: { \"Authorization\": \"Bearer {key}\" })?\n    fs.write_text(\"rates.json\", body)? // strictly sandboxed in .aether-data/files/\n    json.decode(\"Rate\", body)\n  }\n}", callout: "Forgetting any capability triggers `E0201` with a deterministic autofix (`aether fix`). Server effects inside `view` raise `E0301`; client effects inside `service` raise `E0302`.", highlights: ["Server-only: db.read, db.write, fs.read, fs.write, env, secrets, auth.user (401), auth.admin (403)", "Client-only: ui, storage.local | Mobile-only: device.camera/gps/haptics/push/biometrics", "Universal: net (blocked & mockable via net.mock in tests), time, rand, log", "Server http.* helpers: http.header(name)->Option, http.method(), http.path(), http.ip()"] }), DocSection({ id: "sec-ui", slug: "ui", num: "06", title: "UI (32), SSE & Mobile", eyebrow: "06 · REACTIVE WEB + EXPO MOBILE", lead: "Write UI once in `view` with 32 compile-time-checked primitives (including native syntax-highlighted `CodeBlock` and `ui.copy`), typed layout tokens, stateful components with `Slot()`, SPA/Mobile Router, real-time `on_live` SSE, and first-class React Native / Expo output.", snippet_title: "ui.ae · Theme docs, Slot(), on_live SSE, Tabs, Table, CodeBlock & Mobile device.*", snippet_lang: "ae", snippet_code: "view DocsCard(title: String) uses [ui] {\n  render {\n    Card(padding: 18, radius: \"lg\") {\n      Column(gap: 10) {\n        Subheading(title)\n        Slot()\n      }\n    }\n  }\n}\n\nview OpsBoard() uses [ui, net, device.haptics] {\n  state tab: String = \"Overview\"\n  state orders: List<Order> = []\n  on_mount { reload() }\n  on_live [Order] { reload() } // Transaction-safe GET /_aether/events SSE\n\n  fn reload() uses [net] {\n    match Orders.list() { Ok(xs) => { orders = xs } Err(_) => {} }\n  }\n  fn copy_cmd() uses [ui, device.haptics] {\n    device.haptics.impact(\"medium\")\n    ui.copy(\"aether dev app.ae --port 3000\")\n    ui.toast(\"Copied CLI command!\")\n  }\n\n  render {\n    Page(title: \"Operations\", theme: \"docs\") {\n      Column(gap: 16, width: \"lg\") {\n        Tabs(items: [\"Overview\", \"Orders\"], active: tab, on_change: (t) => { tab = t })\n        CodeBlock(title: \"terminal\", lang: \"sh\", code: \"aether dev app.ae --port 3000\")\n        Button(label: \"Copy & Haptic Ping\", on_click: copy_cmd)\n      }\n    }\n  }\n}\nroute \"/\" -> OpsBoard", callout: "Every UI tag, prop, route param (`E0132`), and layout token (`width`, `grow`, `radius`, `tone`, `hide_on` -> `E0137`) is statically verified with did-you-mean autofixes. Mobile builds auto-generate `App.tsx`, `package.json`, and `app.json`.", highlights: ["Layout (8): Page (focus|store|dark|docs), Column, Row, Grid, Split, Card, Divider, Slot", "Display (18): CodeBlock, Heading, Subheading, Text, Badge, Stat, ProgressBar, Banner, EmptyState, Image, Price, SpecRow, Link, Spinner, Avatar, Table, Splash, Modal", "Controls (6): Input(kind:), Textarea, Select, Button, Checkbox, Tabs", "Client/Mobile runtime: ui.copy/toast/navigate/back/celebrate/pulse/burst, storage.*, device.*"] }), DocSection({ id: "sec-agents", slug: "agents", num: "07", title: "AI Agents, Context & MCP", eyebrow: "07 · AI-AGENT PROTOCOL", lead: "Engineered from day one for 1-shot autonomous coding agents: a single-call ~400-token project snapshot (`aether context`), 10 native zero-dep MCP tools (`aether mcp`), `llms.txt`, and deterministic self-healing (`aether fix`).", snippet_title: "terminal · aether context apps/shop.ae (1,680 lines -> <2.5 KB in ~1ms)", snippet_lang: "sh", snippet_code: "# 1. Single-call situational awareness (~400-600 tokens instead of 5 tool calls)\naether context apps/shop.ae --json\n\n# 2. Deterministic AI edit-verify-heal loop\naether check apps/shop.ae --json\naether fix apps/shop.ae --json\naether test apps/shop.ae --json\naether build apps/shop.ae --target all --out dist --minify\n\n# 3. Native Zero-Dep MCP Server (10 tools over stdio)\n# { \"mcpServers\": { \"aether\": { \"command\": \"aether\", \"args\": [\"mcp\"] } } }", callout: "Blind-Agent Benchmark: a fresh agent with zero knowledge of Aether's internals built a 283-line full-stack Todo App on attempt 1 with 0 syntax/type errors; 1 `aether fix` call cleared 4 missing `uses [net]` -> 5/5 inline tests passing in ~1 ms!", highlights: ["aether context <file> [--json]: multi-file graph, error status + fixable count, models, REST routes, policies, views & tests", "aether mcp: 10 structured stdio tools (aether_spec, aether_context, aether_check, aether_fix, aether_outline, aether_symbol, aether_test, aether_build, aether_fmt, aether_openapi)", "LLM anti-habit recovery heals const/var, ===, function/def, async/await, Enum::Variant, null, missing uses & UI typos", "Machine-readable llms.txt published alongside this live Aether-compiled docs portal"] }), DocSection({ id: "sec-cli", slug: "cli", num: "08", title: "CLI (18), Minify & Errors", eyebrow: "08 · TOOLING & DIAGNOSTICS", lead: "14 zero-dependency commands in one 2.0 MB stripped Rust binary — from instant scaffolding (`aether new`) and SSE hot-reload (`aether dev`) to tree-shaken minified production builds (`--minify`) and structured error codes (`E0001`-`E0406`).", snippet_title: "terminal · End-to-end Aether workflow from scaffold to minified production", snippet_lang: "sh", snippet_code: "aether doctor                             # Verify Bun, Node, SQLite toolchain\naether new my-app --template fullstack    # Scaffold fullstack | api | minimal\ncd my-app\naether context app.ae                     # ~400-token project snapshot\naether dev app.ae --port 3000             # Live watcher + .env + SSE HMR + error overlay\naether test app.ae --json                 # Isolated :memory: SQLite inline tests (~1ms)\naether build app.ae --target all --out dist --minify\nPORT=3000 AETHER_LOG=json bun dist/server/server.mjs", callout: "Exit codes are deterministic for scripts and CI pipelines: `0` = OK · `1` = check/compile/test failure · `2` = CLI usage or I/O error.", highlights: ["14 commands: spec, context, check, fix, fmt, outline, openapi, test, build, dev, new, doctor, lsp, mcp", "aether build --minify strips duplicate views, tree-shakes across realms, and minifies JS & CSS", "Zero-dep LSP (aether lsp) + zero-npm VS Code / Cursor extension in editors/vscode/", "Filter the complete E0001-E0406 diagnostic catalog interactively below"] }), DocSection({ id: "sec-releases", slug: "releases", num: "09", title: "Release History (v0.3-v1.0)", eyebrow: "09 · CHANGELOG & ROADMAP", lead: "Every Aether milestone ships with zero external Rust crates, zero npm packages in Backend/Web outputs, and cross-runtime CI verification on both Bun and Node 24.", snippet_title: "roadmap.ae · What shipped through v0.9.1 & what comes next in v1.0", snippet_lang: "ae", snippet_code: "// Shipped through v0.9.1 (91/91 tests passing on Bun 1.3.11 & Node 24.1.0):\n// v0.3   Gradual types, enum + exhaustive match (E0120), composable views, real ?\n// v0.4   Multi-file import, stateful components + Slot(), Router, SQLite WAL, HMAC Auth\n// v0.5   Relational SQLite + ACID tx, env/net/json/extern, LSP + VS Code, HMR dev, aether new\n// v0.6   on_live SSE, @index/@unique, MCP server, aether fmt, Mobile parity, raw strings, maps\n// v0.7   @get-@delete REST/Webhooks, @every/@cron, @ref FKs, db.patch/exists, webhook HMAC\n// v0.8   Auto OpenAPI 3.1 + /_aether/docs, @rate_limit, @cache, aether doctor\n// v0.8.1 Routed-view dedup, tree-shaking, --minify, Gzip + ETag 304 (-88.3% wire Web JS)\n// v0.9   AI-Agent Context Engine (aether context + 10th MCP tool) & llms.txt\n// v0.9.1 CodeBlock primitive, ui.copy(), docs theme & dogfooded pure-Aether docs portal!\n//\n// Next -> v1.0:\n// - Typed JOIN/preload over @ref(Model) + versioned SQL migrations\n// - Optimistic UI blocks + bidirectional WebSocket presence channels\n// - Official .vsix VS Code package & WebAssembly / Edge Worker target", callout: "All 3 GitHub repositories (`bujosa/aether`, `bujosa/aether-docs`, `bujosa/aether-todo`) stay 100% synced and continuously verified.", highlights: ["91/91 Rust compiler & live server tests passing on both Bun 1.3.11 and Node 24.1.0", "Zero compiler warnings; 2.0 MB stripped LTO release binary", "Three real showcase apps: Storefront (apps/shop.ae), Todo (aether-todo), and this Docs Portal (docs.ae)", "Path to v1.0: typed @ref preloads, optimistic UI + WebSockets, and Edge/WASM target"] }), DocSection({ id: "sec-packages", slug: "packages", num: "10", title: "Packages, Sandbox & Migrations", eyebrow: "10 · v0.10 CAPABILITY-SANDBOXED PACKAGES", lead: "Share and install reusable .ae packages safely without npm's supply-chain chaos: zero postinstall scripts, deterministic SHA-256 aether.lock, bare/subpath/selective/alias imports, compile-time capability sandboxing (E0309), plus db.children/db.parent and SQLite DDL migrations (aether migrate).", snippet_title: "packages.ae · Reusable packages, E0309 capability sandbox, db.children & aether migrate", snippet_lang: "ae", snippet_code: "// 1. Author a capability-sandboxed package:\n//    aether new my-kit --template package  (aether.json -> \"permissions\": [\"ui\"])\n// 2. Install & lock in any app:\n//    aether add aether-kit --path ./packages/aether-kit\n//    aether add stripe-kit --git https://github.com/user/stripe-kit.git --tag v1.0.0\n//    aether pkg audit --json    (verifies declared permissions vs actual effects!)\n\nimport { slugify, format_usd, MetricPill } from \"aether-kit\"\n\nservice StoreRel {\n  fn product_reviews(product_id: String) -> List<Review> uses [db.read] {\n    db.children(\"Review\", \"product_id\", product_id)\n  }\n\n  fn review_product(review_id: String) -> Option<Product> uses [db.read] {\n    match db.find(\"Review\", review_id) {\n      Some(r) => db.parent(\"Product\", r.product_id)\n      None => None\n    }\n  }\n}\n\n// 3. Emit deterministic SQLite DDL migration (topologically ordered + sha256 fingerprint):\n//    aether migrate app.ae --out migrations/", callout: "Supply-chain immunity: a pure package (`\"permissions\": []`) is mathematically prevented by the compiler (`E0309`) from ever touching `secrets`, `env`, `net`, `db.*`, or `fs.*`. Consumers can even narrow a dependency's permissions further in `aether.json`.", highlights: ["aether new <name> --template package + aether add <pkg> --path|--git + aether install + aether.lock (SHA-256)", "Compile-time E0309 enforces package permissions & consumer caps; zero postinstall shell execution", "aether pkg audit [--json] & aether pkg pack (.tar.gz + sha256) + MCP aether_pkg_audit", "Typed db.children / db.parent + deterministic aether migrate [--out migrations/] + MCP aether_migrate"] }), DocSection({ id: "sec-playground", slug: "playground", num: "11", title: "Live Playground & v1.0", eyebrow: "11 · v1.0 GA · OPTIMISTIC UI · WEBSOCKETS · EDGE WORKERS", lead: "Test the REAL zero-dependency Rust Aether compiler right here in the browser (check, context, migrate, openapi) — powered by Aether's own `extern fn`, `@post \"/api/playground/run\"`, and `@rate_limit 30` — plus explore v1.0's Optimistic UI, RFC 6455 WebSockets & Edge Workers!", snippet_title: "v1_features.ae · optimistic { ... }, on_channel WebSockets, realtime.* & --target edge", snippet_lang: "ae", snippet_code: "service Chat {\n  @post \"/api/chat\"\n  fn send(room: String, text: String) -> Result<Bool, String> uses [net] {\n    ok(realtime.publish(room, text))\n  }\n}\n\nview LiveRoom() uses [ui, net] {\n  state msgs: List<String> = []\n  state draft: String = \"\"\n\n  on_channel \"lobby\" (msg: String) { msgs.push(msg) }\n\n  fn post() uses [ui, net] {\n    let text = draft\n    let res = optimistic {\n      msgs.push(text)\n      draft = \"\"\n      Chat.send(\"lobby\", text)\n    }\n    match res {\n      Ok(_) => {}\n      Err(e) => { ui.toast(e) } // Auto-rolled back `msgs` & `draft` on Err!\n    }\n  }\n\n  render {\n    Page(title: \"Live Room\", theme: \"docs\") {\n      Column(gap: 10) {\n        Input(value: bind draft, placeholder: \"Say hi...\", on_submit: post)\n        for m in msgs { Text(m) }\n      }\n    }\n  }\n}", callout: "Compile any Aether service to Cloudflare Workers / Deno Deploy / Vercel Edge with `aether build app.ae --target edge --out dist --minify` (0 `node:*` imports!), pack VS Code `.vsix` via `bash scripts/pack-vsix.sh`, or install globally via `bash install.sh`.", highlights: ["optimistic { ... }: instant 0ms UI updates with automatic state rollback on Err (E0310 outside view)", "Bidirectional RFC 6455 WebSockets on Node 24 & native Bun.serve on Bun (/_aether/ws + realtime.* + on_channel)", "Web-Standard Edge Worker target (--target edge -> worker.mjs + wrangler.toml, 0 node:* imports)", "Live sandboxed Playground below invoking the real Aether Rust binary via extern fn"] })];
}
function all_benchmarks() {
return [BenchmarkItem({ id: "b-web-js", asset: "web/app.js", before_label: "191.5 KB", after_label: "116.3 KB (-39.3%)", wire_label: "22.5 KB gzip", savings_pct: 88 }), BenchmarkItem({ id: "b-web-css", asset: "web/styles.css", before_label: "28.5 KB", after_label: "24.0 KB (-15.7%)", wire_label: "5.5 KB gzip", savings_pct: 81 }), BenchmarkItem({ id: "b-openapi", asset: "/_aether/openapi.json", before_label: "9.4 KB raw", after_label: "Pre-gzip + ETag", wire_label: "1.6 KB gzip (304)", savings_pct: 83 }), BenchmarkItem({ id: "b-mobile", asset: "mobile/App.tsx", before_label: "161.5 KB", after_label: "133.0 KB (-17.6%)", wire_label: "Tree-shaken TSX", savings_pct: 18 }), BenchmarkItem({ id: "b-server", asset: "server/server.mjs", before_label: "143.4 KB", after_label: "128.4 KB (-10.5%)", wire_label: "Zero-npm ESM", savings_pct: 11 })];
}
function all_error_codes() {
return [ErrorCodeEntry({ id: "e1", range: "E0001-E0039", category: "Syntax & Anti-Habits", details: "Auto-fixable const/var/===/function/def/async/await/::/null, string interpolation (E0020), extern syntax (E0021)" }), ErrorCodeEntry({ id: "e2", range: "E0040-E0046", category: "Modules, Packages & FFI", details: "Import cycle (E0040), missing file (E0041), unknown export (E0042), missing .mjs FFI (E0043), alias shadow (E0045), undeclared package (E0046)" }), ErrorCodeEntry({ id: "e3", range: "E0100-E0119", category: "Types & Schema", details: "Duplicate decl/route (E0100), arity/job params (E0102), gradual type/field/immutability (E0110-E0115), missing id: String (E0116)" }), ErrorCodeEntry({ id: "e4", range: "E0120", category: "Exhaustiveness", details: "Non-exhaustive match on enum, Option, Result, Bool or literals (functions & render)" }), ErrorCodeEntry({ id: "e5", range: "E0130-E0137", category: "UI & Layout Tokens", details: "Unknown UI tag/prop with did-you-mean autofix, route param mismatch (E0132), invalid layout token (E0137)" }), ErrorCodeEntry({ id: "e6", range: "E0138-E0142", category: "REST, Cron, FKs & Policies", details: "Reserved /_aether/ route (E0138), invalid @cron/@every (E0139), @ref FK checks (E0140-E0141), @cache/@rate_limit (E0142)" }), ErrorCodeEntry({ id: "e7", range: "E0201", category: "Effects", details: "Undeclared capability in uses [...] — always provides a deterministic autofix" }), ErrorCodeEntry({ id: "e8", range: "E0301-E0310", category: "Realm, Async & Sandbox", details: "Server in view (E0301), client in service (E0302), async in pure/render/tx (E0304-E0306), extern realm (E0308), package capability violation (E0309), optimistic outside view (E0310)" }), ErrorCodeEntry({ id: "e9", range: "E0401-E0406", category: "Control Flow", details: "? / .ok_or() propagation rules (E0401-E0404), break/continue outside loop (E0406)" })];
}
function search_sections(query) {
const q = String(query.trim()).toLowerCase();
if (__ae_is_empty(q)) {
return all_sections();
}
return all_sections().filter((s) => {
return (((((__ae_includes(String(s.title).toLowerCase(), q) || __ae_includes(String(s.slug).toLowerCase(), q)) || __ae_includes(String(s.lead).toLowerCase(), q)) || __ae_includes(String(s.snippet_code).toLowerCase(), q)) || __ae_includes(String(s.callout).toLowerCase(), q)) || (s.highlights).some((h) => (__ae_includes(String(h).toLowerCase(), q))));
});
}
function filter_errors(query) {
const q = String(query.trim()).toLowerCase();
if (__ae_is_empty(q)) {
return all_error_codes();
}
return all_error_codes().filter((e) => {
return ((__ae_includes(String(e.range).toLowerCase(), q) || __ae_includes(String(e.category).toLowerCase(), q)) || __ae_includes(String(e.details).toLowerCase(), q));
});
}
function find_section(slug) {
return __ae_find(all_sections(), (s) => (__ae_eq(s.slug, slug)));
}
async function run_playground(mode, source) {
try {
const __mod = await import("./extern/docs/playground.mjs");
if (typeof __mod.run_playground !== "function") throw new Error("extern module './playground.mjs' does not export function 'run_playground'");
const __raw = await __mod.run_playground(mode, source);
return __ae_extern_value("result", __raw, "extern run_playground()", __ae_dec_string, __ae_dec_string);
} catch (__e) {
return err(__ae_errmsg(__e));
}
}
const DocsApi = {
list_sections() {
return ok(all_sections());
},
get_section(slug) {
return __ae_ok_or(find_section(slug), `Documentation section '${slug}' not found`);
},
search(q) {
return ok(search_sections(q));
},
spec() {
return ok(ai_spec_v09());
},
benchmarks() {
return ok(all_benchmarks());
},
errors(q) {
return ok(filter_errors(q));
},
async playground(mode, source) {
return (await run_playground(mode, source));
},
};
const __aetherSchema = {
"DocSection": { fields: [
{ name: "id", kind: "text", opt: false },
{ name: "slug", kind: "text", opt: false, unique: true },
{ name: "num", kind: "text", opt: false },
{ name: "title", kind: "text", opt: false },
{ name: "eyebrow", kind: "text", opt: false },
{ name: "lead", kind: "text", opt: false },
{ name: "snippet_title", kind: "text", opt: false },
{ name: "snippet_lang", kind: "text", opt: false },
{ name: "snippet_code", kind: "text", opt: false },
{ name: "callout", kind: "text", opt: false },
{ name: "highlights", kind: "json", opt: false },
] },
"BenchmarkItem": { fields: [
{ name: "id", kind: "text", opt: false },
{ name: "asset", kind: "text", opt: false },
{ name: "before_label", kind: "text", opt: false },
{ name: "after_label", kind: "text", opt: false },
{ name: "wire_label", kind: "text", opt: false },
{ name: "savings_pct", kind: "int", opt: false },
] },
"CliCommand": { fields: [
{ name: "id", kind: "text", opt: false },
{ name: "cmd", kind: "text", opt: false },
{ name: "speed", kind: "text", opt: false },
{ name: "summary", kind: "text", opt: false },
] },
"ErrorCodeEntry": { fields: [
{ name: "id", kind: "text", opt: false },
{ name: "range", kind: "text", opt: false },
{ name: "category", kind: "text", opt: false },
{ name: "details", kind: "text", opt: false },
] },
"McpToolEntry": { fields: [
{ name: "id", kind: "text", opt: false },
{ name: "name", kind: "text", opt: false },
{ name: "version", kind: "text", opt: false },
{ name: "summary", kind: "text", opt: false },
] },
"ReleaseEntry": { fields: [
{ name: "id", kind: "text", opt: false },
{ name: "version", kind: "text", opt: false },
{ name: "title", kind: "text", opt: false },
{ name: "tone", kind: "text", opt: false },
{ name: "summary", kind: "text", opt: false },
] },
};
try {
db.__init(__aetherSchema);
} catch (e) {
console.error("[aether] " + (e && e.message ? e.message : e));
process.exit(1);
}
const __aetherRpc = {
"DocsApi.list_sections": { arity: 0, result: true, decode: (a) => [] },
"DocsApi.get_section": { arity: 1, result: true, decode: (a) => [__ae_dec_string(a[0], "slug")] },
"DocsApi.search": { arity: 1, result: true, decode: (a) => [__ae_dec_string(a[0], "q")] },
"DocsApi.spec": { arity: 0, result: true, decode: (a) => [] },
"DocsApi.benchmarks": { arity: 0, result: true, decode: (a) => [] },
"DocsApi.errors": { arity: 1, result: true, decode: (a) => [__ae_dec_string(a[0], "q")] },
"DocsApi.playground": { arity: 2, result: true, decode: (a) => [__ae_dec_string(a[0], "mode"), __ae_dec_string(a[1], "source")] },
};
const __aetherHttpRoutes = [
{ method: "GET", path: "/api/docs/sections", service: "DocsApi", fnName: "list_sections", auth: null, returnsResult: true, returnsOption: false, rawBodyOnly: false, rateLimit: 240, cacheTtl: 300, extract: (params, url, rawBody, parsedJson) => [] },
{ method: "GET", path: "/api/docs/sections/:slug", service: "DocsApi", fnName: "get_section", auth: null, returnsResult: true, returnsOption: false, rawBodyOnly: false, rateLimit: 240, cacheTtl: 300, extract: (params, url, rawBody, parsedJson) => [__ae_parseScalar(params["slug"], "String", "slug")] },
{ method: "GET", path: "/api/docs/search", service: "DocsApi", fnName: "search", auth: null, returnsResult: true, returnsOption: false, rawBodyOnly: false, rateLimit: 240, cacheTtl: 60, extract: (params, url, rawBody, parsedJson) => [(url.searchParams.get("q") ?? "")] },
{ method: "GET", path: "/api/docs/spec", service: "DocsApi", fnName: "spec", auth: null, returnsResult: true, returnsOption: false, rawBodyOnly: false, rateLimit: 240, cacheTtl: 300, extract: (params, url, rawBody, parsedJson) => [] },
{ method: "GET", path: "/api/docs/benchmarks", service: "DocsApi", fnName: "benchmarks", auth: null, returnsResult: true, returnsOption: false, rawBodyOnly: false, rateLimit: 240, cacheTtl: 300, extract: (params, url, rawBody, parsedJson) => [] },
{ method: "GET", path: "/api/docs/errors", service: "DocsApi", fnName: "errors", auth: null, returnsResult: true, returnsOption: false, rawBodyOnly: false, rateLimit: 240, cacheTtl: 300, extract: (params, url, rawBody, parsedJson) => [(url.searchParams.get("q") ?? "")] },
{ method: "POST", path: "/api/playground/run", service: "DocsApi", fnName: "playground", auth: null, returnsResult: true, returnsOption: false, rawBodyOnly: false, rateLimit: 30, cacheTtl: 0, extract: (params, url, rawBody, parsedJson) => [((() => { const __v = (parsedJson && typeof parsedJson === "object" && !Array.isArray(parsedJson) && Object.prototype.hasOwnProperty.call(parsedJson, "mode")) ? parsedJson["mode"] : url.searchParams.get("mode"); return __ae_dec_string(__v, "mode"); })()), ((() => { const __v = (parsedJson && typeof parsedJson === "object" && !Array.isArray(parsedJson) && Object.prototype.hasOwnProperty.call(parsedJson, "source")) ? parsedJson["source"] : url.searchParams.get("source"); return __ae_dec_string(__v, "source"); })())] },
];
const __aetherPolicy = {
"DocsApi.list_sections": { rateLimit: 240, cacheTtl: 300 },
"DocsApi.get_section": { rateLimit: 240, cacheTtl: 300 },
"DocsApi.search": { rateLimit: 240, cacheTtl: 60 },
"DocsApi.spec": { rateLimit: 240, cacheTtl: 300 },
"DocsApi.benchmarks": { rateLimit: 240, cacheTtl: 300 },
"DocsApi.errors": { rateLimit: 240, cacheTtl: 300 },
"DocsApi.playground": { rateLimit: 30, cacheTtl: 0 },
};
const __aetherOpenApiJson = "{\"openapi\":\"3.1.0\",\"info\":{\"title\":\"Aether (.ae) v1.3.0 — Official Docs & Live Playground\",\"version\":\"1.0.0\",\"description\":\"Auto-generated by Aether Compiler v0.8.0\"},\"paths\":{\"/_aether/rpc/DocsApi/benchmarks\":{\"post\":{\"operationId\":\"rpc.DocsApi.benchmarks\",\"tags\":[\"RPC: DocsApi\"],\"summary\":\"DocsApi.benchmarks()\",\"requestBody\":{\"required\":true,\"content\":{\"application/json\":{\"schema\":{\"type\":\"object\",\"properties\":{\"args\":{\"type\":\"array\",\"prefixItems\":[]}},\"required\":[\"args\"]}}}},\"responses\":{\"200\":{\"description\":\"RPC result envelope { result }\"}},\"x-aether-uses\":[],\"x-aether-rate-limit-rpm\":240,\"x-aether-cache-ttl\":300}},\"/_aether/rpc/DocsApi/errors\":{\"post\":{\"operationId\":\"rpc.DocsApi.errors\",\"tags\":[\"RPC: DocsApi\"],\"summary\":\"DocsApi.errors(q: String)\",\"requestBody\":{\"required\":true,\"content\":{\"application/json\":{\"schema\":{\"type\":\"object\",\"properties\":{\"args\":{\"type\":\"array\",\"prefixItems\":[{\"type\":\"string\"}]}},\"required\":[\"args\"]}}}},\"responses\":{\"200\":{\"description\":\"RPC result envelope { result }\"}},\"x-aether-uses\":[],\"x-aether-rate-limit-rpm\":240,\"x-aether-cache-ttl\":300}},\"/_aether/rpc/DocsApi/get_section\":{\"post\":{\"operationId\":\"rpc.DocsApi.get_section\",\"tags\":[\"RPC: DocsApi\"],\"summary\":\"DocsApi.get_section(slug: String)\",\"requestBody\":{\"required\":true,\"content\":{\"application/json\":{\"schema\":{\"type\":\"object\",\"properties\":{\"args\":{\"type\":\"array\",\"prefixItems\":[{\"type\":\"string\"}]}},\"required\":[\"args\"]}}}},\"responses\":{\"200\":{\"description\":\"RPC result envelope { result }\"}},\"x-aether-uses\":[],\"x-aether-rate-limit-rpm\":240,\"x-aether-cache-ttl\":300}},\"/_aether/rpc/DocsApi/list_sections\":{\"post\":{\"operationId\":\"rpc.DocsApi.list_sections\",\"tags\":[\"RPC: DocsApi\"],\"summary\":\"DocsApi.list_sections()\",\"requestBody\":{\"required\":true,\"content\":{\"application/json\":{\"schema\":{\"type\":\"object\",\"properties\":{\"args\":{\"type\":\"array\",\"prefixItems\":[]}},\"required\":[\"args\"]}}}},\"responses\":{\"200\":{\"description\":\"RPC result envelope { result }\"}},\"x-aether-uses\":[],\"x-aether-rate-limit-rpm\":240,\"x-aether-cache-ttl\":300}},\"/_aether/rpc/DocsApi/playground\":{\"post\":{\"operationId\":\"rpc.DocsApi.playground\",\"tags\":[\"RPC: DocsApi\"],\"summary\":\"DocsApi.playground(mode: String, source: String)\",\"requestBody\":{\"required\":true,\"content\":{\"application/json\":{\"schema\":{\"type\":\"object\",\"properties\":{\"args\":{\"type\":\"array\",\"prefixItems\":[{\"type\":\"string\"},{\"type\":\"string\"}]}},\"required\":[\"args\"]}}}},\"responses\":{\"200\":{\"description\":\"RPC result envelope { result }\"}},\"x-aether-uses\":[\"fs.write\"],\"x-aether-rate-limit-rpm\":30}},\"/_aether/rpc/DocsApi/search\":{\"post\":{\"operationId\":\"rpc.DocsApi.search\",\"tags\":[\"RPC: DocsApi\"],\"summary\":\"DocsApi.search(q: String)\",\"requestBody\":{\"required\":true,\"content\":{\"application/json\":{\"schema\":{\"type\":\"object\",\"properties\":{\"args\":{\"type\":\"array\",\"prefixItems\":[{\"type\":\"string\"}]}},\"required\":[\"args\"]}}}},\"responses\":{\"200\":{\"description\":\"RPC result envelope { result }\"}},\"x-aether-uses\":[],\"x-aether-rate-limit-rpm\":240,\"x-aether-cache-ttl\":60}},\"/_aether/rpc/DocsApi/spec\":{\"post\":{\"operationId\":\"rpc.DocsApi.spec\",\"tags\":[\"RPC: DocsApi\"],\"summary\":\"DocsApi.spec()\",\"requestBody\":{\"required\":true,\"content\":{\"application/json\":{\"schema\":{\"type\":\"object\",\"properties\":{\"args\":{\"type\":\"array\",\"prefixItems\":[]}},\"required\":[\"args\"]}}}},\"responses\":{\"200\":{\"description\":\"RPC result envelope { result }\"}},\"x-aether-uses\":[],\"x-aether-rate-limit-rpm\":240,\"x-aether-cache-ttl\":300}},\"/api/docs/benchmarks\":{\"get\":{\"operationId\":\"DocsApi.benchmarks\",\"tags\":[\"DocsApi\"],\"summary\":\"GET /api/docs/benchmarks\",\"responses\":{\"200\":{\"description\":\"Success\",\"content\":{\"application/json\":{\"schema\":{\"type\":\"array\",\"items\":{\"$ref\":\"#/components/schemas/BenchmarkItem\"}}}}},\"400\":{\"description\":\"Bad Request / Validation Error\",\"content\":{\"application/json\":{\"schema\":{\"$ref\":\"#/components/schemas/ErrorResponse\"}}}},\"429\":{\"description\":\"Too Many Requests\"}},\"x-aether-uses\":[],\"x-aether-rate-limit-rpm\":240,\"x-aether-cache-ttl\":300}},\"/api/docs/errors\":{\"get\":{\"operationId\":\"DocsApi.errors\",\"tags\":[\"DocsApi\"],\"summary\":\"GET /api/docs/errors\",\"parameters\":[{\"name\":\"q\",\"in\":\"query\",\"required\":true,\"schema\":{\"type\":\"string\"}}],\"responses\":{\"200\":{\"description\":\"Success\",\"content\":{\"application/json\":{\"schema\":{\"type\":\"array\",\"items\":{\"$ref\":\"#/components/schemas/ErrorCodeEntry\"}}}}},\"400\":{\"description\":\"Bad Request / Validation Error\",\"content\":{\"application/json\":{\"schema\":{\"$ref\":\"#/components/schemas/ErrorResponse\"}}}},\"429\":{\"description\":\"Too Many Requests\"}},\"x-aether-uses\":[],\"x-aether-rate-limit-rpm\":240,\"x-aether-cache-ttl\":300}},\"/api/docs/search\":{\"get\":{\"operationId\":\"DocsApi.search\",\"tags\":[\"DocsApi\"],\"summary\":\"GET /api/docs/search\",\"parameters\":[{\"name\":\"q\",\"in\":\"query\",\"required\":true,\"schema\":{\"type\":\"string\"}}],\"responses\":{\"200\":{\"description\":\"Success\",\"content\":{\"application/json\":{\"schema\":{\"type\":\"array\",\"items\":{\"$ref\":\"#/components/schemas/DocSection\"}}}}},\"400\":{\"description\":\"Bad Request / Validation Error\",\"content\":{\"application/json\":{\"schema\":{\"$ref\":\"#/components/schemas/ErrorResponse\"}}}},\"429\":{\"description\":\"Too Many Requests\"}},\"x-aether-uses\":[],\"x-aether-rate-limit-rpm\":240,\"x-aether-cache-ttl\":60}},\"/api/docs/sections\":{\"get\":{\"operationId\":\"DocsApi.list_sections\",\"tags\":[\"DocsApi\"],\"summary\":\"GET /api/docs/sections\",\"responses\":{\"200\":{\"description\":\"Success\",\"content\":{\"application/json\":{\"schema\":{\"type\":\"array\",\"items\":{\"$ref\":\"#/components/schemas/DocSection\"}}}}},\"400\":{\"description\":\"Bad Request / Validation Error\",\"content\":{\"application/json\":{\"schema\":{\"$ref\":\"#/components/schemas/ErrorResponse\"}}}},\"429\":{\"description\":\"Too Many Requests\"}},\"x-aether-uses\":[],\"x-aether-rate-limit-rpm\":240,\"x-aether-cache-ttl\":300}},\"/api/docs/sections/{slug}\":{\"get\":{\"operationId\":\"DocsApi.get_section\",\"tags\":[\"DocsApi\"],\"summary\":\"GET /api/docs/sections/:slug\",\"parameters\":[{\"name\":\"slug\",\"in\":\"path\",\"required\":true,\"schema\":{\"type\":\"string\"}}],\"responses\":{\"200\":{\"description\":\"Success\",\"content\":{\"application/json\":{\"schema\":{\"$ref\":\"#/components/schemas/DocSection\"}}}},\"400\":{\"description\":\"Bad Request / Validation Error\",\"content\":{\"application/json\":{\"schema\":{\"$ref\":\"#/components/schemas/ErrorResponse\"}}}},\"429\":{\"description\":\"Too Many Requests\"}},\"x-aether-uses\":[],\"x-aether-rate-limit-rpm\":240,\"x-aether-cache-ttl\":300}},\"/api/docs/spec\":{\"get\":{\"operationId\":\"DocsApi.spec\",\"tags\":[\"DocsApi\"],\"summary\":\"GET /api/docs/spec\",\"responses\":{\"200\":{\"description\":\"Success\",\"content\":{\"application/json\":{\"schema\":{\"type\":\"string\"}}}},\"400\":{\"description\":\"Bad Request / Validation Error\",\"content\":{\"application/json\":{\"schema\":{\"$ref\":\"#/components/schemas/ErrorResponse\"}}}},\"429\":{\"description\":\"Too Many Requests\"}},\"x-aether-uses\":[],\"x-aether-rate-limit-rpm\":240,\"x-aether-cache-ttl\":300}},\"/api/playground/run\":{\"post\":{\"operationId\":\"DocsApi.playground\",\"tags\":[\"DocsApi\"],\"summary\":\"POST /api/playground/run\",\"requestBody\":{\"required\":true,\"content\":{\"application/json\":{\"schema\":{\"type\":\"object\",\"properties\":{\"mode\":{\"type\":\"string\"},\"source\":{\"type\":\"string\"}},\"required\":[\"mode\",\"source\"]}}}},\"responses\":{\"200\":{\"description\":\"Success\",\"content\":{\"application/json\":{\"schema\":{\"type\":\"string\"}}}},\"400\":{\"description\":\"Bad Request / Validation Error\",\"content\":{\"application/json\":{\"schema\":{\"$ref\":\"#/components/schemas/ErrorResponse\"}}}},\"429\":{\"description\":\"Too Many Requests\"}},\"x-aether-uses\":[\"fs.write\"],\"x-aether-rate-limit-rpm\":30}}},\"components\":{\"securitySchemes\":{\"BearerAuth\":{\"type\":\"http\",\"scheme\":\"bearer\",\"bearerFormat\":\"Aether-HMAC\"}},\"schemas\":{\"DocSection\":{\"type\":\"object\",\"properties\":{\"id\":{\"type\":\"string\"},\"slug\":{\"type\":\"string\"},\"num\":{\"type\":\"string\"},\"title\":{\"type\":\"string\"},\"eyebrow\":{\"type\":\"string\"},\"lead\":{\"type\":\"string\"},\"snippet_title\":{\"type\":\"string\"},\"snippet_lang\":{\"type\":\"string\"},\"snippet_code\":{\"type\":\"string\"},\"callout\":{\"type\":\"string\"},\"highlights\":{\"type\":\"array\",\"items\":{\"type\":\"string\"}}},\"required\":[\"id\",\"slug\",\"num\",\"title\",\"eyebrow\",\"lead\",\"snippet_title\",\"snippet_lang\",\"snippet_code\",\"callout\",\"highlights\"]},\"BenchmarkItem\":{\"type\":\"object\",\"properties\":{\"id\":{\"type\":\"string\"},\"asset\":{\"type\":\"string\"},\"before_label\":{\"type\":\"string\"},\"after_label\":{\"type\":\"string\"},\"wire_label\":{\"type\":\"string\"},\"savings_pct\":{\"type\":\"integer\"}},\"required\":[\"id\",\"asset\",\"before_label\",\"after_label\",\"wire_label\",\"savings_pct\"]},\"CliCommand\":{\"type\":\"object\",\"properties\":{\"id\":{\"type\":\"string\"},\"cmd\":{\"type\":\"string\"},\"speed\":{\"type\":\"string\"},\"summary\":{\"type\":\"string\"}},\"required\":[\"id\",\"cmd\",\"speed\",\"summary\"]},\"ErrorCodeEntry\":{\"type\":\"object\",\"properties\":{\"id\":{\"type\":\"string\"},\"range\":{\"type\":\"string\"},\"category\":{\"type\":\"string\"},\"details\":{\"type\":\"string\"}},\"required\":[\"id\",\"range\",\"category\",\"details\"]},\"McpToolEntry\":{\"type\":\"object\",\"properties\":{\"id\":{\"type\":\"string\"},\"name\":{\"type\":\"string\"},\"version\":{\"type\":\"string\"},\"summary\":{\"type\":\"string\"}},\"required\":[\"id\",\"name\",\"version\",\"summary\"]},\"ReleaseEntry\":{\"type\":\"object\",\"properties\":{\"id\":{\"type\":\"string\"},\"version\":{\"type\":\"string\"},\"title\":{\"type\":\"string\"},\"tone\":{\"type\":\"string\"},\"summary\":{\"type\":\"string\"}},\"required\":[\"id\",\"version\",\"title\",\"tone\",\"summary\"]},\"ErrorResponse\":{\"type\":\"object\",\"properties\":{\"error\":{\"type\":\"string\"}},\"required\":[\"error\"]}}}}";
const __aetherJobs = [
];
const __aetherWorkers = [
];
__ae_queue_register(__aetherWorkers);
const __aetherServices = { DocsApi };
const __aetherAuthMeta = {};
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_DIR = path.resolve(__dirname, "../web");
const PORT = process.env.PORT !== undefined && process.env.PORT !== "" ? Number(process.env.PORT) : 3000;
const MIME = {
".html": "text/html; charset=utf-8",
".js": "application/javascript; charset=utf-8",
".mjs": "application/javascript; charset=utf-8",
".css": "text/css; charset=utf-8",
".json": "application/json; charset=utf-8",
".svg": "image/svg+xml",
".png": "image/png",
".jpg": "image/jpeg",
".jpeg": "image/jpeg",
".webp": "image/webp",
".ico": "image/x-icon",
".txt": "text/plain; charset=utf-8",
".md": "text/markdown; charset=utf-8",
".pdf": "application/pdf",
".gif": "image/gif",
".csv": "text/csv; charset=utf-8",
".mp4": "video/mp4",
".mp3": "audio/mpeg",
".zip": "application/zip",
};
let __aeDevHook = null;
if (process.env.AETHER_DEV_HOOK) {
try {
const mod = await import(process.env.AETHER_DEV_HOOK);
__aeDevHook = mod && (mod.default || mod);
} catch (e) {
console.error("[aether] Failed to load AETHER_DEV_HOOK:", e);
}
}
const __aeMetrics = {
startedAt: Date.now(),
httpRequests: 0,
httpErrors: 0,
rpcCalls: 0,
restCalls: 0,
cacheHits: 0,
cacheMisses: 0,
rateLimited: 0,
dbWrites: 0,
latencies: [],
latencyIdx: 0,
routes: Object.create(null),
};
function __aeRecordMetric(method, pathname, status, durMs) {
if (pathname === "/_aether/metrics") return;
__aeMetrics.httpRequests += 1;
if (status >= 400) __aeMetrics.httpErrors += 1;
if (__aeMetrics.latencies.length < 512) __aeMetrics.latencies.push(durMs);
else {
__aeMetrics.latencies[__aeMetrics.latencyIdx] = durMs;
__aeMetrics.latencyIdx = (__aeMetrics.latencyIdx + 1) % 512;
}
const key = `${method} ${pathname}`;
__aeMetrics.routes[key] = (__aeMetrics.routes[key] || 0) + 1;
}
function __aeMetricsSnapshot() {
const ws = __aeWsStats(null);
const xs = __aeMetrics.latencies.slice().sort((a, b) => a - b);
const avg = xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
const p95 = xs.length ? xs[Math.min(xs.length - 1, Math.floor(xs.length * 0.95))] : 0;
return {
runtime: "aether-v1.1",
uptime_seconds: Number(((Date.now() - __aeMetrics.startedAt) / 1000).toFixed(2)),
http_requests_total: __aeMetrics.httpRequests,
http_errors_total: __aeMetrics.httpErrors,
rpc_calls_total: __aeMetrics.rpcCalls,
rest_calls_total: __aeMetrics.restCalls,
cache_hits_total: __aeMetrics.cacheHits,
cache_misses_total: __aeMetrics.cacheMisses,
rate_limited_total: __aeMetrics.rateLimited,
db_writes_total: __aeMetrics.dbWrites,
ws_active_clients: ws.total,
sse_active_clients: __aeLiveClients.size,
http_duration_ms_avg: Number(avg.toFixed(3)),
http_duration_ms_p95: Number(p95.toFixed(3)),
routes: __aeMetrics.routes,
};
}
function __aeMetricsPrometheus() {
const s = __aeMetricsSnapshot();
return [
'# HELP aether_uptime_seconds Process uptime in seconds.',
'# TYPE aether_uptime_seconds gauge',
`aether_uptime_seconds ${s.uptime_seconds}`,
'# HELP aether_http_requests_total Total HTTP requests handled.',
'# TYPE aether_http_requests_total counter',
`aether_http_requests_total ${s.http_requests_total}`,
'# HELP aether_http_errors_total Total HTTP 4xx/5xx responses.',
'# TYPE aether_http_errors_total counter',
`aether_http_errors_total ${s.http_errors_total}`,
'# HELP aether_rpc_calls_total Total typed RPC calls handled.',
'# TYPE aether_rpc_calls_total counter',
`aether_rpc_calls_total ${s.rpc_calls_total}`,
'# HELP aether_rest_calls_total Total declarative REST/Webhook route calls handled.',
'# TYPE aether_rest_calls_total counter',
`aether_rest_calls_total ${s.rest_calls_total}`,
'# HELP aether_cache_hits_total Response cache hits.',
'# TYPE aether_cache_hits_total counter',
`aether_cache_hits_total ${s.cache_hits_total}`,
'# HELP aether_cache_misses_total Response cache misses.',
'# TYPE aether_cache_misses_total counter',
`aether_cache_misses_total ${s.cache_misses_total}`,
'# HELP aether_rate_limited_total Requests rejected with HTTP 429.',
'# TYPE aether_rate_limited_total counter',
`aether_rate_limited_total ${s.rate_limited_total}`,
'# HELP aether_db_writes_total Total committed database write mutations.',
'# TYPE aether_db_writes_total counter',
`aether_db_writes_total ${s.db_writes_total}`,
'# HELP aether_ws_active_clients Currently connected WebSocket clients.',
'# TYPE aether_ws_active_clients gauge',
`aether_ws_active_clients ${s.ws_active_clients}`,
'# HELP aether_sse_active_clients Currently connected Live SSE clients.',
'# TYPE aether_sse_active_clients gauge',
`aether_sse_active_clients ${s.sse_active_clients}`,
'# HELP aether_http_duration_ms_avg Rolling average HTTP duration in milliseconds.',
'# TYPE aether_http_duration_ms_avg gauge',
`aether_http_duration_ms_avg ${s.http_duration_ms_avg}`,
'# HELP aether_http_duration_ms_p95 Rolling 95th percentile HTTP duration in milliseconds.',
'# TYPE aether_http_duration_ms_p95 gauge',
`aether_http_duration_ms_p95 ${s.http_duration_ms_p95}`,
"",
].join("\n");
}
function sendJson(res, status, payload, extraHeaders = null) {
const raw = Buffer.from(JSON.stringify(payload), "utf8");
const useGzip = Boolean(res.__aeAcceptGzip) && raw.length >= 1024;
const body = useGzip ? __aeNodeZlib.gzipSync(raw, { level: 6 }) : raw;
const headers = {
"Content-Type": "application/json; charset=utf-8",
"Content-Length": String(body.length),
"X-Content-Type-Options": "nosniff",
"X-Frame-Options": "DENY",
"Referrer-Policy": "strict-origin-when-cross-origin",
"Access-Control-Allow-Origin": "*",
"Access-Control-Allow-Headers": "Content-Type, Authorization",
"Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
};
if (useGzip) {
headers["Content-Encoding"] = "gzip";
headers["Vary"] = "Accept-Encoding";
}
if (extraHeaders) Object.assign(headers, extraHeaders);
res.writeHead(status, headers);
res.end(body);
}
const __aeOpenApiBuf = Buffer.from(__aetherOpenApiJson, "utf8");
const __aeOpenApiGzip = __aeNodeZlib.gzipSync(__aeOpenApiBuf, { level: 6 });
const __aeOpenApiEtag = `W/"oa-${crypto.createHash("sha1").update(__aeOpenApiBuf).digest("hex").slice(0, 12)}"`;
const __aeStaticCache = new Map();
const __aeCompressibleExts = new Set([".html", ".js", ".mjs", ".css", ".json", ".svg", ".txt", ".md"]);
function __ae_getStaticAsset(filePath) {
let cached = __aeStaticCache.get(filePath);
if (cached) return cached;
const stat = __aeNodeFs.statSync(filePath);
const raw = __aeNodeFs.readFileSync(filePath);
const ext = path.extname(filePath);
const mime = MIME[ext] || "application/octet-stream";
const etag = `W/"${stat.size}-${Math.trunc(stat.mtimeMs)}"`;
const gzip = __aeCompressibleExts.has(ext) && raw.length >= 1024
? __aeNodeZlib.gzipSync(raw, { level: 6 })
: null;
cached = { raw, gzip, etag, mime, ext };
if (__aeStaticCache.size < 256) __aeStaticCache.set(filePath, cached);
return cached;
}
const __aeRateBuckets = new Map();
function __ae_checkRateLimit(key, rpm) {
if (!rpm || rpm <= 0) return { ok: true, headers: null };
const nowMs = Date.now();
const windowMs = 60_000;
let stamps = __aeRateBuckets.get(key);
if (!stamps) {
if (__aeRateBuckets.size > 4096) __aeRateBuckets.clear();
stamps = [];
__aeRateBuckets.set(key, stamps);
}
while (stamps.length > 0 && nowMs - stamps[0] >= windowMs) stamps.shift();
if (stamps.length >= rpm) {
const retryAfter = Math.max(1, Math.ceil((windowMs - (nowMs - stamps[0])) / 1000));
return {
ok: false,
headers: {
"Retry-After": String(retryAfter),
"X-RateLimit-Limit": String(rpm),
"X-RateLimit-Remaining": "0",
},
};
}
stamps.push(nowMs);
return {
ok: true,
headers: {
"X-RateLimit-Limit": String(rpm),
"X-RateLimit-Remaining": String(Math.max(0, rpm - stamps.length)),
},
};
}
const __aeCache = new Map();
let __aeDbWriteGen = 0;
function __ae_cacheGet(key) {
const entry = __aeCache.get(key);
if (!entry) return null;
if (entry.gen !== __aeDbWriteGen || Date.now() > entry.expiresAt) {
__aeCache.delete(key);
return null;
}
return entry;
}
function __ae_cacheSet(key, status, payload, ttlSecs, gen) {
if (!ttlSecs || ttlSecs <= 0 || gen !== __aeDbWriteGen) return;
if (__aeCache.size >= 500) {
const first = __aeCache.keys().next().value;
if (first !== undefined) __aeCache.delete(first);
}
__aeCache.set(key, { status, payload, gen, expiresAt: Date.now() + ttlSecs * 1000 });
}
const __AETHER_DOCS_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Aether API Explorer</title>
<style>
  :root{--bg:#0b0f19;--surface:#131a2a;--border:#23304d;--text:#eef2ff;--muted:#94a3b8;--accent:#6366f1;--ok:#10b981;--warn:#f59e0b;--err:#f43f5e}
  *{box-sizing:border-box} body{margin:0;font-family:ui-sans-serif,system-ui,-apple-system,sans-serif;background:var(--bg);color:var(--text);line-height:1.5}
  header{padding:20px 28px;border-bottom:1px solid var(--border);display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between;background:var(--surface)}
  .title{font-size:20px;font-weight:700;display:flex;align-items:center;gap:10px}
  .pill{font-size:11px;padding:3px 9px;border-radius:999px;background:rgba(99,102,241,.2);color:#a5b4fc;font-weight:700}
  .bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  input,textarea{background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:8px;padding:8px 10px;font:13px ui-monospace,SFMono-Regular,monospace}
  a.btn,button{background:var(--accent);color:#fff;border:0;border-radius:8px;padding:8px 13px;font-weight:600;font-size:13px;cursor:pointer;text-decoration:none}
  button.sec{background:var(--surface);border:1px solid var(--border);color:var(--text)}
  main{max-width:1040px;margin:24px auto;padding:0 20px 60px;display:flex;flex-direction:column;gap:14px}
  .op{background:var(--surface);border:1px solid var(--border);border-radius:12px;overflow:hidden}
  .op-head{padding:12px 16px;display:flex;align-items:center;gap:10px;cursor:pointer;flex-wrap:wrap}
  .m{font-size:11px;font-weight:800;padding:3px 8px;border-radius:6px;text-transform:uppercase;min-width:58px;text-align:center}
  .m-get{background:rgba(16,185,129,.2);color:#6ee7b7}.m-post{background:rgba(99,102,241,.25);color:#a5b4fc}.m-put,.m-patch{background:rgba(245,158,11,.2);color:#fcd34d}.m-delete{background:rgba(244,63,94,.2);color:#fda4af}
  .path{font:14px ui-monospace,SFMono-Regular,monospace;font-weight:600}
  .meta{margin-left:auto;display:flex;gap:6px;font-size:11px;color:var(--muted)}
  .tag{padding:2px 7px;border-radius:999px;border:1px solid var(--border)}
  .op-body{display:none;padding:14px 16px;border-top:1px solid var(--border);gap:10px;flex-direction:column}
  .op.open .op-body{display:flex}
  pre{margin:0;background:var(--bg);border:1px solid var(--border);border-radius:8px;padding:12px;overflow:auto;font-size:12px;max-height:320px}
</style>
</head>
<body>
<header>
  <div class="title"><span>✦</span><span id="api-title">Aether API Explorer</span><span class="pill">OpenAPI 3.1</span></div>
  <div class="bar">
    <input id="bearer" placeholder="Bearer token (optional)" size="28" />
    <a class="btn" href="/_aether/openapi.json" target="_blank">openapi.json</a>
  </div>
</header>
<main id="ops">Loading OpenAPI schema...</main>
<script>
(async () => {
  const spec = await (await fetch("/_aether/openapi.json")).json();
  document.getElementById("api-title").textContent = (spec.info && spec.info.title) || "Aether API Explorer";
  const root = document.getElementById("ops");
  root.innerHTML = "";
  const entries = Object.entries(spec.paths || {});
  entries.sort(([a], [b]) => (a.startsWith("/_aether/") === b.startsWith("/_aether/") ? a.localeCompare(b) : a.startsWith("/_aether/") ? 1 : -1));
  for (const [path, methods] of entries) {
    for (const [method, op] of Object.entries(methods)) {
      const card = document.createElement("div");
      card.className = "op";
      const badges = [];
      if (op.security) badges.push('<span class="tag">Bearer Auth</span>');
      if (op["x-aether-rate-limit-rpm"]) badges.push('<span class="tag">' + op["x-aether-rate-limit-rpm"] + ' rpm</span>');
      if (op["x-aether-cache-ttl"]) badges.push('<span class="tag">cache ' + op["x-aether-cache-ttl"] + 's</span>');
      card.innerHTML = '<div class="op-head"><span class="m m-' + method + '">' + method + '</span><span class="path">' + path + '</span><div class="meta">' + badges.join("") + '</div></div>';
      const body = document.createElement("div");
      body.className = "op-body";
      const urlInput = document.createElement("input");
      urlInput.value = path;
      body.appendChild(urlInput);
      let reqArea = null;
      if (["post","put","patch"].includes(method)) {
        reqArea = document.createElement("textarea");
        reqArea.rows = 3;
        reqArea.value = path.startsWith("/_aether/rpc/") ? '{"args": []}' : '{}';
        body.appendChild(reqArea);
      }
      const btn = document.createElement("button");
      btn.textContent = "Send " + method.toUpperCase();
      const out = document.createElement("pre");
      out.textContent = "// Response will appear here";
      btn.onclick = async () => {
        const headers = {};
        const tok = document.getElementById("bearer").value.trim();
        if (tok) headers["Authorization"] = "Bearer " + tok;
        const init = { method: method.toUpperCase(), headers };
        if (reqArea) { headers["Content-Type"] = "application/json"; init.body = reqArea.value; }
        const t0 = performance.now();
        const r = await fetch(urlInput.value, init);
        const txt = await r.text();
        const ms = Math.round(performance.now() - t0);
        let fmt = txt;
        try { fmt = JSON.stringify(JSON.parse(txt), null, 2); } catch (_) {}
        const cacheHdr = r.headers.get("x-aether-cache");
        out.textContent = "HTTP " + r.status + " (" + ms + "ms)" + (cacheHdr ? " [cache: " + cacheHdr + "]" : "") + "\n\n" + fmt;
      };
      body.appendChild(btn);
      body.appendChild(out);
      card.querySelector(".op-head").onclick = () => card.classList.toggle("open");
      card.appendChild(body);
      root.appendChild(card);
    }
  }
})();
</script>
</body>
</html>`;
function __ae_parseScalar(raw, kind, name) {
if (raw === null || raw === undefined) {
throw new Error(`missing required parameter '${name}'`);
}
const s = String(raw);
if (kind === "String" || kind === "Id") return s;
if (kind === "Int") {
if (!/^-?\d+$/.test(s.trim())) throw new Error(`parameter '${name}' must be an integer`);
return Number(s.trim());
}
if (kind === "Float") {
const n = Number(s.trim());
if (!s.trim() || !Number.isFinite(n)) throw new Error(`parameter '${name}' must be a number`);
return n;
}
if (kind === "Bool") {
const l = s.trim().toLowerCase();
if (l === "true" || l === "1") return true;
if (l === "false" || l === "0") return false;
throw new Error(`parameter '${name}' must be a boolean`);
}
return s;
}
function __ae_matchHttpRoute(method, pathname) {
const clean = (p) => String(p || "/").replace(/\/+$/, "") || "/";
const actual = clean(pathname);
const actualSegs = actual === "/" ? [] : actual.slice(1).split("/");
const allowedMethods = [];
for (const r of __aetherHttpRoutes) {
const pat = clean(r.path);
const patSegs = pat === "/" ? [] : pat.slice(1).split("/");
if (patSegs.length !== actualSegs.length) continue;
const params = {};
let ok = true;
for (let i = 0; i < patSegs.length; i++) {
if (patSegs[i].startsWith(":")) {
try { params[patSegs[i].slice(1)] = decodeURIComponent(actualSegs[i]); }
catch (_) { params[patSegs[i].slice(1)] = actualSegs[i]; }
} else if (patSegs[i] !== actualSegs[i]) {
ok = false;
break;
}
}
if (!ok) continue;
if (r.method === method) return { route: r, params, allowedMethods };
if (!allowedMethods.includes(r.method)) allowedMethods.push(r.method);
}
return { route: null, params: {}, allowedMethods };
}
function __ae_cronFieldMatches(field, val, isDow) {
for (const part of String(field).split(",")) {
const [base, stepStr] = part.split("/");
const step = stepStr ? Number(stepStr) : 1;
if (!Number.isInteger(step) || step <= 0) continue;
const check = (n) => (isDow && n === 7 ? 0 : n);
if (base === "*") {
if (val % step === 0) return true;
} else if (base.includes("-")) {
const [aStr, bStr] = base.split("-");
const a = Number(aStr);
const b = Number(bStr);
for (let x = a; x <= b; x += step) {
if (check(x) === val) return true;
}
} else {
const n = Number(base);
if (stepStr) {
if (val >= n && (val - n) % step === 0) return true;
} else if (check(n) === val) {
return true;
}
}
}
return false;
}
function __ae_cronMatches(expr, date) {
const parts = String(expr).trim().split(/\s+/);
if (parts.length !== 5) return false;
return (
__ae_cronFieldMatches(parts[0], date.getMinutes(), false) &&
__ae_cronFieldMatches(parts[1], date.getHours(), false) &&
__ae_cronFieldMatches(parts[2], date.getDate(), false) &&
__ae_cronFieldMatches(parts[3], date.getMonth() + 1, false) &&
__ae_cronFieldMatches(parts[4], date.getDay(), true)
);
}
const MAX_BODY_BYTES = 1024 * 1024; // 1 MiB RPC body limit
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MiB binary upload limit
const UPLOADS_DIR = process.env.AETHER_UPLOADS_DIR
? path.resolve(process.env.AETHER_UPLOADS_DIR)
: process.env.AETHER_DB_MEMORY === "1"
? path.join(path.resolve(process.env.TMPDIR || "/tmp"), `aether-uploads-${process.pid}`)
: path.resolve(__dirname, "../data/uploads");
function readBodyBuffer(req, maxBytes = MAX_UPLOAD_BYTES) {
return new Promise((resolve, reject) => {
const chunks = [];
let size = 0;
let aborted = false;
req.on("data", (chunk) => {
if (aborted) return;
const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
size += buf.length;
if (size > maxBytes) {
aborted = true;
const err = new Error("Payload too large");
err.statusCode = 413;
reject(err);
if (typeof req.destroy === "function") req.destroy();
return;
}
chunks.push(buf);
});
req.on("end", () => { if (!aborted) resolve(Buffer.concat(chunks)); });
req.on("error", (e) => { if (!aborted) reject(e); });
});
}
function __aeParseMultipartFile(buf, contentType) {
const m = /boundary=(?:"([^"]+)"|([^\s;]+))/i.exec(String(contentType || ""));
if (!m) return null;
const boundary = Buffer.from("--" + (m[1] || m[2]));
let pos = buf.indexOf(boundary);
while (pos >= 0) {
pos += boundary.length;
if (buf[pos] === 0x2d && buf[pos + 1] === 0x2d) break;
if (buf[pos] === 0x0d && buf[pos + 1] === 0x0a) pos += 2;
const hdrEnd = buf.indexOf(Buffer.from("\r\n\r\n"), pos);
if (hdrEnd < 0) break;
const hdrText = buf.subarray(pos, hdrEnd).toString("utf8");
const nextBoundary = buf.indexOf(boundary, hdrEnd + 4);
const dataEnd = nextBoundary >= 2 ? nextBoundary - 2 : buf.length;
const fnMatch = /filename="([^"]+)"/i.exec(hdrText);
if (fnMatch) {
const ctMatch = /content-type:\s*([^\r\n;]+)/i.exec(hdrText);
return {
filename: fnMatch[1],
contentType: ctMatch ? ctMatch[1].trim() : "application/octet-stream",
data: buf.subarray(hdrEnd + 4, Math.max(hdrEnd + 4, dataEnd)),
};
}
pos = nextBoundary;
}
return null;
}
function __aeSaveUploadedFile(filename, dataBuf, contentType) {
__aeNodeFs.mkdirSync(UPLOADS_DIR, { recursive: true });
const rawName = path.basename(String(filename || "upload.bin"));
const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80) || "upload.bin";
const hash = crypto.createHash("sha256").update(dataBuf).digest("hex").slice(0, 16);
const key = `${hash}-${safeName}`;
const fullPath = path.join(UPLOADS_DIR, key);
__aeNodeFs.writeFileSync(fullPath, dataBuf);
const ext = path.extname(safeName).toLowerCase();
const mime = contentType && contentType !== "application/octet-stream"
? contentType
: (MIME[ext] || "application/octet-stream");
return { ok: true, id: key, filename: safeName, url: `/_aether/files/${key}`, size: dataBuf.length, content_type: mime };
}
function readBody(req) {
return new Promise((resolve, reject) => {
const chunks = [];
let size = 0;
let aborted = false;
req.on("data", (chunk) => {
if (aborted) return;
const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
size += buf.length;
if (size > MAX_BODY_BYTES) {
aborted = true;
const err = new Error("Payload too large");
err.statusCode = 413;
reject(err);
req.destroy();
return;
}
chunks.push(buf);
});
req.on("end", () => { if (!aborted) resolve(Buffer.concat(chunks).toString("utf8")); });
req.on("error", (e) => { if (!aborted) reject(e); });
});
}
function extractBearerUser(req) {
const header = String(req.headers["authorization"] || "");
if (!header.toLowerCase().startsWith("bearer ")) return null;
const token = header.slice(7).trim();
return token ? __aeVerifyToken(token) : null;
}
const __aeCloudSync = (() => {
const rawUrl = String(process.env.AETHER_DB_URL || process.env.TURSO_DATABASE_URL || "").trim();
const token = String(process.env.AETHER_DB_TOKEN || process.env.TURSO_AUTH_TOKEN || "").trim();
if (!rawUrl || process.env.AETHER_DB_MEMORY === "1") {
return { enabled: false, mode: "local", pushed: 0, errors: 0, hydrate: async () => {}, enqueue() {}, flush: async () => {} };
}
const httpBase = rawUrl.replace(/^libsql:\/\//i, "https://").replace(/\/+$/, "");
const endpoint = `${httpBase}/v2/pipeline`;
let hydrating = false;
let readyPromise = null;
let pushed = 0;
let errors = 0;
let queue = Promise.resolve();
async function execPipeline(stmts) {
const requests = stmts.map((s) => ({
type: "execute",
stmt: s.args ? { sql: s.sql, args: s.args.map((a) => ({ type: "text", value: String(a) })) } : { sql: s.sql },
}));
requests.push({ type: "close" });
const hdrs = { "Content-Type": "application/json" };
if (token) hdrs["Authorization"] = `Bearer ${token}`;
const res = await fetch(endpoint, { method: "POST", headers: hdrs, body: JSON.stringify({ requests }) });
if (!res.ok) throw new Error(`LibSQL HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
return res.json();
}
return {
enabled: true,
mode: "libsql-http",
get pushed() { return pushed; },
get errors() { return errors; },
get ready() { return readyPromise; },
hydrate() {
if (readyPromise) return readyPromise;
readyPromise = (async () => {
const models = Object.keys(__aetherSchema || {});
if (models.length === 0) return;
hydrating = true;
try {
const stmts = [];
for (const m of models) {
stmts.push({ sql: `CREATE TABLE IF NOT EXISTS "${m}" (id TEXT PRIMARY KEY, _json TEXT NOT NULL)` });
stmts.push({ sql: `SELECT id, _json FROM "${m}"` });
}
const data = await execPipeline(stmts);
const results = Array.isArray(data && data.results) ? data.results : [];
for (let i = 0; i < models.length; i++) {
const m = models[i];
const sel = results[i * 2 + 1];
const rows = sel && sel.response && sel.response.result && Array.isArray(sel.response.result.rows)
? sel.response.result.rows
: [];
for (const row of rows) {
const rawJson = row[1] && row[1].value !== undefined ? row[1].value : row[1];
if (typeof rawJson === "string") {
try { db.upsert(m, JSON.parse(rawJson)); } catch (_) {}
}
}
}
} catch (e) {
errors += 1;
console.error("[aether] cloud DB hydrate warning:", e && e.message ? e.message : e);
} finally {
hydrating = false;
readyPromise = null;
}
})();
return readyPromise;
},
enqueue(models) {
if (hydrating || !Array.isArray(models) || models.length === 0) return;
const snapshot = models.map((m) => ({ name: m, rows: db.all(m) }));
queue = queue.then(async () => {
try {
const stmts = [];
for (const { name, rows } of snapshot) {
stmts.push({ sql: `CREATE TABLE IF NOT EXISTS "${name}" (id TEXT PRIMARY KEY, _json TEXT NOT NULL)` });
stmts.push({ sql: `DELETE FROM "${name}"` });
for (const row of rows) {
stmts.push({
sql: `INSERT OR REPLACE INTO "${name}" (id, _json) VALUES (?, ?)`,
args: [String(row.id), JSON.stringify(row)],
});
}
}
await execPipeline(stmts);
pushed += 1;
} catch (e) {
errors += 1;
console.error("[aether] cloud DB sync error:", e && e.message ? e.message : e);
}
});
},
async flush() { await queue; },
};
})();
const __aeLiveClients = new Set();
let __aeLiveSeq = 0;
if (db && typeof db.__onChange === "function") {
db.__onChange((models) => {
__aeDbWriteGen += 1;
__aeMetrics.dbWrites += 1;
__aeCache.clear();
__aeCloudSync.enqueue(models);
__aeLiveSeq += 1;
for (const client of __aeLiveClients) {
const hit = client.filter ? models.filter((m) => client.filter.has(m)) : models;
if (hit.length === 0) continue;
try {
client.res.write(`event: change\ndata: ${JSON.stringify({ models: hit, seq: __aeLiveSeq })}\n\n`);
} catch (_) {
__aeLiveClients.delete(client);
}
}
});
}
setInterval(() => {
for (const client of __aeLiveClients) {
try { client.res.write(": ping\n\n"); } catch (_) { __aeLiveClients.delete(client); }
}
}, 25000).unref();
function __ae_reqCtx(req, url) {
const fwd = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
const ip = fwd || (req.socket && req.socket.remoteAddress) || "127.0.0.1";
return { headers: req.headers || {}, method: req.method || "GET", path: url.pathname || "/", ip };
}
const __aeHandleHttp = async (req, res) => {
if (__aeCloudSync.ready) { try { await __aeCloudSync.ready; } catch (_) {} }
const __reqStart = Date.now();
const __reqHrStart = typeof performance !== "undefined" ? performance.now() : __reqStart;
const __reqId = String(req.headers["x-request-id"] || "").trim()
|| ("ae-" + __reqStart.toString(36) + "-" + Math.random().toString(36).slice(2, 8));
res.__aeAcceptGzip = /\bgzip\b/i.test(String(req.headers["accept-encoding"] || ""));
const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
const __origWriteHead = res.writeHead.bind(res);
let __metricRecorded = false;
res.writeHead = (code, hdrs) => {
const dur = Math.max(0, (typeof performance !== "undefined" ? performance.now() : Date.now()) - __reqHrStart);
if (!__metricRecorded) {
__metricRecorded = true;
__aeRecordMetric(req.method || "GET", url.pathname, Number(code) || 200, dur);
}
const merged = Object.assign({}, hdrs || {});
if (!merged["X-Request-Id"]) merged["X-Request-Id"] = __reqId;
if (!merged["Server-Timing"]) merged["Server-Timing"] = `app;dur=${dur.toFixed(2)}`;
return __origWriteHead(code, merged);
};
if (process.env.AETHER_LOG === "json") {
res.on("finish", () => {
const ctx = __ae_reqCtx(req, url);
console.log(JSON.stringify({
ts: new Date().toISOString(),
request_id: __reqId,
method: ctx.method,
path: ctx.path,
status: res.statusCode,
duration_ms: Number(((typeof performance !== "undefined" ? performance.now() : Date.now()) - __reqHrStart).toFixed(2)),
ip: ctx.ip,
}));
});
}
if (req.method === "OPTIONS") {
res.writeHead(204, {
"Access-Control-Allow-Origin": "*",
"Access-Control-Allow-Headers": "Content-Type, Authorization",
"Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
});
res.end();
return;
}
if (__aeDevHook && typeof __aeDevHook.handleRequest === "function") {
const handled = await __aeDevHook.handleRequest(req, res, url);
if (handled) return;
}
if (url.pathname === "/_aether/health") {
const wsStats = __aeWsStats(null);
sendJson(res, 200, {
ok: true,
runtime: "aether-v1.3",
db_driver: db.driver,
cloud_sync: __aeCloudSync.mode,
cloud_sync_pushed: __aeCloudSync.pushed,
cloud_sync_errors: __aeCloudSync.errors,
live_clients: __aeLiveClients.size,
ws_clients: wsStats.total,
services: Object.keys(__aetherServices),
http_routes: __aetherHttpRoutes.length,
jobs: __aetherJobs.length,
workers: __aetherWorkers.length,
openapi: "/_aether/openapi.json",
docs: "/_aether/docs",
metrics: "/_aether/metrics",
queues: "/_aether/queues",
mailbox: "/_aether/mailbox",
ws: "/_aether/ws",
upload: "/_aether/upload",
});
return;
}
if (url.pathname === "/_aether/queues" && req.method === "GET") {
sendJson(res, 200, __ae_queue_stats(), { "Cache-Control": "no-store" });
return;
}
if (url.pathname === "/_aether/mailbox" && req.method === "GET") {
sendJson(res, 200, { count: __aeMailbox.length, messages: __aeMailbox }, { "Cache-Control": "no-store" });
return;
}
if (url.pathname === "/_aether/metrics" && req.method === "GET") {
const wantJson = url.searchParams.get("format") === "json"
|| String(req.headers["accept"] || "").includes("application/json");
if (wantJson) {
sendJson(res, 200, __aeMetricsSnapshot(), { "Cache-Control": "no-store" });
} else {
const text = __aeMetricsPrometheus();
res.writeHead(200, {
"Content-Type": "text/plain; version=0.0.4; charset=utf-8",
"Content-Length": String(Buffer.byteLength(text)),
"Cache-Control": "no-store",
"Access-Control-Allow-Origin": "*",
});
res.end(text);
}
return;
}
if (url.pathname === "/_aether/upload" && req.method === "POST") {
try {
const ct = String(req.headers["content-type"] || "application/octet-stream");
const rawBuf = await readBodyBuffer(req, MAX_UPLOAD_BYTES);
if (rawBuf.length === 0) {
sendJson(res, 400, { error: "Empty upload payload" });
return;
}
if (ct.toLowerCase().includes("multipart/form-data")) {
const part = __aeParseMultipartFile(rawBuf, ct);
if (!part || !part.data || part.data.length === 0) {
sendJson(res, 400, { error: "Multipart upload missing file part" });
return;
}
sendJson(res, 201, __aeSaveUploadedFile(part.filename, part.data, part.contentType));
return;
}
if (ct.toLowerCase().includes("application/json")) {
const parsed = JSON.parse(rawBuf.toString("utf8"));
const b64 = String(parsed.data_base64 || parsed.data || "").replace(/^data:[^;]+;base64,/, "");
if (!b64) {
sendJson(res, 400, { error: "JSON upload requires 'data_base64'" });
return;
}
const dataBuf = Buffer.from(b64, "base64");
if (dataBuf.length > MAX_UPLOAD_BYTES) {
sendJson(res, 413, { error: "Uploaded file exceeds 5 MiB limit" });
return;
}
sendJson(res, 201, __aeSaveUploadedFile(parsed.filename || "upload.bin", dataBuf, parsed.content_type || "application/octet-stream"));
return;
}
const headerName = String(req.headers["x-filename"] || url.searchParams.get("filename") || "upload.bin");
sendJson(res, 201, __aeSaveUploadedFile(headerName, rawBuf, ct.split(";")[0].trim()));
} catch (e) {
if (e && e.statusCode === 413) {
sendJson(res, 413, { error: "Uploaded file exceeds 5 MiB limit" });
return;
}
sendJson(res, 400, { error: String(e && e.message ? e.message : "Upload failed") });
}
return;
}
if (url.pathname.startsWith("/_aether/files/") && req.method === "GET") {
const rawKey = decodeURIComponent(url.pathname.slice("/_aether/files/".length));
if (!rawKey || rawKey.includes("/") || rawKey.includes("\\") || rawKey.includes("..")) {
sendJson(res, 400, { error: "Invalid file key" });
return;
}
const target = path.join(UPLOADS_DIR, rawKey);
if (!__aeNodeFs.existsSync(target) || __aeNodeFs.statSync(target).isDirectory()) {
sendJson(res, 404, { error: "File not found" });
return;
}
const buf = __aeNodeFs.readFileSync(target);
const etag = `W/"f-${rawKey.slice(0, 16)}-${buf.length}"`;
if (req.headers["if-none-match"] === etag) {
res.writeHead(304, { ETag: etag, "Access-Control-Allow-Origin": "*" });
res.end();
return;
}
const ext = path.extname(rawKey).toLowerCase();
res.writeHead(200, {
"Content-Type": MIME[ext] || "application/octet-stream",
"Content-Length": String(buf.length),
"ETag": etag,
"Cache-Control": "public, max-age=31536000, immutable",
"X-Content-Type-Options": "nosniff",
"Access-Control-Allow-Origin": "*",
});
res.end(buf);
return;
}
if (url.pathname === "/_aether/ws/stats" && req.method === "GET") {
sendJson(res, 200, __aeWsStats(url.searchParams.get("channel")));
return;
}
if (url.pathname === "/_aether/ws/publish" && req.method === "POST") {
try {
const raw = await readBody(req);
const parsed = raw ? JSON.parse(raw) : {};
const ch = String(parsed.channel || "default");
const payload = String(parsed.payload ?? "");
const recipients = __aeWsBroadcast(ch, payload);
sendJson(res, 200, { ok: true, channel: ch, recipients });
} catch (e) {
sendJson(res, 400, { error: String(e && e.message ? e.message : "Invalid JSON") });
}
return;
}
if (url.pathname === "/_aether/openapi.json") {
if (req.headers["if-none-match"] === __aeOpenApiEtag) {
res.writeHead(304, { ETag: __aeOpenApiEtag, "Access-Control-Allow-Origin": "*" });
res.end();
return;
}
const body = res.__aeAcceptGzip ? __aeOpenApiGzip : __aeOpenApiBuf;
const hdrs = {
"Content-Type": "application/json; charset=utf-8",
"Content-Length": String(body.length),
"ETag": __aeOpenApiEtag,
"Cache-Control": "public, max-age=60",
"X-Content-Type-Options": "nosniff",
"Access-Control-Allow-Origin": "*",
};
if (res.__aeAcceptGzip) {
hdrs["Content-Encoding"] = "gzip";
hdrs["Vary"] = "Accept-Encoding";
}
res.writeHead(200, hdrs);
res.end(body);
return;
}
if (url.pathname === "/_aether/docs") {
res.writeHead(200, {
"Content-Type": "text/html; charset=utf-8",
"Content-Length": String(Buffer.byteLength(__AETHER_DOCS_HTML)),
"X-Content-Type-Options": "nosniff",
"Referrer-Policy": "strict-origin-when-cross-origin",
});
res.end(__AETHER_DOCS_HTML);
return;
}
if (url.pathname === "/_aether/events") {
if (req.method !== "GET") {
sendJson(res, 405, { error: "Method Not Allowed: /_aether/events requires GET" });
return;
}
const rawModels = url.searchParams.get("models");
const filter = rawModels
? new Set(rawModels.split(",").map((s) => s.trim()).filter(Boolean))
: null;
res.writeHead(200, {
"Content-Type": "text/event-stream; charset=utf-8",
"Cache-Control": "no-cache, no-transform",
"Connection": "keep-alive",
"X-Accel-Buffering": "no",
"Access-Control-Allow-Origin": "*",
});
res.write(": connected\n\n");
const client = { res, filter };
__aeLiveClients.add(client);
req.on("close", () => __aeLiveClients.delete(client));
return;
}
if (url.pathname.startsWith("/_aether/rpc/")) {
if (req.method !== "POST") {
sendJson(res, 405, { error: "Method Not Allowed: RPC endpoints require POST" });
return;
}
const contentType = String(req.headers["content-type"] || "").toLowerCase();
if (!contentType.includes("application/json")) {
sendJson(res, 415, { error: "Content-Type must be application/json" });
return;
}
const parts = url.pathname.slice("/_aether/rpc/".length).split("/");
const [svcName, methodName] = parts;
const svc = Object.prototype.hasOwnProperty.call(__aetherServices, svcName)
? __aetherServices[svcName]
: null;
if (!svc || !Object.prototype.hasOwnProperty.call(svc, methodName) || typeof svc[methodName] !== "function") {
sendJson(res, 404, { error: `Unknown RPC endpoint ${svcName}.${methodName}` });
return;
}
const reqUser = extractBearerUser(req);
const requiredAuth = __aetherAuthMeta[`${svcName}.${methodName}`];
if (requiredAuth === "user" || requiredAuth === "admin") {
if (!reqUser) {
sendJson(res, 401, { error: "No autorizado: token ausente o inválido" });
return;
}
if (requiredAuth === "admin" && reqUser.role !== "admin") {
sendJson(res, 403, { error: "Acceso denegado: se requiere rol admin" });
return;
}
}
try {
const raw = await readBody(req);
let parsed;
try {
parsed = raw ? JSON.parse(raw) : { args: [] };
} catch (_) {
sendJson(res, 400, { error: "Invalid JSON body" });
return;
}
const rpcKey = `${svcName}.${methodName}`;
const policy = Object.prototype.hasOwnProperty.call(__aetherPolicy, rpcKey) ? __aetherPolicy[rpcKey] : null;
const reqCtx = __ae_reqCtx(req, url);
const extraHdrs = {};
if (policy && policy.rateLimit > 0) {
const rl = __ae_checkRateLimit(`${reqCtx.ip}:rpc:${rpcKey}`, policy.rateLimit);
if (rl.headers) Object.assign(extraHdrs, rl.headers);
if (!rl.ok) {
__aeMetrics.rateLimited += 1;
sendJson(res, 429, { error: "Too Many Requests" }, extraHdrs);
return;
}
}
const cacheKey = policy && policy.cacheTtl > 0
? `rpc:${rpcKey}:${reqUser ? reqUser.id + ":" + reqUser.role : "anon"}:${raw}`
: null;
if (cacheKey) {
const hit = __ae_cacheGet(cacheKey);
if (hit) {
__aeMetrics.cacheHits += 1;
__aeMetrics.rpcCalls += 1;
extraHdrs["X-Aether-Cache"] = "HIT";
sendJson(res, hit.status, hit.payload, extraHdrs);
return;
}
}
const rpcMeta = Object.prototype.hasOwnProperty.call(__aetherRpc, rpcKey) ? __aetherRpc[rpcKey] : null;
let args;
try {
if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
throw new Error("body must be a JSON object like { \"args\": [...] }");
}
const rawArgs = parsed.args === undefined ? [] : parsed.args;
if (!Array.isArray(rawArgs)) throw new Error("'args' must be an array");
if (rpcMeta) {
if (rawArgs.length !== rpcMeta.arity) {
throw new Error(`expected ${rpcMeta.arity} argument(s), got ${rawArgs.length}`);
}
args = rpcMeta.decode(rawArgs);
} else {
args = rawArgs;
}
} catch (e) {
const msg = `Invalid RPC arguments for ${rpcKey}: ${e && e.message ? e.message : e}`;
if (rpcMeta && rpcMeta.result) {
sendJson(res, 200, { result: err(msg) });
} else {
sendJson(res, 400, { error: msg });
}
return;
}
const genBefore = __aeDbWriteGen;
__aeMetrics.rpcCalls += 1;
const result = await __aeAuthStore.run({ user: reqUser, req: reqCtx }, () => svc[methodName](...args));
const payload = { result };
if (cacheKey) {
__aeMetrics.cacheMisses += 1;
__ae_cacheSet(cacheKey, 200, payload, policy.cacheTtl, genBefore);
extraHdrs["X-Aether-Cache"] = "MISS";
}
sendJson(res, 200, payload, Object.keys(extraHdrs).length ? extraHdrs : null);
} catch (e) {
if (e && e.statusCode === 413) {
sendJson(res, 413, { error: "Request payload exceeds 1 MiB limit" });
return;
}
if (e && (e.statusCode === 401 || e.statusCode === 403)) {
sendJson(res, e.statusCode, { error: e.message || "Unauthorized" });
return;
}
console.error("[aether] RPC error:", e);
sendJson(res, 500, { error: "Internal RPC error" });
}
return;
}
if (__aetherHttpRoutes.length > 0) {
const matched = __ae_matchHttpRoute(req.method || "GET", url.pathname);
if (matched.route) {
const r = matched.route;
const reqUser = extractBearerUser(req);
if (r.auth === "user" || r.auth === "admin") {
if (!reqUser) {
sendJson(res, 401, { error: "No autorizado: token ausente o inválido" });
return;
}
if (r.auth === "admin" && reqUser.role !== "admin") {
sendJson(res, 403, { error: "Acceso denegado: se requiere rol admin" });
return;
}
}
try {
const reqCtx = __ae_reqCtx(req, url);
const extraHdrs = {};
if (r.rateLimit > 0) {
const rl = __ae_checkRateLimit(`${reqCtx.ip}:http:${r.method}:${r.path}`, r.rateLimit);
if (rl.headers) Object.assign(extraHdrs, rl.headers);
if (!rl.ok) {
__aeMetrics.rateLimited += 1;
sendJson(res, 429, { error: "Too Many Requests" }, extraHdrs);
return;
}
}
const cacheKey = r.cacheTtl > 0 && r.method === "GET"
? `http:${url.pathname}${url.search}:${reqUser ? reqUser.id + ":" + reqUser.role : "anon"}`
: null;
if (cacheKey) {
const hit = __ae_cacheGet(cacheKey);
if (hit) {
__aeMetrics.cacheHits += 1;
__aeMetrics.restCalls += 1;
extraHdrs["X-Aether-Cache"] = "HIT";
sendJson(res, hit.status, hit.payload, extraHdrs);
return;
}
}
let rawBody = "";
let parsedJson = undefined;
if (r.method === "POST" || r.method === "PUT" || r.method === "PATCH") {
rawBody = await readBody(req);
if (!r.rawBodyOnly && rawBody.trim().length > 0) {
try {
parsedJson = JSON.parse(rawBody);
} catch (_) {
sendJson(res, 400, { error: "Invalid JSON body" });
return;
}
}
}
let args;
try {
args = r.extract(matched.params, url, rawBody, parsedJson);
} catch (e) {
sendJson(res, 400, { error: String((e && e.message) || e) });
return;
}
const genBefore = __aeDbWriteGen;
__aeMetrics.restCalls += 1;
const svc = __aetherServices[r.service];
const result = await __aeAuthStore.run({ user: reqUser, req: reqCtx }, () => svc[r.fnName](...args));
let outStatus = 200;
let outPayload;
if (r.returnsResult && result && typeof result === "object" && (result._tag === "Ok" || result._tag === "Err")) {
if (result._tag === "Ok") {
outStatus = 200;
outPayload = result.value === undefined ? null : result.value;
} else {
const emsg = String(result.error || "Request failed");
outStatus = /not found|no encontrad/i.test(emsg)
? 404
: /unauthorized|no autorizado/i.test(emsg)
? 401
: /forbidden|denegado/i.test(emsg)
? 403
: 400;
outPayload = { error: emsg };
}
} else if (r.returnsOption && result && typeof result === "object" && (result._tag === "Some" || result._tag === "None")) {
if (result._tag === "Some") { outStatus = 200; outPayload = result.value; }
else { outStatus = 404; outPayload = { error: "Not found" }; }
} else {
outStatus = 200;
outPayload = result === undefined ? null : result;
}
if (cacheKey && outStatus === 200) {
__aeMetrics.cacheMisses += 1;
__ae_cacheSet(cacheKey, outStatus, outPayload, r.cacheTtl, genBefore);
extraHdrs["X-Aether-Cache"] = "MISS";
}
sendJson(res, outStatus, outPayload, Object.keys(extraHdrs).length ? extraHdrs : null);
} catch (e) {
if (e && e.statusCode === 413) {
sendJson(res, 413, { error: "Request payload exceeds 1 MiB limit" });
return;
}
if (e && (e.statusCode === 401 || e.statusCode === 403)) {
sendJson(res, e.statusCode, { error: e.message || "Unauthorized" });
return;
}
console.error("[aether] HTTP route error:", e);
sendJson(res, 500, { error: "Internal server error" });
}
return;
} else if (matched.allowedMethods.length > 0) {
sendJson(
res,
405,
{ error: `Method Not Allowed: ${req.method} ${url.pathname}` },
{ Allow: matched.allowedMethods.join(", ") }
);
return;
}
}
let relPath = url.pathname === "/" ? "index.html" : url.pathname.replace(/^\/+/, "");
let filePath = path.resolve(WEB_DIR, relPath);
const insideWeb = filePath === WEB_DIR || filePath.startsWith(WEB_DIR + path.sep);
if (!insideWeb || !__aeNodeFs.existsSync(filePath) || __aeNodeFs.statSync(filePath).isDirectory()) {
filePath = path.join(WEB_DIR, "index.html");
}
if (__aeNodeFs.existsSync(filePath)) {
const ext = path.extname(filePath);
if (__aeDevHook) {
if (ext === ".html" && typeof __aeDevHook.transformHtml === "function") {
const html = __aeDevHook.transformHtml(__aeNodeFs.readFileSync(filePath, "utf8"));
res.writeHead(200, { "Content-Type": MIME[ext] || "text/html; charset=utf-8" });
res.end(html);
return;
}
res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
__aeNodeFs.createReadStream(filePath).pipe(res);
return;
}
const asset = __ae_getStaticAsset(filePath);
if (req.headers["if-none-match"] === asset.etag) {
res.writeHead(304, { ETag: asset.etag });
res.end();
return;
}
const useGzip = Boolean(res.__aeAcceptGzip && asset.gzip);
const body = useGzip ? asset.gzip : asset.raw;
const hdrs = {
"Content-Type": asset.mime,
"Content-Length": String(body.length),
"ETag": asset.etag,
"Cache-Control": asset.ext === ".html" ? "no-cache" : "public, max-age=300",
"X-Content-Type-Options": "nosniff",
"Referrer-Policy": "strict-origin-when-cross-origin",
};
if (useGzip) {
hdrs["Content-Encoding"] = "gzip";
hdrs["Vary"] = "Accept-Encoding";
}
res.writeHead(200, hdrs);
res.end(body);
} else {
res.writeHead(404, { "Content-Type": "text/plain" });
res.end("Not found");
}
};
function __aeWsEncodeText(text) {
const payload = Buffer.from(String(text), "utf8");
const len = payload.length;
if (len < 126) return Buffer.concat([Buffer.from([0x81, len]), payload]);
if (len < 65536) {
const hdr = Buffer.alloc(4);
hdr[0] = 0x81; hdr[1] = 126; hdr.writeUInt16BE(len, 2);
return Buffer.concat([hdr, payload]);
}
const hdr = Buffer.alloc(10);
hdr[0] = 0x81; hdr[1] = 127; hdr.writeBigUInt64BE(BigInt(len), 2);
return Buffer.concat([hdr, payload]);
}
function __aeNodeWsUpgrade(req, socket) {
const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
if (url.pathname !== "/_aether/ws") {
socket.destroy();
return;
}
const key = req.headers["sec-websocket-key"];
if (!key) { socket.destroy(); return; }
const accept = crypto
.createHash("sha1")
.update(String(key) + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")
.digest("base64");
socket.write(
"HTTP/1.1 101 Switching Protocols\r\n" +
"Upgrade: websocket\r\n" +
"Connection: Upgrade\r\n" +
`Sec-WebSocket-Accept: ${accept}\r\n\r\n`
);
const channel = url.searchParams.get("channel") || "default";
const client = {
send(text) {
if (!socket.destroyed) socket.write(__aeWsEncodeText(text));
},
};
__aeWsJoin(channel, client);
let buf = Buffer.alloc(0);
socket.on("data", (chunk) => {
buf = Buffer.concat([buf, chunk]);
while (buf.length >= 2) {
const opcode = buf[0] & 0x0f;
const masked = (buf[1] & 0x80) !== 0;
let len = buf[1] & 0x7f;
let offset = 2;
if (len === 126) {
if (buf.length < 4) return;
len = buf.readUInt16BE(2);
offset = 4;
} else if (len === 127) {
if (buf.length < 10) return;
len = Number(buf.readBigUInt64BE(2));
offset = 10;
}
const need = offset + (masked ? 4 : 0) + len;
if (buf.length < need) return;
let data = buf.subarray(offset + (masked ? 4 : 0), need);
if (masked) {
const mask = buf.subarray(offset, offset + 4);
const unmasked = Buffer.alloc(len);
for (let i = 0; i < len; i++) unmasked[i] = data[i] ^ mask[i & 3];
data = unmasked;
}
buf = buf.subarray(need);
if (opcode === 0x8) {
socket.end();
return;
} else if (opcode === 0x9) {
if (!socket.destroyed) socket.write(Buffer.concat([Buffer.from([0x8a, data.length]), data]));
} else if (opcode === 0x1) {
const msg = data.toString("utf8");
let ch = channel;
let payload = msg;
try {
const parsed = JSON.parse(msg);
if (parsed && typeof parsed.payload === "string") {
payload = parsed.payload;
if (parsed.channel) ch = String(parsed.channel);
}
} catch (_) {}
__aeWsBroadcast(ch, payload);
}
}
});
const cleanup = () => __aeWsLeave(channel, client);
socket.on("close", cleanup);
socket.on("error", cleanup);
}
let server;
const __useBunNative = typeof Bun !== "undefined" && typeof Bun.serve === "function" && !__aeDevHook;
if (__useBunNative) {
const __bunSrv = Bun.serve({
port: PORT,
fetch(webReq, bunServer) {
const u = new URL(webReq.url);
if (u.pathname === "/_aether/ws") {
const ch = u.searchParams.get("channel") || "default";
if (bunServer.upgrade(webReq, { data: { channel: ch } })) return;
return new Response("WebSocket upgrade failed", { status: 400 });
}
const headers = {};
webReq.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
return (async () => {
const bodyBuf = (webReq.method !== "GET" && webReq.method !== "HEAD")
? Buffer.from(await webReq.arrayBuffer())
: Buffer.alloc(0);
const req = Object.assign(new __AeEventEmitter(), {
method: webReq.method,
url: u.pathname + u.search,
headers,
socket: { remoteAddress: (bunServer.requestIP && bunServer.requestIP(webReq)?.address) || "127.0.0.1" },
destroy() {},
});
return new Promise((resolve) => {
let status = 200;
const outHeaders = new Headers();
let streamCtrl = null;
let resolved = false;
const chunks = [];
const isStream = () => (outHeaders.get("content-type") || "").includes("text/event-stream");
const res = Object.assign(new __AeEventEmitter(), {
statusCode: 200,
headersSent: false,
setHeader(k, v) { outHeaders.set(k, String(v)); },
writeHead(code, hdrs = {}) {
status = code;
this.statusCode = code;
for (const [k, v] of Object.entries(hdrs)) if (v !== undefined) outHeaders.set(k, String(v));
this.headersSent = true;
if (isStream() && !resolved) {
resolved = true;
const rs = new ReadableStream({
start(ctrl) { streamCtrl = ctrl; },
cancel() { req.emit("close"); },
});
resolve(new Response(rs, { status, headers: outHeaders }));
}
},
write(chunk) {
const b = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
if (streamCtrl) { try { streamCtrl.enqueue(b); } catch (_) {} }
else chunks.push(b);
return true;
},
end(chunk) {
if (chunk !== undefined) this.write(chunk);
this.emit("finish");
if (streamCtrl) { try { streamCtrl.close(); } catch (_) {} return; }
if (!resolved) {
resolved = true;
resolve(new Response(status === 204 || status === 304 ? null : Buffer.concat(chunks), { status, headers: outHeaders }));
}
},
});
Promise.resolve(__aeHandleHttp(req, res)).catch((e) => {
if (!resolved) {
resolved = true;
resolve(new Response(JSON.stringify({ error: String(e && e.message ? e.message : e) }), { status: 500, headers: { "Content-Type": "application/json" } }));
}
});
queueMicrotask(() => {
if (bodyBuf.length) req.emit("data", bodyBuf);
req.emit("end");
});
});
})();
},
websocket: {
open(ws) {
const ch = (ws.data && ws.data.channel) || "default";
const client = { send(text) { ws.send(String(text)); } };
ws.data = { channel: ch, client };
__aeWsJoin(ch, client);
},
message(ws, raw) {
const msg = typeof raw === "string" ? raw : Buffer.from(raw).toString("utf8");
let ch = (ws.data && ws.data.channel) || "default";
let payload = msg;
try {
const parsed = JSON.parse(msg);
if (parsed && typeof parsed.payload === "string") {
payload = parsed.payload;
if (parsed.channel) ch = String(parsed.channel);
}
} catch (_) {}
__aeWsBroadcast(ch, payload);
},
close(ws) {
if (ws.data && ws.data.client) __aeWsLeave(ws.data.channel, ws.data.client);
},
},
});
server = {
address() { return { port: __bunSrv.port }; },
close(cb) { try { __bunSrv.stop(true); } catch (_) {} if (cb) cb(); },
closeAllConnections() {},
listen(_p, cb) { if (cb) cb(); },
};
} else {
server = __aeNodeHttp.createServer(__aeHandleHttp);
server.on("upgrade", __aeNodeWsUpgrade);
}
if (__aeDevHook && typeof __aeDevHook.attachServer === "function") {
__aeDevHook.attachServer(server, db);
}
const __aeJobTimers = [];
if (process.env.AETHER_DISABLE_JOBS !== "1" && __aetherWorkers.length > 0) {
const qt = setInterval(() => { queue.drain().catch(() => {}); }, 250);
qt.unref();
__aeJobTimers.push(qt);
}
if (process.env.AETHER_DISABLE_JOBS !== "1" && __aetherJobs.length > 0) {
for (const job of __aetherJobs) {
let running = false;
const runJob = async () => {
if (running) return;
running = true;
try {
const svc = __aetherServices[job.service];
await __aeAuthStore.run({ user: null }, () => svc[job.fnName]());
} catch (e) {
console.error(`[aether] job '${job.name}' error:`, e);
} finally {
running = false;
}
};
if (job.kind === "every") {
const t = setInterval(runJob, Math.max(1, job.seconds) * 1000);
t.unref();
__aeJobTimers.push(t);
} else if (job.kind === "cron") {
let lastMinuteKey = "";
const tick = () => {
const d = new Date();
const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${d.getHours()}-${d.getMinutes()}`;
if (key === lastMinuteKey) return;
if (__ae_cronMatches(job.expr, d)) {
lastMinuteKey = key;
runJob();
}
};
const t = setInterval(tick, 15000);
t.unref();
__aeJobTimers.push(t);
}
}
}
const __aeShutdown = async () => {
for (const t of __aeJobTimers) { try { clearInterval(t); } catch (_) {} }
try { await __aeCloudSync.flush(); } catch (_) {}
try { if (typeof server.closeAllConnections === "function") server.closeAllConnections(); } catch (_) {}
try { server.close(() => { try { if (db && typeof db.close === "function") db.close(); } catch (_) {} process.exit(0); }); } catch (_) { process.exit(0); }
};
process.on("SIGTERM", __aeShutdown);
process.on("SIGINT", __aeShutdown);
Promise.resolve(__aeCloudSync.hydrate()).finally(() => {
server.listen(PORT, () => {
const addr = server.address();
const boundPort = addr && typeof addr === "object" ? addr.port : PORT;
console.log(`[aether] Full-stack server running at http://localhost:${boundPort} (db=${db.driver}, sync=${__aeCloudSync.mode})`);
});
});
