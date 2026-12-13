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
class __ae$Panic extends Error {}
function __ae_unwrap(v) {
if (v && (v._tag === "Ok" || v._tag === "Some")) return v.value;
throw new __ae$Panic("unwrap failed: the value is " + __ae_show(v, true));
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
function __ae_show(v, nested) {
if (typeof v === "string") return nested ? JSON.stringify(v) : v;
if (v === null || v === undefined) return "none";
if (typeof v === "function") return "<fn>";
if (typeof v !== "object") return String(v);
if (Array.isArray(v)) return "[" + v.map((x) => __ae_show(x, true)).join(", ") + "]";
const proto = Object.getPrototypeOf(v);
if (proto !== Object.prototype && proto !== null) return null;
if (typeof v._tag === "string") {
if (v._tag === "None") return "none";
if (v._tag === "Ok") return "ok(" + __ae_show(v.value, true) + ")";
if (v._tag === "Err") return "err(" + __ae_show(v.error, true) + ")";
if (v._tag === "Some") return "some(" + __ae_show(v.value, true) + ")";
return "value" in v ? v._tag + "(" + __ae_show(v.value, true) + ")" : v._tag;
}
const fields = Object.keys(v).map((k) => {
const shown = __ae_show(v[k], true);
return (/^[A-Za-z_][A-Za-z0-9_]*$/.test(k) ? k : JSON.stringify(k)) + ": " + (shown === null ? String(v[k]) : shown);
});
return "{" + fields.join(", ") + "}";
}
function __ae_text(v) {
const shown = __ae_show(v, false);
return shown === null ? String(v) : shown;
}
function __ae_assert_eq(left, right, equal, label) {
if (__ae_eq(left, right) === equal) return;
const show = (v) => { const s = __ae_show(v, true); return s === null ? String(v) : s; };
throw new __ae$Panic(label + "\n  left:  " + show(left) + "\n  right: " + show(right));
}
function print(...args) {
console.log(...args.map((a) => {
const shown = __ae_show(a, false);
return shown === null ? a : shown;
}));
}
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
let __ae_taskContext;
const time = {
wait(ms) {
return new Promise((resolve, reject) => {
const signal = __ae_taskContext?.getStore();
const timer = setTimeout(() => {
signal?.removeEventListener("abort", cancel);
resolve();
}, Math.max(0, Number(ms) || 0));
function cancel() {
clearTimeout(timer);
reject(new Error("Task cancelled"));
}
if (signal?.aborted) cancel();
else signal?.addEventListener("abort", cancel, {once:true});
});
},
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
const math = {
sin(x) { return Math.sin(Number(x)); },
cos(x) { return Math.cos(Number(x)); },
sqrt(x) { return Math.sqrt(Number(x)); },
atan2(y, x) { return Math.atan2(Number(y), Number(x)); },
pi() { return Math.PI; },
lerp(a, b, t) {
const from = Number(a), to = Number(b), at = Number(t);
return at === 1 ? to : from + (to - from) * at;
},
};
const physics = {
fall(y0, vy, g, t) {
const at = Number(t);
return Number(y0) + Number(vy) * at + 0.5 * Number(g) * at * at;
},
bounce(y0, vy, g, floor, restitution, t) {
const ground = Number(floor), a = Math.abs(Number(g)), at = Math.max(0, Number(t));
const e = Math.min(1, Math.max(0, Number(restitution)));
const down = Number(g) > 0 || (Number(g) === 0 && ground >= Number(y0)) ? 1 : -1;
const h0 = Math.max(0, (ground - Number(y0)) * down), u = -Number(vy) * down;
const place = h => ground - down * Math.max(0, h);
if (a === 0) {
if (!(u < 0) || at * -u <= h0) return place(h0 + u * at);
return place(e * (at * -u - h0));
}
const impact = Math.sqrt(u * u + 2 * a * h0), first = (u + impact) / a;
if (!(at > first)) return place(h0 + u * at - 0.5 * a * at * at);
let rest = at - first, speed = e * impact, flight = 2 * speed / a;
if (!(flight > 0)) return ground;
if (e === 1) rest %= flight;
for (let i = 0; i < 256 && rest > flight; i++) {
rest -= flight;
speed *= e;
flight = 2 * speed / a;
}
if (rest > flight) {
const left = 1 - rest * (1 - e) / flight;
if (!(left > 0)) return ground;
const done = Math.pow(e, Math.floor(Math.log(left) / Math.log(e)));
rest = Math.max(0, rest - flight * (1 - done) / (1 - e));
speed *= done;
flight = 2 * speed / a;
while (rest > flight && flight > 0) {
rest -= flight;
speed *= e;
flight = 2 * speed / a;
}
if (!(flight > 0)) return ground;
}
return place(speed * rest - 0.5 * a * rest * rest);
},
hit(x1, y1, r1, x2, y2, r2) {
const dx = Number(x2) - Number(x1), dy = Number(y2) - Number(y1);
const reach = Math.abs(Number(r1)) + Math.abs(Number(r2));
return dx * dx + dy * dy <= reach * reach;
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
function __ae$requestScope(timeoutMs) {
const group = __ae_taskContext?.getStore();
if (group?.aborted) throw new Error("Task cancelled");
const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
const stop = () => controller?.abort();
group?.addEventListener("abort", stop, {once:true});
return { controller, finish() {
if (timer) clearTimeout(timer);
group?.removeEventListener("abort", stop);
if (group?.aborted) throw new Error("Task cancelled");
} };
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
const {controller, finish} = __ae$requestScope(timeoutMs);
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
finish();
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
if (typeof process !== "undefined" && process.env && process.env[k]) {
return String(process.env[k]);
}
return "";
}
const __aeMailbox = [];
let __aeEmailTestMode = false;
function __ae_email_reset() { __aeMailbox.length = 0; __aeEmailTestMode = true; }
function __ae_bindProviders(__ae_ai_env) {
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
const {controller, finish} = __ae$requestScope(timeoutMs);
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
finish();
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
const {controller, finish} = __ae$requestScope(timeoutMs);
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
finish();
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
const {controller, finish} = __ae$requestScope(timeoutMs);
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
finish();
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
return {ai, email};
}
const {ai, email} = __ae_bindProviders(__ae_ai_env);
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
const __ae_themes = new Map([]);
const __AE_NET_ERR = "No se pudo conectar. Inténtalo de nuevo.";
let __aeAuthToken = (() => {
try {
if (typeof localStorage !== "undefined") return localStorage.getItem("__ae_token") || "";
} catch (_) {}
return "";
})();
let __ae_onRouteChange = null;
function __ae_subscribeChannel(channel, handler) {
if (typeof WebSocket === "undefined" || typeof location === "undefined") {
return () => {};
}
let closed = false;
let ws = null;
let timer = null;
let delay = 800;
const proto = location.protocol === "https:" ? "wss:" : "ws:";
const url = `${proto}//${location.host}/_aether/ws?channel=${encodeURIComponent(String(channel))}`;
function connect() {
if (closed) return;
try {
ws = new WebSocket(url);
ws.onopen = () => { delay = 800; };
ws.onmessage = (ev) => {
if (closed) return;
let payload = String(ev.data ?? "");
try {
const parsed = JSON.parse(payload);
if (parsed && typeof parsed.payload === "string") payload = parsed.payload;
} catch (_) {}
try { Promise.resolve(handler(payload)).catch(() => {}); } catch (_) {}
};
ws.onclose = () => {
ws = null;
if (!closed) {
timer = setTimeout(connect, delay);
delay = Math.min(delay * 2, 5000);
}
};
ws.onerror = () => { try { ws && ws.close(); } catch (_) {} };
} catch (_) {}
}
connect();
return () => {
closed = true;
if (timer) clearTimeout(timer);
if (ws) { try { ws.close(); } catch (_) {} }
};
}
const realtime = {
async publish(channel, payload) {
try {
const headers = { "Content-Type": "application/json" };
if (__aeAuthToken) headers["Authorization"] = `Bearer ${__aeAuthToken}`;
const res = await fetch("/_aether/ws/publish", {
method: "POST",
headers,
body: JSON.stringify({ channel: String(channel), payload: String(payload) }),
});
return res.ok;
} catch (_) {
return false;
}
},
async presence(channel) {
try {
const res = await fetch(`/_aether/ws/stats?channel=${encodeURIComponent(String(channel))}`);
if (!res.ok) return 0;
const data = await res.json();
return Number((data && data.channels && data.channels[String(channel)]) || 0);
} catch (_) {
return 0;
}
},
};
function __ae_subscribeLive(models, handler) {
if (typeof EventSource === "undefined" || !Array.isArray(models) || models.length === 0) {
return () => {};
}
let closed = false;
let es = null;
let reconnectTimer = null;
let debounceTimer = null;
let delay = 1000;
let reconnecting = false;
const url = `/_aether/events?models=${encodeURIComponent(models.join(","))}`;
function trigger() {
if (closed) return;
if (debounceTimer) clearTimeout(debounceTimer);
debounceTimer = setTimeout(() => {
debounceTimer = null;
if (!closed) {
try { Promise.resolve(handler()).catch(() => {}); } catch (_) {}
}
}, 60);
}
function connect() {
if (closed) return;
try {
const stream = new EventSource(url);
es = stream;
stream.onopen = () => {
if (closed || es !== stream) return;
delay = 1000;
if (reconnecting) trigger();
reconnecting = false;
};
stream.addEventListener("change", trigger);
stream.onerror = () => {
if (es !== stream) return;
es = null;
try { stream.close(); } catch (_) {}
retry();
};
} catch (_) { retry(); }
}
function retry() {
if (closed) return;
reconnecting = true;
reconnectTimer = setTimeout(connect, delay);
delay = Math.min(delay * 2, 5000);
}
connect();
return () => {
closed = true;
if (debounceTimer) clearTimeout(debounceTimer);
if (reconnectTimer) clearTimeout(reconnectTimer);
if (es) { try { es.close(); } catch (_) {} es = null; }
};
}
async function __ae_rpc(service, method, args, expectResult = false) {
const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
const timer = controller ? setTimeout(() => controller.abort(), 10000) : null;
try {
const headers = { "Content-Type": "application/json" };
if (__aeAuthToken) headers["Authorization"] = `Bearer ${__aeAuthToken}`;
const res = await fetch(`/_aether/rpc/${service}/${method}`, {
method: "POST",
headers,
body: JSON.stringify({ args }),
signal: controller ? controller.signal : undefined,
});
if (!res.ok) {
try {
const errBody = await res.json();
if (errBody && typeof errBody.error === "string") return err(errBody.error);
} catch (_) {}
return err(__AE_NET_ERR);
}
const data = await res.json();
if (!data || typeof data !== "object" || !Object.prototype.hasOwnProperty.call(data, "result")) {
return err(__AE_NET_ERR);
}
const r = data.result;
if (expectResult) {
if (!r || typeof r !== "object" || (r._tag !== "Ok" && r._tag !== "Err")) {
return err(__AE_NET_ERR);
}
if (r._tag === "Err" && typeof r.error !== "string") {
return err(__AE_NET_ERR);
}
}
return r;
} catch (_) {
return err(__AE_NET_ERR);
} finally {
if (timer) clearTimeout(timer);
}
}
let __aePendingFocus = null;
function __ae_flushFocus() {
if (!__aePendingFocus || typeof document === "undefined") return;
const id = __aePendingFocus;
__aePendingFocus = null;
const target = document.querySelector(`[data-ae-id="${CSS.escape(String(id))}"]`);
if (target && typeof target.focus === "function" && !target.disabled) {
target.focus();
}
}
const ui = {
toast(msg) {
if (typeof document === "undefined") {
console.log("[ui.toast]", msg);
return;
}
let host = document.getElementById("__ae_toast_host");
if (!host) {
host = document.createElement("div");
host.id = "__ae_toast_host";
host.className = "ae-toast-host";
host.setAttribute("role", "status");
host.setAttribute("aria-live", "polite");
document.body.appendChild(host);
}
const item = document.createElement("div");
item.className = "ae-toast";
item.innerHTML = `<span class="ae-toast-dot"></span><span class="ae-toast-text"></span>`;
item.querySelector(".ae-toast-text").textContent = String(msg);
host.appendChild(item);
setTimeout(() => {
item.classList.add("ae-toast-out");
setTimeout(() => item.remove(), 260);
}, 2600);
},
celebrate() {
if (typeof document === "undefined" || typeof window === "undefined") return;
if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
const canvas = document.createElement("canvas");
canvas.className = "ae-confetti-canvas";
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
document.body.appendChild(canvas);
const ctx = canvas.getContext("2d");
if (!ctx) { canvas.remove(); return; }
const colors = ["#14634C", "#10B981", "#F59E0B", "#6366F1", "#EC4899", "#34D399"];
const pieces = Array.from({ length: 72 }, (_, i) => {
const angle = (Math.PI * 2 * i) / 72 + (Math.random() - 0.5) * 0.4;
const speed = 4 + Math.random() * 7;
return {
x: canvas.width * (0.35 + Math.random() * 0.3),
y: canvas.height * 0.35,
vx: Math.cos(angle) * speed,
vy: Math.sin(angle) * speed - 4.5,
size: 5 + Math.random() * 6,
rot: Math.random() * Math.PI * 2,
vrot: (Math.random() - 0.5) * 0.25,
color: colors[i % colors.length],
life: 1,
};
});
let frame = 0;
function tick() {
frame++;
ctx.clearRect(0, 0, canvas.width, canvas.height);
let alive = false;
for (const p of pieces) {
p.x += p.vx;
p.y += p.vy;
p.vy += 0.22;
p.vx *= 0.985;
p.rot += p.vrot;
p.life -= 0.014;
if (p.life > 0 && p.y < canvas.height + 20) {
alive = true;
ctx.save();
ctx.globalAlpha = Math.max(0, p.life);
ctx.translate(p.x, p.y);
ctx.rotate(p.rot);
ctx.fillStyle = p.color;
ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
ctx.restore();
}
}
if (alive && frame < 110) requestAnimationFrame(tick);
else canvas.remove();
}
requestAnimationFrame(tick);
},
pulse(controlId) {
if (typeof document === "undefined" || !controlId) return;
setTimeout(() => {
const el = document.querySelector(`[data-ae-id="${CSS.escape(String(controlId))}"]`);
if (!el) return;
el.classList.remove("ae-pop-anim");
void el.offsetWidth;
el.classList.add("ae-pop-anim");
setTimeout(() => el.classList.remove("ae-pop-anim"), 380);
}, 0);
},
burst(controlId, label = "+1") {
if (typeof document === "undefined" || !controlId) return;
if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
const el = document.querySelector(`[data-ae-id="${CSS.escape(String(controlId))}"]`);
if (!el) return;
const rect = el.getBoundingClientRect();
const chip = document.createElement("span");
chip.className = "ae-float-chip";
chip.textContent = String(label);
chip.style.left = `${rect.left + rect.width / 2}px`;
chip.style.top = `${rect.top}px`;
document.body.appendChild(chip);
setTimeout(() => chip.remove(), 700);
},
alert(msg) { if (typeof window !== "undefined") window.alert(msg); },
copy(text) {
const val = String(text ?? "");
try {
if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
navigator.clipboard.writeText(val).catch(() => {});
return;
}
} catch (_) {}
if (typeof document !== "undefined") {
try {
const ta = document.createElement("textarea");
ta.value = val;
ta.style.position = "fixed";
ta.style.opacity = "0";
document.body.appendChild(ta);
ta.select();
document.execCommand("copy");
ta.remove();
} catch (_) {}
}
},
focus(controlId) {
if (!controlId) return;
__aePendingFocus = String(controlId);
setTimeout(() => __ae_flushFocus(), 0);
},
set_token(token) {
__aeAuthToken = String(token || "");
try { if (typeof localStorage !== "undefined") localStorage.setItem("__ae_token", __aeAuthToken); } catch (_) {}
},
clear_token() {
__aeAuthToken = "";
try { if (typeof localStorage !== "undefined") localStorage.removeItem("__ae_token"); } catch (_) {}
},
get_token() {
return __aeAuthToken;
},
navigate(path) {
if (typeof window !== "undefined") {
const target = String(path || "/");
if (window.location.pathname !== target) {
window.history.pushState({}, "", target);
}
if (typeof __ae_onRouteChange === "function") __ae_onRouteChange();
if (typeof window.scrollTo === "function") window.scrollTo(0, 0);
}
},
back() {
if (typeof window !== "undefined") {
if (window.history.length > 1) {
window.history.back();
} else {
ui.navigate("/");
}
}
},
};
const __aeMemStorage = new Map();
const storage = {
get(key) {
const k = String(key);
try {
if (typeof localStorage !== "undefined") {
const v = localStorage.getItem(`__ae_s:${k}`);
if (v !== null) return v;
}
} catch (_) {}
return __aeMemStorage.get(k) || "";
},
set(key, val) {
const k = String(key);
const v = String(val ?? "");
__aeMemStorage.set(k, v);
try {
if (typeof localStorage !== "undefined") localStorage.setItem(`__ae_s:${k}`, v);
} catch (_) {}
},
remove(key) {
const k = String(key);
__aeMemStorage.delete(k);
try {
if (typeof localStorage !== "undefined") localStorage.removeItem(`__ae_s:${k}`);
} catch (_) {}
},
};
const device = {
haptics: {
impact(style = "medium") {
try {
if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
navigator.vibrate(style === "heavy" ? 35 : style === "light" ? 10 : 20);
}
} catch (_) {}
},
},
camera: {
async capture() {
return err("device.camera.capture requires a mobile runtime");
},
},
gps: {
async current() {
if (typeof navigator === "undefined" || !navigator.geolocation) {
return err("Geolocation unavailable in this browser");
}
return new Promise((resolve) => {
navigator.geolocation.getCurrentPosition(
(pos) => resolve(ok(`${pos.coords.latitude},${pos.coords.longitude}`)),
(e) => resolve(err(String((e && e.message) || "Location denied"))),
{ timeout: 8000 }
);
});
},
},
biometrics: {
async authenticate(_reason = "") {
return err("device.biometrics.authenticate requires a mobile runtime");
},
},
push: {
async request_permission() {
if (typeof Notification === "undefined" || typeof Notification.requestPermission !== "function") {
return err("Notifications unavailable in this browser");
}
try {
const res = await Notification.requestPermission();
return res === "granted" ? ok("granted") : err("Notification permission denied");
} catch (e) {
return err(String((e && e.message) || e));
}
},
},
};
let __aeModalClose = null;
if (typeof document !== "undefined") {
document.addEventListener("pointermove", (e) => {
const card = e.target && e.target.closest ? e.target.closest(".ae-card-product, .ae-card-elevated") : null;
if (!card) return;
const rect = card.getBoundingClientRect();
card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
card.style.setProperty("--my", `${e.clientY - rect.top}px`);
}, { passive: true });
document.addEventListener("keydown", (e) => {
if (e.key === "Escape" && typeof __aeModalClose === "function") {
e.preventDefault();
__aeModalClose();
}
});
}
const __ae_builtinBars = new Map([["ocean","#081526"],["dark","#0b0d14"],["docs","#090b10"],["store","#0f172a"],["focus","#6366f1"]]);
let __ae_activeMotion = {};
function __ae_useTheme(value) {
const name = __ae_themes.has(value) || __ae_builtinBars.has(value) ? value : "dark";
const custom = __ae_themes.get(name);
__ae_activeMotion = custom?.motion || {};
if (typeof document !== "undefined") {
const root = document.documentElement;
if (root.dataset.aeTheme !== name) {
root.dataset.aeTheme = root.dataset.theme = name;
const dark = custom?.dark ?? (name !== "focus" && name !== "store");
root.dataset.aeScheme = dark ? "dark" : "light";
const meta = document.querySelector('meta[name="theme-color"]');
if (meta) meta.content = custom?.background ?? __ae_builtinBars.get(name);
}
}
return name;
}
function __ae_h(tag, props, children, key = null, cssClass) {
if (cssClass) {
props.className = props.className ? props.className + " " + cssClass : cssClass;
}
return { tag, props: props || {}, children: (children || []).flat(), key };
}
function __ae_tabKey(event) {
const current = event.currentTarget;
const tabs = Array.from(current.parentElement.children);
const index = tabs.indexOf(current);
let next;
switch (event.key) {
case "Home": next = 0; break;
case "End": next = tabs.length - 1; break;
case "ArrowRight": next = (index + 1) % tabs.length; break;
case "ArrowLeft": next = (index + tabs.length - 1) % tabs.length; break;
default: return;
}
event.preventDefault();
tabs[next].click();
}
const __aeSvgTags = new Set(["svg", "g", "defs", "linearGradient", "stop", "path", "rect", "polyline", "polygon", "circle", "line", "text", "title"]);
function __ae_renderChart(kind, title, labels, values, tone, height, key = null, cssClass) {
const ls = Array.isArray(labels) ? labels.map(String) : [];
const vs = Array.isArray(values) ? values.map((v) => Number(v) || 0) : [];
const n = Math.max(ls.length, vs.length);
const h = Math.max(110, Number(height) || 180);
const w = 480;
const padL = 28, padR = 16, padT = 18, padB = 30;
const cw = w - padL - padR;
const ch = h - padT - padB;
const maxVal = Math.max(1, ...vs.map((v) => Math.abs(v)));
const colors = { accent: "#6366f1", success: "#10b981", warning: "#f59e0b", danger: "#ef4444", neutral: "#64748b" };
const stroke = colors[String(tone || "accent")] || colors.accent;
const svgKids = [
__ae_h("line", { x1: padL, y1: padT + ch, x2: w - padR, y2: padT + ch, stroke: "rgba(148,163,184,0.28)", "stroke-width": "1" }, []),
__ae_h("line", { x1: padL, y1: padT + ch / 2, x2: w - padR, y2: padT + ch / 2, stroke: "rgba(148,163,184,0.14)", "stroke-dasharray": "3 3", "stroke-width": "1" }, []),
];
const k = String(kind || "bar").toLowerCase();
if (n > 0) {
if (k === "line" || k === "area") {
const pts = [];
for (let i = 0; i < n; i++) {
const val = vs[i] || 0;
const x = padL + (n === 1 ? cw / 2 : (i / (n - 1)) * cw);
const y = padT + ch - (Math.max(0, val) / maxVal) * ch;
pts.push([x, y, val, ls[i] || String(i + 1)]);
}
const ptStr = pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
if (k === "area") {
const poly = `${padL},${padT + ch} ${ptStr} ${pts[pts.length - 1][0].toFixed(1)},${padT + ch}`;
svgKids.push(__ae_h("polygon", { points: poly, fill: stroke, "fill-opacity": "0.18" }, []));
}
svgKids.push(__ae_h("polyline", { points: ptStr, fill: "none", stroke, "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" }, []));
for (const [x, y, val, lbl] of pts) {
svgKids.push(__ae_h("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: "4", fill: stroke }, [__ae_h("title", {}, [`${lbl}: ${val}`])]));
svgKids.push(__ae_h("text", { x: x.toFixed(1), y: (h - 8).toFixed(1), "text-anchor": "middle", fill: "currentColor", opacity: "0.68", "font-size": "10.5" }, [lbl.slice(0, 10)]));
}
} else {
const slot = cw / n;
const bw = Math.max(10, Math.min(44, slot * 0.62));
for (let i = 0; i < n; i++) {
const val = vs[i] || 0;
const lbl = ls[i] || String(i + 1);
const bh = Math.max(2, (Math.max(0, val) / maxVal) * ch);
const x = padL + i * slot + (slot - bw) / 2;
const y = padT + ch - bh;
svgKids.push(__ae_h("rect", { x: x.toFixed(1), y: y.toFixed(1), width: bw.toFixed(1), height: bh.toFixed(1), rx: "5", fill: stroke, opacity: "0.9" }, [__ae_h("title", {}, [`${lbl}: ${val}`])]));
svgKids.push(__ae_h("text", { x: (x + bw / 2).toFixed(1), y: Math.max(11, y - 5).toFixed(1), "text-anchor": "middle", fill: "currentColor", opacity: "0.78", "font-size": "10" }, [String(val)]));
svgKids.push(__ae_h("text", { x: (x + bw / 2).toFixed(1), y: (h - 8).toFixed(1), "text-anchor": "middle", fill: "currentColor", opacity: "0.68", "font-size": "10.5" }, [lbl.slice(0, 10)]));
}
}
}
const kids = [];
if (title) kids.push(__ae_h("div", { className: "ae-chart-title" }, [String(title)]));
kids.push(__ae_h("svg", { className: "ae-chart-svg", viewBox: `0 0 ${w} ${h}`, preserveAspectRatio: "xMidYMid meet" }, svgKids));
return __ae_h("div", { className: "ae-chart" }, kids, key, cssClass);
}
function __ae_applyProps(el, prevProps, nextProps) {
el.__aeHandlers = el.__aeHandlers || {};
const keys = new Set([...Object.keys(prevProps || {}), ...Object.keys(nextProps || {})]);
for (const k of keys) {
const v = nextProps[k];
if (k === "__film" && el.localName === "orkalio-canvas") {
el.scene = v;
continue;
}
if (k === "className") {
const nextCls = v || "";
if (typeof SVGElement !== "undefined" && el instanceof SVGElement) {
if (el.getAttribute("class") !== nextCls) el.setAttribute("class", nextCls);
} else if (el.className !== nextCls) {
el.className = nextCls;
}
} else if (k === "style") {
if (v == null) el.removeAttribute("style");
else if (el.getAttribute("style") !== v) el.setAttribute("style", v);
} else if (k === "value") {
if (!el.__aeComposing) {
const nextVal = String(v ?? "");
if (el.value !== nextVal) el.value = nextVal;
}
} else if (k === "maxLength") {
if (v == null) el.removeAttribute("maxlength");
else el.setAttribute("maxlength", String(v));
} else if (k === "checked") {
el.checked = Boolean(v);
} else if (k === "selected") {
el.selected = Boolean(v);
} else if (k === "disabled") {
el.disabled = Boolean(v);
} else if (k.startsWith("on")) {
const ev = k.slice(2).toLowerCase();
if (el.__aeHandlers[ev]) {
el.removeEventListener(ev, el.__aeHandlers[ev]);
delete el.__aeHandlers[ev];
}
if (typeof v === "function") {
el.__aeHandlers[ev] = v;
el.addEventListener(ev, v);
}
} else if (v === null || v === undefined || v === false) {
if (el.hasAttribute(k)) el.removeAttribute(k);
} else if (prevProps[k] !== v) {
el.setAttribute(k, String(v));
}
}
}
function __ae_createDom(vnode) {
if (typeof vnode === "string" || typeof vnode === "number") {
return document.createTextNode(String(vnode));
}
const el = __aeSvgTags.has(vnode.tag)
? document.createElementNS("http://www.w3.org/2000/svg", vnode.tag)
: document.createElement(vnode.tag);
for (const child of vnode.children) {
el.appendChild(__ae_createDom(child));
}
__ae_applyProps(el, {}, vnode.props);
vnode._el = el;
return el;
}
function __ae_isKeyed(vnode) {
return vnode && typeof vnode === "object" && vnode.key !== null && vnode.key !== undefined;
}
function __ae_patchChildren(parent, oldChildren, newChildren) {
const hasKeyed = newChildren.some(__ae_isKeyed) || oldChildren.some(__ae_isKeyed);
if (!hasKeyed) {
const maxLen = Math.max(oldChildren.length, newChildren.length);
for (let i = 0; i < maxLen; i++) {
__ae_patchNode(parent, oldChildren[i], newChildren[i], i);
}
while (parent.childNodes.length > newChildren.length) {
parent.removeChild(parent.lastChild);
}
return;
}
const oldByKey = new Map();
for (let i = 0; i < oldChildren.length; i++) {
const oc = oldChildren[i];
if (__ae_isKeyed(oc)) {
oldByKey.set(String(oc.key), oc);
}
}
const usedKeys = new Set();
for (let i = 0; i < newChildren.length; i++) {
const nc = newChildren[i];
let dom = null;
if (__ae_isKeyed(nc)) {
const k = String(nc.key);
const match = oldByKey.get(k);
if (match && match.tag === nc.tag && match._el) {
usedKeys.add(k);
dom = match._el;
nc._el = dom;
__ae_applyProps(dom, match.props, nc.props);
__ae_patchChildren(dom, match.children, nc.children);
} else {
dom = __ae_createDom(nc);
}
} else {
const previous = oldChildren[i];
if (previous && !__ae_isKeyed(previous) && previous._el?.parentNode === parent && previous.tag === nc.tag) {
dom = previous._el;
nc._el = dom;
__ae_applyProps(dom, previous.props, nc.props);
__ae_patchChildren(dom, previous.children, nc.children);
} else {
dom = __ae_createDom(nc);
}
}
const refNode = parent.childNodes[i] || null;
if (refNode !== dom) {
if (dom.parentNode === parent && dom.contains(document.activeElement)) {
const after = dom.nextSibling;
while (parent.childNodes[i] !== dom) parent.insertBefore(parent.childNodes[i], after);
} else {
parent.insertBefore(dom, refNode);
}
}
}
for (const [k, oc] of oldByKey.entries()) {
if (!usedKeys.has(k) && oc._el && oc._el.parentNode === parent) {
parent.removeChild(oc._el);
}
}
while (parent.childNodes.length > newChildren.length) {
parent.removeChild(parent.lastChild);
}
}
function __ae_patchNode(parent, oldVNode, newVNode, index) {
const existing = parent.childNodes[index];
if (oldVNode == null) {
if (newVNode != null) parent.appendChild(__ae_createDom(newVNode));
return newVNode;
}
if (newVNode == null) {
if (existing) parent.removeChild(existing);
return null;
}
const oldText = typeof oldVNode === "string" || typeof oldVNode === "number";
const newText = typeof newVNode === "string" || typeof newVNode === "number";
if (oldText || newText || oldVNode.tag !== newVNode.tag) {
const dom = __ae_createDom(newVNode);
if (existing) parent.replaceChild(dom, existing);
else parent.appendChild(dom);
return newVNode;
}
const el = oldVNode._el || existing;
newVNode._el = el;
__ae_applyProps(el, oldVNode.props, newVNode.props);
__ae_patchChildren(el, oldVNode.children, newVNode.children);
return newVNode;
}
function __ae_hlCode(code, lang) {
const src = String(code ?? "");
const l = String(lang || "ae").toLowerCase();
if (!["ae", "aether", "toco", "oki", "orkalio"].includes(l)) return [src];
const re = new RegExp(
"(\\/\\/[^\\n]*)|(r#\"(?:[^\"]|\"(?!#))*\"#|r\"[^\"]*\"|\"(?:\\\\.|[^\"\\\\])*\")|(@[a-z_]+)|\\b(model|api|crud|page|service|view|enum|route|test|import|as|from|extern|fn|let|mut|state|derived|render|on_mount|on_live|uses|requires|ensures|where|if|else|match|for|in|while|break|continue|return|assert|bind|true|false|ok|err|some|None|Ok|Err|Some)\\b|\\b(String|Int|Float|Bool|Void|List|Map|Option|Result|Action|Page|Column|Row|Grid|Split|Card|Motion|Scene|Shape|Solid|Landscape|Canvas|Circle|Rect|Line|Particles|Shader|Divider|Slot|Heading|Subheading|Text|Badge|Stat|ProgressBar|Banner|EmptyState|Image|Price|SpecRow|Link|Spinner|Avatar|Table|CodeBlock|Splash|Modal|Input|Textarea|Select|Button|Checkbox|Tabs)\\b|\\b(\\d+(?:\\.\\d+)?)\\b",
"g"
);
const out = [];
let last = 0;
let m;
while ((m = re.exec(src)) !== null) {
if (m.index > last) out.push(src.slice(last, m.index));
const cls = m[1] ? "ae-tok-cm" : m[2] ? "ae-tok-str" : m[3] ? "ae-tok-dec" : m[4] ? "ae-tok-kw" : m[5] ? "ae-tok-ty" : "ae-tok-num";
out.push(__ae_h("span", { className: cls }, [m[0]]));
last = re.lastIndex;
}
if (last < src.length) out.push(src.slice(last));
return out;
}
function __ae_patch(root, oldVNode, newVNode) {
return __ae_patchNode(root, oldVNode, newVNode, 0);
}
function __ae_filmInt(n, fallback, lo, hi) {
return Math.min(hi, Math.max(lo, Number.isFinite(n) ? Math.round(n) : fallback));
}
function __ae_filmOptions(o) {
const duration = __ae_filmInt(o.duration, 10000, 16, 120000);
return {
width: __ae_filmInt(o.width, 960, 1, 4096),
height: __ae_filmInt(o.height, 540, 1, 4096),
duration,
fps: __ae_filmInt(o.fps, 30, 1, 60),
paused: !!o.paused,
time: o.time == null ? null : __ae_filmInt(o.time, 0, 0, duration),
background: __ae_inkColor(o.background, "#07132A"),
};
}
function __ae_inkColor(value, fallback) {
return /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
}
function __ae_filmTime(o, index) {
const ms = o.time == null ? (index * 1000) / o.fps : o.time;
return [Math.floor(ms), ms / 1000, ms / o.duration];
}
function __ae_filmLoop(draw, ctx, w, h, seconds, duration, layer, opaque) {
if (!(duration > 0) || layer.speed === 0) {
draw(ctx, w, h, seconds, layer);
return;
}
const period = duration / 1000;
const t = seconds % period;
const blend = Math.min(1.25, period / 4);
const f = Math.max(0, 1 - (period - t) / blend);
const mix = f * f * (3 - 2 * f);
draw(ctx, w, h, t, layer, opaque ? 1 : 1 - mix);
if (mix > 0) draw(ctx, w, h, t - period, layer, mix);
}
function __ae_filmPaint(ctx, o, seconds, layers) {
const w = o.width,
h = o.height;
ctx.setTransform(ctx.canvas.width / w, 0, 0, ctx.canvas.height / h, 0, 0);
ctx.fillStyle = o.background;
ctx.fillRect(0, 0, w, h);
for (const p of layers) {
if (p.op === "Shader") {
if (p.field) __ae_filmField(ctx, w, h, p);
else __ae_filmLoop(__ae_filmShader, ctx, w, h, seconds, o.duration, p, true);
continue;
}
if (p.op === "Particles") {
__ae_filmLoop(__ae_filmParticles, ctx, w, h, seconds, o.duration, p, false);
continue;
}
const x = p.x ?? 0,
y = p.y ?? 0;
let top = 0,
bottom = h,
path;
if (p.op === "Shape") {
try {
path = new Path2D(p.path);
} catch {
continue;
}
} else {
path = new Path2D();
if (p.op === "Circle") {
const radius = Math.max(0, p.radius);
if (!Number.isFinite(radius + x + y) || !radius) continue;
path.arc(x, y, radius, 0, Math.PI * 2);
top = y - radius;
bottom = y + radius;
} else if (p.op === "Rect") {
if (!Number.isFinite(x + y + p.width + p.height) || p.width <= 0 || p.height <= 0) continue;
path.rect(x, y, p.width, p.height);
top = y;
bottom = y + p.height;
} else if (p.op === "Line") {
if (!Number.isFinite(p.x1 + p.x2 + p.y1 + p.y2)) continue;
path.moveTo(p.x1, p.y1);
path.lineTo(p.x2, p.y2);
} else continue;
}
ctx.globalAlpha = __ae_filmInt(p.opacity, 100, 0, 100) / 100;
if (p.op !== "Line" && p.fill !== "none") {
const start = __ae_inkColor(p.fill, "#FFFFFF");
const end = __ae_inkColor(p.end, null);
if (end) {
const grad = ctx.createLinearGradient(0, top, 0, bottom);
grad.addColorStop(0, start);
grad.addColorStop(1, end);
ctx.fillStyle = grad;
} else ctx.fillStyle = start;
ctx.fill(path);
}
const stroke = __ae_inkColor(p.stroke, p.op === "Line" && p.stroke !== "none" ? "#FFFFFF" : null);
const weight = __ae_filmInt(p.weight, 1, 0, 1000);
if (stroke && weight > 0) {
ctx.lineWidth = weight;
ctx.lineCap = "round";
ctx.lineJoin = "round";
ctx.strokeStyle = stroke;
ctx.stroke(path);
}
ctx.globalAlpha = 1;
}
}
const __ae_fields = new WeakMap();
function __ae_fieldGLSL(ops) {
const stack = [];
let p = 0;
if (ops.length > 64) throw Error("Invalid field expression");
for (const op of ops) {
if (op === "u" || op === "v") stack.push(op);
else if (op === "i") stack.push("3.14159265359");
else if (op === "p") {
stack.push("params[" + Math.floor(p / 4) + "]." + "xyzw"[p % 4]);
p++;
} else if (op === "l") {
if (stack.length < 3) throw Error("Invalid field expression");
const fraction = stack.pop(),
end = stack.pop(),
start = stack.pop();
stack.push("mix(" + start + "," + end + "," + fraction + ")");
} else if ("~scra".includes(op)) {
if (stack.length < 1) throw Error("Invalid field expression");
const a = stack.pop();
stack.push(
op === "~"
? "(-" + a + ")"
: op === "a"
? "abs(" + a + ")"
: op === "r"
? "sqrt(max(0., " + a + "))"
: (op === "s" ? "sin" : "cos") + "(" + a + ")",
);
} else {
if (stack.length < 2) throw Error("Invalid field expression");
const b = stack.pop(),
a = stack.pop();
if ("+-*".includes(op)) stack.push("(" + a + op + b + ")");
else if (op === "t") stack.push("angleOf(" + a + "," + b + ")");
else if (op === "/") stack.push("divide(" + a + "," + b + ")");
else if (op === "m" || op === "M") stack.push((op === "m" ? "min" : "max") + "(" + a + "," + b + ")");
else throw Error("Unknown field operation");
}
}
if (stack.length !== 1 || p > 24) throw Error("Invalid field expression");
return stack[0];
}
function __ae_fieldProgram(gl, ops) {
const expr = __ae_fieldGLSL(ops);
const program = gl.createProgram();
const compile = (kind, source) => {
const shader = gl.createShader(kind);
gl.shaderSource(shader, source);
gl.compileShader(shader);
const compiled = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
if (compiled) gl.attachShader(program, shader);
gl.deleteShader(shader);
return compiled;
};
const vertex = compile(
gl.VERTEX_SHADER,
`#version 300 es
  void main(){
    vec2 p = gl_VertexID==0 ? vec2(-1.,-1.) : gl_VertexID==1 ? vec2(3.,-1.) : vec2(-1.,3.);
    gl_Position=vec4(p,0.,1.);
  }`,
);
const fragment = compile(
gl.FRAGMENT_SHADER,
`#version 300 es
  precision highp float;
  uniform vec2 dims;
  uniform vec3 lowColor, highColor;
  uniform vec4 params[6];
  out vec4 result;
  float angleOf(float y,float x){return x==0. ? sign(y)*1.57079632679 : atan(y,x);}
  float divide(float a,float b){return abs(b)<0.000001 ? 0. : a/b;}
  void main(){
    float u=gl_FragCoord.x/dims.x;
    float v=1.-gl_FragCoord.y/dims.y;
    float value=${expr};
    result=vec4(mix(lowColor,highColor,clamp(value,0.,1.)),1.);
  }`,
);
gl.linkProgram(program);
if (!vertex || !fragment || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
gl.deleteProgram(program);
return null;
}
const uniform = (name) => gl.getUniformLocation(program, name);
return {
program,
dims: uniform("dims"),
low: uniform("lowColor"),
high: uniform("highColor"),
params: uniform("params[0]"),
};
}
function __ae_fieldCpu(state, w, h, field, low, high) {
const scale = Math.min(1, 480 / w, 360 / h);
const width = Math.max(1, Math.round(w * scale)),
height = Math.max(1, Math.round(h * scale));
if (!state.bitmap || state.bitmap.width !== width || state.bitmap.height !== height) {
state.bitmap = __ae_filmSurface(width, height);
state.cpu = state.bitmap.getContext("2d");
state.image = state.cpu.createImageData(width, height);
state.rows = Array.from({ length: 64 }, () => new Float32Array(width));
state.u = Float32Array.from({ length: width }, (_, x) => (x + 0.5) / width);
}
const { data } = state.image,
{ rows } = state,
{ ops, values } = field;
let pixel = 0;
for (let y = 0; y < height; y++) {
let n = 0,
p = 0;
for (const op of ops) {
const a = rows[n - 1],
b = rows[n - 2];
switch (op) {
case "p":
rows[n++].fill(values[p++]);
break;
case "u":
rows[n++].set(state.u);
break;
case "v":
rows[n++].fill((y + 0.5) / height);
break;
case "i":
rows[n++].fill(Math.PI);
break;
case "a":
for (let x = 0; x < width; x++) a[x] = Math.abs(a[x]);
break;
case "~":
for (let x = 0; x < width; x++) a[x] = -a[x];
break;
case "s":
for (let x = 0; x < width; x++) a[x] = Math.sin(a[x]);
break;
case "c":
for (let x = 0; x < width; x++) a[x] = Math.cos(a[x]);
break;
case "r":
for (let x = 0; x < width; x++) a[x] = Math.sqrt(Math.max(0, a[x]));
break;
case "+":
for (let x = 0; x < width; x++) b[x] += a[x];
n--;
break;
case "-":
for (let x = 0; x < width; x++) b[x] -= a[x];
n--;
break;
case "*":
for (let x = 0; x < width; x++) b[x] *= a[x];
n--;
break;
case "/":
for (let x = 0; x < width; x++) b[x] = Math.abs(a[x]) < 1e-6 ? 0 : b[x] / a[x];
n--;
break;
case "t":
for (let x = 0; x < width; x++) b[x] = a[x] === 0 && b[x] === 0 ? 0 : Math.atan2(b[x], a[x]);
n--;
break;
case "l": {
const start = rows[n - 3];
for (let x = 0; x < width; x++) start[x] = a[x] === 1 ? b[x] : start[x] + (b[x] - start[x]) * a[x];
n -= 2;
break;
}
case "m":
for (let x = 0; x < width; x++) b[x] = Math.min(b[x], a[x]);
n--;
break;
case "M":
for (let x = 0; x < width; x++) b[x] = Math.max(b[x], a[x]);
n--;
break;
}
}
for (let x = 0; x < width; x++) {
const t = Math.min(1, Math.max(0, rows[0][x]));
for (let c = 0; c < 3; c++) data[pixel++] = low[c] + (high[c] - low[c]) * t;
data[pixel++] = 255;
}
}
state.cpu.putImageData(state.image, 0, 0);
return state.bitmap;
}
function __ae_filmField(ctx, w, h, layer) {
const rgb = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const low = rgb(__ae_inkColor(layer.color, "#07132A")),
high = rgb(__ae_inkColor(layer.accent, "#49F2C7"));
const { ops, values } = layer.field;
let state = __ae_fields.get(ctx);
if (!state) {
state = { programs: new Map(), values: new Float32Array(24) };
__ae_fields.set(ctx, state);
if (typeof WebGL2RenderingContext !== "undefined") {
const surface = __ae_filmSurface(w, h);
state.gl = surface.getContext("webgl2", { alpha: false, antialias: false });
surface.addEventListener("webglcontextlost", (event) => event.preventDefault());
surface.addEventListener("webglcontextrestored", () => state.programs.clear());
}
}
const { gl, programs } = state;
if (gl && !gl.isContextLost()) {
if (gl.canvas.width !== w) gl.canvas.width = w;
if (gl.canvas.height !== h) gl.canvas.height = h;
if (!programs.has(ops)) {
if (programs.size >= 8) {
const key = programs.keys().next().value;
const old = programs.get(key);
if (old) gl.deleteProgram(old.program);
programs.delete(key);
}
programs.set(ops, __ae_fieldProgram(gl, ops));
}
const f = programs.get(ops);
if (f) {
gl.viewport(0, 0, w, h);
gl.useProgram(f.program);
gl.uniform2f(f.dims, w, h);
gl.uniform3f(f.low, low[0] / 255, low[1] / 255, low[2] / 255);
gl.uniform3f(f.high, high[0] / 255, high[1] / 255, high[2] / 255);
if (f.params !== null) {
state.values.set(values);
gl.uniform4fv(f.params, state.values, 0, 4 * Math.ceil(values.length / 4));
}
gl.drawArrays(gl.TRIANGLES, 0, 3);
ctx.drawImage(gl.canvas, 0, 0, w, h);
return;
}
}
ctx.drawImage(__ae_fieldCpu(state, w, h, layer.field, low, high), 0, 0, w, h);
}
function __ae_filmSurface(width, height) {
const c = document.createElement("canvas");
c.width = width;
c.height = height;
return c;
}
function __ae_filmPlayer(canvas, request) {
const context = canvas.getContext("2d", { alpha: false });
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
let settings,
frame,
previous,
sampled = -1,
elapsed = 0,
pending = false;
let visible = true,
disposed = false,
generation = 0;
function stopped() {
return settings.paused || settings.time != null || reduce.matches;
}
function refresh(keepClock = false) {
sampled = -1;
pending = false;
generation++;
if (keepClock === true && frame !== undefined) return;
cancelAnimationFrame(frame);
previous = undefined;
frame = undefined;
if (!disposed && settings && visible && !document.hidden) frame = requestAnimationFrame(tick);
}
function present(id, seconds, layers) {
if (disposed || id !== generation || !pending) return;
pending = false;
__ae_filmPaint(context, settings, seconds, layers);
}
function tick(now) {
frame = undefined;
if (disposed || !visible || document.hidden) return;
if (previous !== undefined && !stopped()) elapsed += now - previous;
previous = now;
elapsed = elapsed % settings.duration;
const index = Math.floor((elapsed * settings.fps) / 1000);
if (!pending && index !== sampled) {
sampled = index;
pending = true;
const time = __ae_filmTime(settings, index);
const id = ++generation;
const layers = request(id, time);
if (layers) present(id, time[1], layers);
}
if (!stopped()) frame = requestAnimationFrame(tick);
}
const observer =
typeof IntersectionObserver !== "undefined" &&
new IntersectionObserver((entries) => {
visible = entries[entries.length - 1].isIntersecting;
refresh();
});
if (observer) observer.observe(canvas);
document.addEventListener("visibilitychange", refresh);
reduce.addEventListener("change", refresh);
return {
present,
update(config) {
const playing = settings && !stopped() && visible && !document.hidden;
settings = __ae_filmOptions(config);
if (settings.time != null) elapsed = settings.time;
if (canvas.width !== settings.width) canvas.width = settings.width;
if (canvas.height !== settings.height) canvas.height = settings.height;
refresh(playing && !stopped());
},
dispose() {
disposed = true;
cancelAnimationFrame(frame);
document.removeEventListener("visibilitychange", refresh);
reduce.removeEventListener("change", refresh);
if (observer) observer.disconnect();
},
};
}
if (typeof customElements !== "undefined" && !customElements.get("orkalio-canvas")) {
customElements.define(
"orkalio-canvas",
class extends HTMLElement {
constructor() {
super();
this.surface = document.createElement("canvas");
this.surface.style.cssText = "display:block;width:100%;height:100%";
this.attachShadow({ mode: "open" }).appendChild(this.surface);
}
set scene(config) {
this.config = config;
this.player?.update(config);
}
connectedCallback() {
this.player = __ae_filmPlayer(this.surface, (_, args) => this.config.draw(...args));
if (this.config) this.player.update(this.config);
}
disconnectedCallback() {
this.player?.dispose();
this.player = null;
}
},
);
}
function __ae_film(spec, key, cssClass) {
const o = __ae_filmOptions(spec);
return __ae_h(
"orkalio-canvas",
{
role: "img",
"aria-label": spec.alt || "Canvas",
__film: spec,
style:
"display:block;width:100%;overflow:hidden;aspect-ratio:" +
o.width +
"/" +
o.height +
";background:" +
o.background,
},
[],
key,
cssClass,
);
}
function __ae_landOptions(input) {
const number = (value, fallback, max) =>
value == null || !Number.isFinite(+value) ? fallback : Math.min(max, Math.max(0, Math.round(+value)));
return {
sky: ["dawn", "night"].includes(input.sky) ? input.sky : "aurora",
terrain: ["islands", "open"].includes(input.terrain) ? input.terrain : "fjord",
seed: number(input.seed, 17, 65535),
wind: number(input.wind, 42, 100),
intensity: number(input.intensity, 78, 100),
speed: number(input.speed, 100, 300),
time: number(input.time, null, 20000),
village: input.village !== false,
paused: !!input.paused,
};
}
function __ae_landRandom(seed) {
let state = (seed + 1) * 7919;
return function random() {
state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
return state / 4294967296;
};
}
function __ae_landNoise(seed) {
const random = __ae_landRandom(seed);
const grid = Float32Array.from({ length: 65536 }, () => random() * 2 - 1);
function noise(x, y) {
const i = Math.floor(x),
j = Math.floor(y);
let u = x - i,
v = y - j;
u *= u * (3 - 2 * u);
v *= v * (3 - 2 * v);
const a = i & 255,
b = (i + 1) & 255,
c = (j & 255) << 8,
d = ((j + 1) & 255) << 8;
return (
(grid[c + a] * (1 - u) + grid[c + b] * u) * (1 - v) + (grid[d + a] * (1 - u) + grid[d + b] * u) * v
);
}
function fractal(x, y, count) {
let sum = 0,
amplitude = 0.6;
for (let i = 0; i < count; ++i) {
sum += noise(x, y) * amplitude;
const x1 = x * 1.71 + y * 1.19;
y = y * 1.71 - x * 1.19;
x = x1;
amplitude *= 0.54;
}
return sum;
}
return { random, noise, fractal };
}
function __ae_landBackdrop(ctx, w, h, line, settings, field) {
const { random, noise, fractal } = field;
const dawn = settings.sky === "dawn",
night = settings.sky === "night";
const base = ctx.createImageData(w, line);
const px = base.data;
const edge = new Int32Array(w).fill(line);
const scale = w / 1440;
const clamp = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, k) => a + (b - a) * k;
for (let y = 0; y < line; ++y) {
const v = y / line,
horizon = v * v,
air = horizon * horizon;
for (let x = 0; x < w; ++x) {
const u = x / w,
i = (y * w + x) * 4;
const mist = fractal(u * 7, v * 5, 5);
const dust = dawn ? 0 : fractal(u * 38, v * 19, 4) + 0.22 * noise(x * 0.21, y * 0.21);
const band = u - 0.78 + 0.36 * v + mist * 0.15;
const stars = 1 / (1 + 100 * band * band);
const veil = stars * Math.max(0, 0.45 + mist + dust * 0.65);
const light = Math.exp(-12 * (u - 0.54) ** 2) * air;
const grain = random() * 3 - 1.5;
if (dawn) {
const sun = Math.exp(-18 * ((u - 0.58) ** 2 + (v - 0.83) ** 2));
const cloud = clamp((fractal(u * 5 + v, v * 36, 6) + mist * 0.45 - 0.12) * 2.5) * v;
px[i] = 30 + 212 * v + 66 * sun - 35 * cloud + grain;
px[i + 1] = 46 + 70 * v + 107 * sun - 27 * cloud + grain;
px[i + 2] = 95 + 45 * v - 44 * air + 35 * sun - 6 * cloud + grain;
} else {
const haze = 6 * mist + 27 * veil + grain;
px[i] = 4 + 12 * v + (night ? 63 : 28) * air + 39 * light + haze * 0.86;
px[i + 1] = 9 + 38 * v + (night ? 31 : 66) * air + 16 * light + haze;
px[i + 2] = 27 + 69 * v + 12 * air + 17 * light + haze * 1.5;
}
px[i + 3] = 255;
}
}
if (settings.terrain !== "open") {
const islands = settings.terrain === "islands";
const profiles = [
[
0.18, 0.16, 0.11, 0.08, 0.09, 0.067, 0.13, 0.08, 0.105, 0.072, 0.063, 0.079, 0.05, 0.082, 0.12, 0.085,
0.15, 0.17, 0.14, 0.16, 0.17,
],
[
0.1, 0.15, 0.21, 0.138, 0.106, 0.142, 0.097, 0.056, 0.08, 0.047, 0.028, 0.037, 0.045, 0.071, 0.108,
0.095, 0.162, 0.121, 0.229, 0.171, 0.145,
],
[
0.212, 0.24, 0.184, 0.148, 0.078, 0.051, 0.067, 0.036, 0.008, 0, 0, 0, 0, 0.012, 0.04, 0.068, 0.111,
0.207, 0.135, 0.192, 0.218,
],
];
const prev = new Float32Array(w);
const drop = new Float32Array(w);
const section = new Float32Array(w);
const crest = new Float32Array(w);
for (let layer = 0; layer < 3; ++layer) {
const profile = profiles[layer];
const rise = islands ? 0.34 : 1;
const fog = [0.65, 0.34, 0.065][layer];
const depth = Math.ceil(h * (0.105 + layer * 0.025));
for (let x = 0; x < w; x++) {
const t = (x / w) * 20,
j = Math.floor(t);
const peak = lerp(profile[j], profile[j + 1], t - j);
const cut = fractal((x / w) * 42, 91 + layer * 12, 6);
crest[x] = Math.max(0, (peak + cut * 0.032 * clamp(peak * 20)) * h * rise);
drop[x] = 0;
}
prev.fill(0);
for (let z = 0; z <= depth; z++) {
const f = z / depth;
for (let x = 0; x < w; x++) {
const X = x / h,
Z = z / h;
const shift =
(1 - f) *
(0.014 * noise(X * 15, layer * 14 + Z * 18) +
0.09 * noise(X * 9, layer * 19) +
0.036 * Math.sin(X * 70));
const rim = crest[x];
const scar = fractal(X * 18 + shift * 10, layer * 27 + Z * 8, 6);
const height = Math.max(
0,
rim *
(f ** 0.84 + (scar * 0.35 + 0.055 * noise(X * 125 + shift * 47, Z * 70)) * Math.sin(f * 2.64)),
);
section[x] = height;
if (height <= drop[x]) continue;
const slopeX = (height - (x > 2 ? section[x - 3] : height)) / 3;
const slopeZ = height - prev[x];
const normal = 1 / Math.sqrt(1 + slopeX * slopeX + slopeZ * slopeZ * 0.36);
const face = clamp((0.55 + slopeX * 0.78 - slopeZ * 0.14) * normal);
const snow = islands
? 0
: clamp(
(normal * 0.52 + (height / h) * 3.0 + scar * 0.44 + 0.16 * noise(X * 163, Z * 78) - 0.58) * 6,
);
const frost = (snow * 0.83 + 0.17) * (0.3 + face * 0.92) * clamp((height / h) * 18);
const k = Math.max(0, Math.round(line - height));
const end = line - Math.round(drop[x]);
drop[x] = height;
if (end <= k) continue;
edge[x] = Math.min(edge[x], k);
const haze = fog + (1 - fog) * 0.1 * (1 - f);
const light = dawn ? 1.2 : night ? 0.91 : 1;
const r = lerp(3 + frost * (dawn ? 219 : 94) * light, dawn ? 212 : 45, haze);
const g = lerp(11 + frost * (dawn ? 131 : 137) * light, dawn ? 114 : 89, haze);
const b = lerp(23 + frost * (dawn ? 117 : 171) * light, dawn ? 136 : 135, haze);
for (let y = k; y < end; y++) {
const i = (y * w + x) * 4;
const grit = (random() - 0.5) * (2 + frost * 15);
px[i] = r + grit;
px[i + 1] = g + grit;
px[i + 2] = b + grit;
}
}
prev.set(section);
}
}
}
ctx.putImageData(base, 0, 0);
ctx.save();
ctx.scale(scale, scale);
const sea = line / scale;
function halo(x, y, r, color) {
const g = ctx.createRadialGradient(x, y, 0, x, y, r);
g.addColorStop(0, color);
g.addColorStop(1, color.slice(0, 7) + "00");
ctx.fillStyle = g;
ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
if (!dawn) {
const random = __ae_landRandom(settings.seed + 101);
ctx.globalCompositeOperation = "lighter";
for (let j = 0; j < 3200; j++) {
const x = random() * 1440,
y = random() * sea;
const value = random() ** 7,
size = 0.44 + value * 1.06;
if (y * scale >= edge[Math.floor(x * scale)] - 1) continue;
ctx.fillStyle = "rgba(221,244,255," + (0.15 + value * 0.8) * (1 - (y / sea) * 0.72) + ")";
ctx.fillRect(x, y, size, size);
if (value > 0.85) halo(x, y, size * 3.3, "#9bcdff56");
}
ctx.globalCompositeOperation = "source-over";
}
if (dawn || night) {
const x = 1440 * (dawn ? 0.58 : 0.67),
y = sea * (dawn ? 0.77 : 0.295),
r = dawn ? 23 : 28;
halo(x, y, 172, dawn ? "#ffe9a9a6" : "#afcef54f");
halo(x, y, 63, dawn ? "#ffedbcbc" : "#b3daf982");
ctx.beginPath();
ctx.arc(x, y, r, 0, Math.PI * 2);
ctx.fillStyle = dawn ? "#fff9da" : "#ebf9ff";
ctx.fill();
}
if (settings.terrain !== "open") {
const random = __ae_landRandom(settings.seed + 102);
const points = (color, ...p) => {
ctx.fillStyle = color;
ctx.beginPath();
for (let k = 0; k < p.length; k += 2) ctx.lineTo(p[k], p[k + 1]);
ctx.closePath();
ctx.fill();
};
const shore = (x) =>
Math.max(0, 22 * Math.exp(-((x - 226) ** 2) / 32500) + 10 * Math.exp(-((x - 38) ** 2) / 26000) - 1);
for (let x = 0; x < 560; x++) {
const dy = shore(x);
if (dy < 0.25) continue;
const ground = sea - dy + random() * 1.3;
ctx.fillStyle = "#040d16";
ctx.fillRect(x, ground, 1, sea - ground);
if (x % 2 === 0) {
const tree = (0.27 + random() ** 2) * Math.min(75, dy * 2.1) * (x > 145 ? 0.37 : 1);
const apex = ground - tree;
const rad = tree * 0.13;
ctx.fillRect(x, apex, 1, tree + 2);
for (let f = 0.1; f < 1; f += 0.1) {
const t = apex + tree * f,
r = rad * f * (0.5 + random());
points("#030b15", x, t - tree * 0.18, x - r, t + 1, x, t, x + r, t + 2);
}
for (let col = Math.floor(x * scale); col < Math.ceil((x + 2) * scale); col++)
edge[col] = Math.min(edge[col], Math.floor(apex * scale));
}
}
if (settings.village) {
const lamps = [];
for (const [x, sz] of [
[422, 0.17],
[401, 0.25],
[352, 0.31],
[324, 0.46],
[293, 0.36],
[230, 0.93],
[182, 0.62],
[143, 0.24],
[121, 0.35],
]) {
const y = sea - shore(x) * 0.37;
ctx.save();
ctx.translate(x, y);
ctx.scale(sz, sz);
points("#461e1c", -19, 0, -19, -23, 0, -40, 19, -23, 19, 0);
points("#261c20", 19, 0, 19, -23, 48, -23, 48, -2);
points("#152537", 0, -40, 31, -40, 52, -21, 19, -21);
points("#7498ac", -23, -21, 0, -43, 33, -43, 52, -22, 34, -28, 1, -38, -20, -20);
ctx.fillStyle = "#a2b8bd";
ctx.fillRect(24, -46, 4, 7);
ctx.fillStyle = "#102030";
ctx.fillRect(24, -46, 2, 7);
ctx.fillStyle = "#1b12134f";
for (let nb = -18; nb < 18; nb += 2.3) ctx.fillRect(nb, -21, 1.2, 20);
ctx.fillStyle = "#6d95b0";
ctx.fillRect(-20, -2, 39, 1.2);
ctx.fillStyle = "#091225";
ctx.fillRect(-3, -12, 7, 13);
ctx.fillRect(-21, 0, 73, 1.4);
for (const [a, b] of [
[-12, -15],
[7, -15],
[-2, -29],
[26, -15],
[38, -15],
]) {
if (random() < 0.23 && sz < 0.8) continue;
ctx.fillStyle = "#ffa646";
ctx.fillRect(a - 1, b - 1, 5, 7);
ctx.fillStyle = "#fff8b5";
ctx.fillRect(a, b, 3, 5);
ctx.fillStyle = "#ce7139";
ctx.fillRect(a, b + 2, 3, 0.65);
lamps.push([x + (a + 1) * sz, (b + 2) * sz + y, sz]);
}
ctx.restore();
}
for (let j = 0; j < 63; j++) {
const x = 930 + random() * 484,
y = sea - 1 - random() ** 3 * 11;
lamps.push([x, y, 0.09 + random() * 0.19]);
}
ctx.globalCompositeOperation = "lighter";
for (const [x, y, k] of lamps) {
ctx.fillStyle = "#ffbb66";
ctx.fillRect(x, y, 1.2, 1);
halo(x, y, 5 * k + 1, "#ffa135e1");
halo(x, y, 19 * k, "#ff690f4f");
}
}
}
ctx.restore();
return { pixels: ctx.getImageData(0, 0, w, line).data, edge };
}
function __ae_landAurora(w, h, line, field) {
const columns = w + Math.ceil(w * 0.45),
offset = Math.floor(w * 0.225);
const mint = new Float32Array(columns * line),
violet = new Float32Array(columns * line);
const { noise } = field;
const sin = Math.sin,
cos = Math.cos;
const green = new Float32Array(512),
purple = new Float32Array(512);
for (let j = 0; j < 512; j++) {
const t = j / 384 - 0.27;
green[j] = Math.exp(-Math.abs(t) * 7.4) * (t < 0 ? 0.14 + 0.86 * Math.exp(t * 32) : 1);
purple[j] = Math.max(0, t) * Math.exp(-((t - 0.12) ** 2) * 12) * 1.25;
}
function sheet(layer, phase) {
const step = 0.5 / w;
for (let s = -0.27; s <= 1.27; s += step) {
const bend = 18 * s + layer * 5 + 0.6 * cos(phase * 2 - 11 * s);
const fold = 0.63 * sin(bend * 1.75 + phase) + 0.26 * sin(bend * 3.2 - phase);
const ripple =
0.46 * noise(s * 19, layer * 41 + sin(phase)) + 0.18 * noise(s * 58, 13 + cos(phase * 2));
let x, base, size, glow;
if (layer === 0) {
x = s + 0.013 * sin(bend + 0.4 * sin(phase)) + 0.007 * fold;
base =
0.39 + 0.058 * sin(7.6 * s - 1.35 + 0.48 * sin(phase)) + 0.013 * sin(bend + 0.8) + 0.014 * fold;
size = 0.34 + 0.09 * cos(4 * s + phase);
glow = 0.29;
} else if (layer === 1) {
x = s + 0.024 * sin(bend + 1.1) + 0.017 * fold;
base =
0.19 +
0.115 * sin(4.35 * s + 0.7 + 0.45 * sin(phase - 0.8)) +
0.072 * sin(s * 13.1 - 2.3 + 0.76 * cos(phase)) +
0.035 * fold;
size = 0.72 + 0.22 * cos(s * 9 - phase);
glow = 1.28;
} else {
x = s + 0.027 * sin(bend + 0.8) + 0.01 * fold;
base = 0.125 + 0.14 * sin(5.2 * s - 1.8 + 0.34 * cos(phase)) + 0.028 * sin(bend + 0.6) + 0.021 * fold;
size = 0.69;
glow = 0.72;
}
const xi = x * w + offset,
col = Math.floor(xi),
fraction = xi - col;
if (col < 0 || col >= columns - 1) continue;
const curtain = 0.51 + 0.3 * cos(phase - 17 * s) + 0.18 * sin(42 * s + phase * 2) + ripple;
const threads =
0.91 +
0.46 * noise(180 * s + cos(phase), layer * 9 + sin(phase)) +
0.36 * noise(s * 541, 7 + sin(phase * 2));
const a = Math.max(0.025, curtain) * threads * glow * 0.5;
const b = (base + ripple * 0.022) * h,
length = size * h * (0.93 + ripple * 0.4);
const end = Math.min(line, Math.ceil(b + length * 0.27));
const rate = 384 / length;
let k = (b + 0.27 * length) * rate;
for (let i = col; i < end * columns; i += columns, k -= rate) {
if (k >= 512) continue;
const g = green[k | 0] * a,
v = purple[k | 0] * a;
mint[i] += g * (1 - fraction);
mint[i + 1] += g * fraction;
violet[i] += v * (1 - fraction);
violet[i + 1] += v * fraction;
}
}
}
const soft = new Float32Array(columns * line);
const brightness = Float32Array.from({ length: 4096 }, (_, n) => 1 - Math.exp(-n / 270));
const tone = (n) => brightness[Math.min(4095, n | 0)];
return (rgba, backdrop, phase, gain) => {
mint.fill(0);
violet.fill(0);
sheet(0, phase);
sheet(1, phase);
sheet(2, phase);
const weight = Math.min(0.3, 24 / w);
for (let y = 0; y < line; y++) {
let g = 0;
const first = y * columns,
last = first + columns - 1;
for (let i = first; i <= last; i++) {
g += (mint[i] - g) * weight;
soft[i] = g;
}
for (let i = last; i >= first; i--) {
g += (soft[i] - g) * weight;
soft[i] = g;
}
}
const { pixels, edge } = backdrop;
for (let y = 0; y < line; y++) {
const v = y / h;
const tilt = 1.21 - v * 0.49,
delta = -w * (tilt - 1) * 0.19;
let src = offset + w * 0.5 * (1 - tilt) + delta;
for (let x = 0; x < w; x++, src += tilt) {
if (y >= edge[x]) continue;
const ix = Math.min(columns - 2, Math.max(0, src));
const l = ix | 0,
t = ix - l,
j = y * columns + l;
const m = mint[j] + (mint[j + 1] - mint[j]) * t;
const p = violet[j] + (violet[j + 1] - violet[j]) * t;
const blur = soft[j];
const em = tone(((m / (1 + 1.3 * m)) * 0.63 + blur * 0.91) * gain);
const upper = tone((p / (1 + p)) * gain * 0.83);
const i = (y * w + x) * 4;
rgba[i] = pixels[i] + em * em * 99 + upper * 150;
rgba[i + 1] = pixels[i + 1] + em * 241 + upper * 7;
rgba[i + 2] = pixels[i + 2] + em * 120 + upper * 154;
}
}
};
}
function __ae_landWater(w, h, line, field) {
const { noise, random } = field;
const slopes = new Float32Array(w * (h - line) * 6);
const fog = new Float32Array(h - line);
for (let y = line; y < h; y++) {
const v = (y - line) / (h - line),
zoom = 1 / (0.11 + 0.89 * v);
fog[y - line] = Math.exp(-v * 12);
for (let x = 0; x < w; x++) {
const u = (x - w * 0.5) / w;
const p = u * zoom,
d = zoom * 10;
const i = ((y - line) * w + x) * 6;
const drift = noise(p * 6, d) * 0.55;
for (let k = 0; k < 3; k++) {
const size = k === 0 ? 1.1 : k === 1 ? 3.25 : 8.5;
const X = p * size * 7.5,
Z = d * size * 3.5 + drift * size + p * (k === 1 ? 1 : -1) * size * 4;
const phase = Z * 1.7 + 2.9 * noise(X * 0.52, Z * 0.16);
const amplitude = 0.43 + 0.42 * noise(X * 0.72, Z * 0.31);
slopes[i + k * 2] = Math.sin(phase) * amplitude + 0.45 * noise(X, Z);
slopes[i + k * 2 + 1] = Math.cos(phase) * amplitude + 0.45 * noise(X + 90, Z - 18);
}
slopes[i + 5] += (random() - 0.5) * 0.26;
}
}
return (rgba, phase, wind) => {
const a = Math.cos(phase * 3),
b = Math.sin(phase * 3);
const c = Math.cos(phase * 7),
d = Math.sin(phase * 7);
const e = Math.cos(phase * 13),
f = Math.sin(phase * 13);
const strength = wind * 0.01;
for (let y = line; y < h; y++) {
const v = (y - line) / (h - line);
const height = Math.min(line - 1, y - line);
const amp = (0.002 + v * 0.14 + Math.sqrt(v) * 0.078) * strength * h;
const water = 0.81 - 0.24 * v;
const mist = fog[y - line];
const dark = 1 - 0.35 * v;
let i = y * w * 4;
for (let x = 0; x < w; x++, i += 4) {
const j = ((y - line) * w + x) * 6;
const swell = slopes[j] * a + slopes[j + 1] * b;
const chop = slopes[j + 2] * c + slopes[j + 3] * d;
const ripple = slopes[j + 4] * e + slopes[j + 5] * f;
const slope = swell + chop * 0.73 + ripple * 0.36;
const x1 = Math.min(w - 1, Math.max(0, x + amp * 0.18 * (chop - swell * 0.56 + ripple * 0.4))) | 0;
const y1 = Math.min(line - 1, Math.abs(height + amp * slope)) | 0;
const sample = ((line - 1 - y1) * w + x1) * 4;
const ratio = water * (1 + 0.48 * strength * slope);
const light = (1.7 + 4 * mist + strength * (chop * 3 + ripple * 6)) * dark;
rgba[i] = rgba[sample] * ratio * 0.9 + light;
rgba[i + 1] = rgba[sample + 1] * ratio + light * 1.3 + 3;
rgba[i + 2] = rgba[sample + 2] * ratio + light * 1.55 + 6;
rgba[i + 3] = 255;
}
}
};
}
function __ae_landRenderer(ctx, w, h, input) {
const settings = __ae_landOptions(input);
const line = Math.round(h * 0.602);
const field = __ae_landNoise(settings.seed);
const backdrop = __ae_landBackdrop(ctx, w, h, line, settings, field);
const image = ctx.createImageData(w, h),
rgba = image.data;
rgba.set(backdrop.pixels);
const sky = settings.sky === "aurora" ? __ae_landAurora(w, h, line, field) : null;
const ocean = __ae_landWater(w, h, line, field);
return (seconds, wind = settings.wind, intensity = settings.intensity) => {
const phase = ((seconds % 20) * Math.PI) / 10;
if (sky) sky(rgba, backdrop, phase, intensity * 6.3);
ocean(rgba, phase, wind);
ctx.putImageData(image, 0, 0);
};
}
function __ae_landPlayer(canvas, initial) {
const context = canvas.getContext("2d", { alpha: false });
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
let settings = __ae_landOptions(initial);
let render,
identity,
frame = 0,
last,
due,
fade,
outgoing;
let visible = true,
disposed = false,
limit = 1280,
slow = 0,
seconds = 0;
const stopped = () => settings.paused || !settings.speed || reduce.matches || settings.time != null;
function update(input) {
settings = __ae_landOptions(input);
refresh();
}
function refresh() {
cancelAnimationFrame(frame);
last = due = undefined;
if (!disposed && visible && !document.hidden) frame = requestAnimationFrame(tick);
}
function tick(now) {
if (disposed || !visible || document.hidden) return;
if (now + 1 < due) {
frame = requestAnimationFrame(tick);
return;
}
const width = Math.max(canvas.clientWidth, (canvas.clientHeight * 16) / 9);
const w = Math.min(
limit,
Math.max(320, Math.round((width * Math.min(devicePixelRatio || 1, 2)) / 32) * 32),
);
const h = (w * 9) / 16;
const key = [w, settings.seed, settings.sky, settings.terrain, settings.village].join("/");
if (key !== identity) {
if (render && canvas.width === w && !stopped()) {
outgoing = document.createElement("canvas");
outgoing.width = w;
outgoing.height = h;
outgoing.getContext("2d").drawImage(canvas, 0, 0);
fade = now;
} else outgoing = null;
canvas.width = w;
canvas.height = h;
render = __ae_landRenderer(context, w, h, settings);
identity = key;
slow = 0;
}
if (settings.time != null) seconds = settings.time / 1000;
else if (last !== undefined && !stopped()) {
seconds = (seconds + (Math.min(100, now - last) * settings.speed) / 100000) % 20;
}
last = now;
const start = performance.now();
render(seconds, settings.wind, settings.intensity);
if (outgoing && !stopped() && now - fade < 850) {
const t = (now - fade) / 850;
context.globalAlpha = 1 - t * t * (3 - 2 * t);
context.drawImage(outgoing, 0, 0);
context.globalAlpha = 1;
} else outgoing = null;
slow = performance.now() - start > 32 ? slow + 1 : Math.max(0, slow - 1);
if (slow >= 8 && w > 512) limit = Math.max(512, Math.floor((w * 0.75) / 32) * 32);
if (!stopped() && (settings.wind || (settings.sky === "aurora" && settings.intensity) || outgoing)) {
due = (due !== undefined && now - due < 32 ? due : now) + 1000 / 30;
frame = requestAnimationFrame(tick);
}
}
const viewport =
typeof IntersectionObserver !== "undefined" &&
new IntersectionObserver((entries) => {
visible = entries[entries.length - 1].isIntersecting;
refresh();
});
const resize = typeof ResizeObserver !== "undefined" && new ResizeObserver(refresh);
if (viewport) viewport.observe(canvas);
if (resize) resize.observe(canvas);
document.addEventListener("visibilitychange", refresh);
reduce.addEventListener("change", refresh);
refresh();
return {
update,
dispose() {
disposed = true;
cancelAnimationFrame(frame);
document.removeEventListener("visibilitychange", refresh);
reduce.removeEventListener("change", refresh);
if (viewport) viewport.disconnect();
if (resize) resize.disconnect();
render = outgoing = null;
},
};
}
if (typeof customElements !== "undefined" && !customElements.get("orkalio-landscape")) {
customElements.define(
"orkalio-landscape",
class extends HTMLElement {
static get observedAttributes() {
return ["data-scene"];
}
constructor() {
super();
this.canvas = document.createElement("canvas");
this.canvas.style.cssText =
"display:block;width:100%;height:100%;object-fit:cover;object-position:var(--landscape-position,50% 50%)";
this.attachShadow({ mode: "open" }).appendChild(this.canvas);
}
connectedCallback() {
this.player = __ae_landPlayer(this.canvas, JSON.parse(this.dataset.scene || "{}"));
}
disconnectedCallback() {
this.player?.dispose();
this.player = null;
}
attributeChangedCallback() {
this.player?.update(JSON.parse(this.dataset.scene || "{}"));
}
},
);
}
function __ae_landscape({ alt, ...options }, children, key, cssClass) {
return __ae_h(
"orkalio-landscape",
{
role: "img",
"aria-label": alt || "Landscape",
"data-scene": JSON.stringify(options),
style: "display:block;aspect-ratio:16/9;width:100%;overflow:hidden;background:#081731",
},
[],
key,
cssClass,
);
}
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
const example = input.example;
const summary = input.summary;
return { id, cmd, example, summary };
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
f = __ae_own(o, "example");
if (f === undefined || f === null) __ae_fail(p + ".example", "missing required field");
input.example = __ae_dec_string(f, p + ".example");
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
const summary = input.summary;
return { id, name, summary };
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
function ai_spec() {
return "# Orkalio (.oki) v1.5.0-dev.12 — AI-Agent Quick Reference\n\nCompiles modular `.oki` files & capability-sandboxed packages into Backend (Node/Bun HTTP REST/Webhooks + Native AI/LLM `ai.*` & streaming + Local SQLite Job Queues `@worker`/`queue.*` + Email `email.*` + AES-256-GCM `crypto.*` + Turso/LibSQL Cloud Sync + Binary Uploads `/_aether/upload` + RFC 6455 WebSockets + Prometheus `/_aether/metrics` + OpenAPI 3.1 + Cache/RateLimit + Cron + Live SSE + SQLite FKs + Auth), Reactive Web (DOM + SSR/SEO + Optimistic UI + FileUpload + SVG Charts + Accordion), Mobile (Expo), Edge Workers (`--target edge`), Typed TS/Python SDKs (`orkalio sdk`), and Deploy Bundles (`orkalio deploy`).\n\n## Start here\nSave as `hello.oki` and run `orkalio run hello.oki`. Run its tests with `orkalio test hello.oki`.\n```orkalio\nmodel Item { name: String price: Float }\nenum Size { Small, Large(Int) }\nlet TAX = 0.21   // a fixed top-level value is visible in every function\n\nfn total(items: List<Item>) -> Float {\n  items.map((item) => item.price).sum() * (1 + TAX)\n}\n\nfn half(n: Int) -> Result<Int, String> {\n  if n % 2 != 0 { return err(\"{n} is odd\") }\n  ok(floor(n / 2))\n}\n\nlet cart = [Item(name: \"Tea\", price: 4.5), Item(name: \"Cup\", price: 9.0)]\nfor item in cart { print(\"{item.name}: {item.price}\") }\nprint(\"Total: {total(cart)}\")\n\nmatch cart.find((item) => item.name == \"Tea\") {\n  some(item) => print(\"Found {item.name}\")\n  none => print(\"Not found\")\n}\n\nlet mut count = 0\nwhile count < 3 { count += 1 }\nif count == 3 { print(\"three\") } else { print(\"other\") }\n\nmatch Size.Large(42) {\n  Size.Small => print(\"small\")\n  Size.Large(n) => print(\"large {n}\")\n}\nprint(half(10), half(3))   // ok(5) err(\"3 is odd\")\nlet five = half(10)?       // here '?' would stop the program with \"error: ...\" on a failure\nprint(five)\n\ntest \"total adds prices and tax\" {\n  assert total([Item(name: \"A\", price: 100.0), Item(name: \"B\", price: 100.0)]) == 242.0\n}\n```\n\n## Core Rules\n1. A file holds declarations (`fn`, `model`, `enum`, `service`, `view`, `test`...) and, for programs, statements at the top level that run in order. Write either top-level statements or `fn main() { ... }`, not both. A top-level `let` with a fixed value (number, text, list, map, model, enum value, or arithmetic on other such values) is a constant: every function, test and importing file can read it, in any order, and nothing can change it. A top-level value that changes (`let mut`) or is computed while running (`let started = time.now()`) is visible only to the top-level statements, so pass it to functions as an argument. So is a top-level `let` named like a built-in (`email`, `max`, `time`): rename it to share it. Another file is read with `import \"./config\"`, which makes its declarations and constants visible, or with `import \"./config\" as cfg` to write `cfg.LIMIT`.\n2. `let` (immutable) / `let mut` (mutable) — NEVER `const`/`var`. `fn` — NEVER `function`/`def`. Every parameter has a type: `fn add(a: Int, b: Int) -> Int { a + b }`. The last expression is the result. `return` exits early. Leave out `-> Type` when a function returns nothing. A `let` may state its type: `let total: Float = 0.0`. Changing a list or map in place (`.push`, `.set`, `.remove`) needs `let mut`.\n3. Equality `==`/`!=` (NEVER `===`). Logic `&&`, `||`, `!` (NEVER `and`/`or`/`not`). Compound ops `+=`, `-=`, `*=`, `/=` (NEVER `i++`). `/` always gives a Float, so use `floor(a / b)` for an Int. Loops: `for x in xs {}`, `for i in 0..n {}`, `while cond {}`, `break`, `continue`. Branches: `if a {} else if b {} else {}`.\n4. NO `null`/`undefined` — use `Option<T>` (`some(x)`/`none`) & `Result<T, E>` (`ok(x)`/`err(e)`). Unwrap safely via `match` (exhaustive `E0120`), `if let some(x) = opt`, `.unwrap_or(def)`, or `?` + `.ok_or(\"msg\")`. A `Result` must be used (`E0123`): handle it with `match`, pass it on with `?`, or drop it on purpose with `let _ = save(x)`. In a test write `save(x).unwrap()`. `?` passes a failure to the caller, so that function returns `Result` (or `Option`). In the starting point (top-level statements or `fn main`) `?` stops the program: it prints `error: <reason>` and exits with code 1, as a failed `unwrap()` or `assert` does.\n5. Strings interpolate `{expr}` and show the value as `print` does. A quote inside the braces is written `\\\"`: `\"{greet(\\\"Ana\\\")}\"`. Use raw strings `r\"...\"` or `r#\"{\"a\":1}\"#` for JSON/regex without escaping `{`. `print(a, b)` shows `ok(5)`, `some(\"x\")`, `none`, `[\"a\", \"b\"]`, and `{name: \"Tea\"}` for a model or a map. A whole Float prints without decimals (`9.0` shows `9`) and any other Float in full (`0.1 + 0.2` shows `0.30000000000000004`), so round for display with `price.toFixed(2)`.\n6. Data with named fields is a `model`, built with `Item(name: \"Tea\", price: 4.5)` and read with `item.name`. Maps `Map<T>` have string keys: `{ \"key\": val }` and empty `{:}` (index `m[\"k\"]`, `.get(k)->Option`, `.has(k)`, `.set(k, v)`, `.remove(k)->Bool`, `.keys()`, `.values()`). Ranges: `0..n` & `0..=n`. An `enum` variant carries no value or one (`Large(Int)`); for several, carry a model: `Rect(Size)` and `Shape.Rect(s) => s.width * s.height`.\n7. NO `async`/`await` — calls wait for their result automatically (`E0304`/`E0305` reject async inside `derived`/`render`/synchronous list callbacks).\n8. Effects: a function that touches the outside world lists what it uses, `fn load() -> List<Task> uses [db.read] { ... }`, and so does every function that calls it. The compiler names the missing effect (`E0201`). The starting point of a program (top-level statements or `fn main`) needs no `uses`.\n   - Server-only: `db.read`, `db.write`, `fs.read`, `fs.write`, `env`, `secrets`, `ai`, `auth.user`, `auth.admin`, `server.tasks`\n   - Client-only: `ui`, `storage.local` | Mobile-only: `device.camera|gps|haptics|push|biometrics` | Universal: `net`, `time`, `rand`, `log`\n9. Unified `snake_case` stdlib:\n   - `String`: `.len()`, `.is_empty()`, `.trim()`, `.to_lower()`, `.to_upper()`, `.contains(s)`, `.starts_with(s)`, `.ends_with(s)`, `.split(sep)`, `.chars()`, `.repeat(n)`, `.replace(a, b)`, `.slice(a, b)`, `.parse_int()->Option<Int>`, `.parse_float()->Option<Float>`\n   - `List<T>`: `.len()`, `.is_empty()`, `.first()->Option`, `.last()->Option`, `.find(f)->Option`, `.contains(x)`, `.push(x)`, `.filter(f)`, `.map(f)`, `.flat_map(f)`, `.flat()` (one level), `.concat(other)`, `.reduce(init, f)`, `.sum()`, `.unique()`, `.any(f)`, `.all(f)`, `.sorted()` (ascending numbers, strings or booleans), `.sorted((a, b) => a.price - b.price)` (a negative number puts `a` first), `.take(n)`, `.skip(n)`, `.reverse()`, `.join(sep)`\n   - `Int`/`Float`/`Bool`: `.to_string()` | `Option`/`Result`: `.is_some()`, `.is_none()`, `.is_ok()`, `.is_err()`, `.unwrap()`, `.unwrap_or(def)`, `.ok_or(msg)`\n   - Named synchronous functions and immutable aliases keep their signatures as list callbacks. `let f = double` then `xs.filter(even).map(f).reduce(0, add)`. Use one parameter for map/filter, two for reduce/sorted. Use `parallel.map` for bounded concurrent work or `for` to run sequentially.\n   - Numeric `.toFixed(digits)` accepts 0 through 100 decimal places and `.toString(radix)` accepts bases 2 through 36. Both arguments are optional. E0145 flags an out-of-range integer literal. Check computed values before calling.\n   - `match` and `if let` accept both `Some(n)` and `some(n)`, likewise `Ok`, `Err` and `None`. Match user enums by their qualified name. Keep `unwrap_or` defaults and propagated `?` errors type-compatible.\n   - Pure numeric functions accept Int and Float without `uses`. `math.pi()`, `math.sin(radians)`, `math.cos(radians)`, `math.atan2(y, x)`, `math.sqrt(value)`, `math.lerp(start, end, fraction)` and `physics.fall(y, velocity, gravity, seconds)` return Float. `physics.bounce(y, velocity, gravity, floor, restitution, seconds)` returns Float with restitution from 0 (stop) to 1 (elastic). `physics.hit(x1, y1, radius1, x2, y2, radius2)` tests contact between two circles and returns Bool.\n\n## Lambdas and generics\n- Local lambdas capture their scope. `let double = (n) => n * 2` then `double(21)`, or `((n) => n * 2)(21)`. Use immutable `let` for async functions. Storing them in lists, maps or other contexts that erase the await contract is E0305. A local async lambda must stay in known direct calls or concurrent groups. Local `?` returns a failure from that lambda only.\n- Generic top-level functions infer types from arguments. `fn identity<T>(x: T) -> T { x }` works with strings, models and collections. Declare each type parameter in a value parameter. Methods and externs use concrete signatures. Model parameters are inferred in constructors like `model Box<T> { value: T }` and `Box(value: 42)`. Use `fn twice<T: Number>(x: T) -> T { x+x }` for Int and Float. Persist concrete models with an id.\n\n## Concurrency (console and server)\n```orkalio\nfn price(id: Int) -> Int uses [time] { time.wait(10) id * 100 }\n\nprint(parallel.map([1, 2, 3], price))          // ok([100, 200, 300])\nprint(parallel.all([price(1), price(2)]))      // ok([100, 200])\n\nlet inbox = channel<String>()\nlet sender = spawn { inbox.send(\"hello\") }\nprint(inbox.receive())                         // ok(\"hello\")\nprint(sender.join())                           // ok(true)\n```\n- `parallel.map(items, work)` runs up to 8 jobs at once with 30000 ms for the entire group and returns ordered `Result<List<T>,String>`. To choose both write `parallel.map(items, 2, 1000, work)` (limit 1..32, timeout 1..2147483647 ms). `work` is a named function, an immutable local lambda or `(n) => ...`. `parallel.settle` has the same shapes and keeps per-item errors in `Result<List<Result<T,String>>,String>`. Empty input succeeds.\n- A job returns a plain value when it cannot fail, or `Result<T,String>` when it can. `err(reason)` fails the group. A job without a value yields `true`. A job that ends in `if` needs an `else` with the other value.\n- `parallel.all([task1(), () => task2()])` takes a literal list of 1..32 calls or zero-argument functions (named or anonymous) and an optional timeout, `parallel.all([...], 1000)`. `all` and `map` stop on the first observed error. `race` returns the first result, `any` the first success or the first input error if all fail. Cancellation interrupts cooperative waits and HTTP requests and joins started work. Side effects are not undone. A direct task call and its arguments obey the same rules as `() => call()`, including `?`. Assertions and invalid unwraps fail the caller even in `any` and `settle`.\n- `channel<String>()` waits for a reader. `channel<String>(16)` buffers 1..65536 messages FIFO. `send` returns `Result<Bool,String>` and `receive` returns `Result<T,String>`. Their optional final timeout is in ms, default 30000. `inbox.close()` rejects writers, then readers drain buffered values. `parallel.select([a, b])` receives just one message from 1..32 channels of the same type, breaks ties in input order and takes an optional timeout.\n- `spawn { ... }` is a statement or a direct let initializer. Up to 32 children run per lexical block. Use `handle.cancel()` to request cooperative cancellation, `handle.join()` to get its result as `Result<T,String>`. On block exit unfinished children are cancelled and joined. Use a queue for durable work.\n- Outside the starting point, a function that uses `parallel.*`, `spawn` or channels declares `uses [server.tasks]` plus the effects of its jobs.\n\n## Programs, servers and builds\n- Console: `orkalio run hello.oki` runs the file. `orkalio build --target console` creates `dist/console/main.mjs`.\n- First endpoint: `orkalio new endpoint greeting` creates a tested API. To write one by hand use `service Greetings { @get \"/hello\" fn hello() -> String { \"Hello, world!\" } }`. Save as hello.oki, run `orkalio dev hello.oki` and GET http://localhost:3000/hello. JSON strings include quotes. Path parameters may be `String` or `Int`; a non-numeric value for an `Int` gets a 400.\n- On Node/Bun servers `ORKALIO_HOST=127.0.0.1` binds to loopback. `ORKALIO_ORIGINS` accepts a comma-separated list of HTTP(S) origins. Use explicit authorization for private data.\n- Built-in routes and settings have two spellings. Every `/_aether/...` route also answers at `/_orkalio/...`, and a setting named `AETHER_X` may be written `ORKALIO_X`. A POST, PUT, PATCH or DELETE to an unknown path gets a 404 whose JSON lists the declared routes.\n- `orkalio build --target postgres` emits `dist/postgres/server.mjs`, `schema.sql` and `package.json`. Review and apply the SQL and install dependencies before starting with `ORKALIO_POSTGRES_URL`. Use idempotent workers. Default builds keep their original database driver.\n- Experimental `orkalio build --target native` uses rustc to create dist/native/main (main.exe on Windows) for pure console functions with immutable locals, print, scalar literals and string interpolation. Unsupported syntax fails explicitly. Use console for general programs.\n\n## Shared list in one file\nStart with `orkalio new simple tasks` or ask `orkalio_examples` for template `simple`. This is a public shared list with writable REST and RPC routes. Use explicit services for per-user authorization.\n```orkalio\nmodel Task { title: String done: Bool = false }\napi Task { crud }\npage Home {\n  title \"My tasks\"\n  input \"New task\" -> Task.create\n  for task in Task.all {\n    checkbox task.done\n    text task.title\n  }\n}\n```\nPlace model, api and page together. CRUD assigns id: String and creates TaskApi.list/by_id/create/update/remove and set_done for the flag. POST takes required fields. PUT replaces editable fields. PATCH /api/tasks/:id/done takes the desired Boolean. Page owns /, reads live data and supports one list. Optional input needs one required String. Optional checkbox needs a Bool. Use view for custom layouts.\n\n## Declarations\n- `import \"./m.oki\"` | `import \"pkg\"` | `import \"pkg/sub\"` | `import \"pkg\" as p` | `import { A, B as C } from \"pkg\"` — bare imports resolve via `orkalio.json` dependencies with compile-time capability sandboxing (`E0309` enforces package `permissions`).\n- `enum E { Unit, Pay(Type) }` — use `.` (`E.Unit`, `E.values()`), NEVER `::`. Unit enums (no payload variants) also provide `E.parse(text: String) -> Option<E>`, `val.to_string() -> String`, and work directly as `@get`/`@delete` path or query parameters (`Option<E>` for optional query params).\n- `model M { id: String; @ref(Parent, cascade) @index @unique f: Type [where expr] [= def] }` — `db.*` requires `id: String` (`E0116`); `@ref(Target[, restrict|cascade|set_null])` enforces SQLite & JSON FKs; `rec.with(f: v)` updates immutably.\n- `fn f(a: T) -> R [uses [...]] [requires expr] { ... }` | `extern fn f(...) -> R from \"./mod.mjs\" uses [...]`\n- `service S { @get \"/api/x/:id\" @cache 30 @rate_limit 120 fn get_x(id: String) -> Result<X, String> ...; @post \"/webhooks/hook\" fn hook(body: String) ...; @every 60 fn tick() ...; @cron \"0 9 * * *\" fn daily() ... }` -> exposes typed RPC (`POST /_aether/rpc/S/m`), declarative HTTP REST/Webhook routes (`@get|@post|@put|@patch|@delete`), auto OpenAPI 3.1 (`/_aether/openapi.json` + `/_aether/docs`), a JSON body that fills the parameters by name (`{\"title\": \"Tea\"}` for `fn add(title: String)`; a lone `body: String` parameter receives the raw body), sliding-window `@rate_limit N` (429), DB-write-invalidated `@cache N` (X-Orkalio-Cache), and background jobs (`@every`/`@cron`).\n- `view V(p: T) uses [ui, net] { state x: T = init; derived d = expr; on_mount {} on_live [M1, M2] {} on_channel \"room\" (msg: String) {} fn act() uses [net] { optimistic { ... } } render { ... Slot() ... } }` (`E0310` restricts `optimistic` to views; auto-rolls back state on `Err`).\n- `route \"/path/:id\" -> V` (`E0132` param check) | `test \"name\" { assert cond }` (isolated `:memory:` SQLite, auth, env, fs & `net.mock`). Call a service method as `S.method(args)`, in tests too. A failed `assert a == b` reports both values.\n\n- Literal route segments win over parameters. Avoid equivalent paths such as `/items/:id` and `/items/:slug`. `@get`/`@delete` query parameters accept scalars (`String`, `Id`, `Int`, `Float`, `Bool`), unit enums, or `Option<...>` of those; use `@post`/`@put`/`@patch` for models, lists, or payload enums.\n- `test --json` puts output in each case's optional `logs`. `verify --json` checks, tests, then builds. Check the exit status and parse stdout once.\n\n## Backend APIs\n- `db` (`db.read`/`db.write`): `db.all(\"M\")`, `db.find(\"M\", id)->Option<M>`, `db.exists(\"M\", id)->Bool`, `db.search(\"M\", query [, limit, offset])->List<M>`, `db.children(\"Child\", \"fk\", parent_id)->List<Child>`, `db.parent(\"Parent\", fk_id)->Option<Parent>`, `db.where(\"M\", f: v, f_gt|gte|lt|lte|ne|contains|in: ..., order_by: \"col\"|\"-col\", limit: Int, offset: Int)->List<M>`, `db.first(...)`, `db.count(...)`, `db.insert(\"M\", r)->M` (strict), `db.upsert(\"M\", r)->M`, `db.update(\"M\", id, r)->M`, `db.patch(\"M\", id, f: v, ...)->Option<M>`, `db.delete(\"M\", id)->Bool`, `db.delete_where(\"M\", f: v, ...)->Int`, `db.transaction(() => { ... ok(v) })`; optional zero-dep Turso/LibSQL HTTP cloud sync via `AETHER_DB_URL` + `AETHER_DB_TOKEN`.\n- `auth`: `auth.issue_token(id, role)`, `auth.verify_token(tok)`, `auth.hash_password(pwd)`, `auth.verify_password(pwd, hash)`, `auth.hmac_sha256(secret, payload)`, `auth.timing_safe_eq(a, b)` (`uses [secrets]`); `auth.user`, `auth.admin`; `auth.act_as(id, role)` (test-only).\n- REST unwraps outer `Option` (404 for None) and `Result`, and serializes nested `Option<T>` fields as plain JSON values or `null` (matching OpenAPI 3.1). Model constraints apply to copies and writes (400), duplicate unique values return 409. Edge development sessions live for up to 24h on a single isolate and require a fresh sign-in after restarts.\n- `http` (server-only): `http.header(name)->Option<String>`, `http.cookie(name)->Option<String>`, `http.method()`, `http.path()`, `http.ip()`; `http.set_header(k, v)` (test-only).\n- `queue` (`db.read`/`db.write`) & `@worker \"topic\" @retries 3`: `queue.enqueue(topic, payload)->String`, `queue.pending(topic)->Int`, `queue.dead_letters(topic)->Int`, `queue.drain()->Int`, `queue.retry(jobId)->Bool`. Reads need db.read. Other operations need db.write. Use one worker per topic taking zero arguments or one String. @retries sets the total attempt limit (default 3). E0143 invalid topic/signature, E0144 duplicate topic.\n- Enqueue a record ID in the same db.transaction as the record. On a file-backed server, SQLite keeps pending jobs, dead letters and completed counts across restarts. Delivery may repeat. Make effects idempotent. After exhaustion, retry a dead job once per replay by its job ID. GET /_aether/queues reports counts, storage and topics. JSON, :memory: and edge queues are volatile. In tests and edge call queue.drain() explicitly outside transactions.\n- `email` (`uses [net]`): `email.send(to:, subject:, body:, html?:, from?:)->Result<String,String>` (Resend/SendGrid/Postmark/dev mailbox `GET /_aether/mailbox`), `email.sent()`/`last_to()`/`last_subject()` (test-only).\n- `crypto`: `crypto.sha256(s)`, `crypto.base64_encode(s)`, `crypto.base64_decode(s)->Result`, `crypto.uuid()` (pure universal); `crypto.encrypt(s)`/`decrypt(s)->Result` (AES-256-GCM, `uses [secrets]`).\n- `fs` (`fs.read`/`fs.write`, sandboxed): `fs.read_text(p)->Result<String,String>`, `fs.write_text(p, s)->Result<Bool,String>`, `fs.exists(p)->Bool`, `fs.delete(p)->Result<Bool,String>`.\n- `env` (`env`): `env.get(k)->Option<String>`, `env.require(k)->Result<String,String>`, `env.set(k, v)` (test-only).\n- `net` (`net`): `net.get(url [, headers, auth, timeout_ms])`, `net.post(url, body [, headers, auth, timeout_ms])`, `net.mock(pat, status, body)` (test-only).\n- `json`: `json.encode(x)`, `json.decode(\"M\", text)->Result<M, String>`.\n- `realtime` (`uses [net]`, Server/Web/Mobile): `realtime.publish(channel, payload)->Bool`, `realtime.presence(channel)->Int`; WebSocket endpoint `GET /_aether/ws?channel=<name>` + `on_channel \"room\" (msg: String) {}`.\n- `ai` (`uses [ai]`, Server/Edge): `ai.complete(prompt [, system, model, temperature, max_tokens])->Result<String,String>`, `ai.stream(prompt [, channel, on_token, system, model])->Result<String,String>` (live SSE/WS token streaming), `ai.extract(\"Model\", prompt [, system, model, temperature])->Result<Model,String>` (input JSON Schema via `orkalio_schema`, runtime `where` validation), `ai.embed(text [, model])->Result<List<Float>,String>`, `ai.cosine(a, b)->Float` (pure universal), `ai.mock(pattern, response)` (test-only).\n- Media & Observability: `POST /_aether/upload` (raw/JSON/multipart) + `GET /_aether/files/:key` (immutable ETag); automatic `X-Request-Id`, `Server-Timing: app;dur=...`, and `GET /_aether/metrics` (Prometheus text or `?format=json`).\n- Pure universal built-ins (no `uses`): `len`, `uid()`, `now()`, `print`, `floor`, `ceil`, `round`, `min`, `max`, `abs`, `crypto.uuid()`, `crypto.sha256`, `crypto.base64_encode/decode`, `ai.cosine`. Effectful universal namespaces: `time.wait(ms)`/`time.now()`/`time.iso()` (`uses [time]`), `rand.int(a, b)`/`rand.float()`/`rand.bool()`/`rand.uuid()`/`rand.pick(xs)` (`uses [rand]`), `log.info/warn/error` (`uses [log]`).\n\n## UI Primitives & Tokens\nComplete `view` + `render` pattern (methods declare their own `uses [...]`; `state` updates directly; `for`/`if`/`else` work inside `render`; `Heading`/`Subheading`/`Text` accept positional text, while `Badge`/`Banner` take `text:`):\n```orkalio\nview Board uses [ui, net] {\n  state items: List<Item> = []\n  state filter: String = \"All\"\n  state title: String = \"\"\n  state error: String = \"\"\n  derived count = items.len()\n\n  fn reload() uses [net] { items = Items.list(filter) }\n  fn add() uses [net] {\n    match Items.create(title) {\n      Ok(_) => { title = \"\" error = \"\" reload() }\n      Err(msg) => { error = msg }\n    }\n  }\n  on_mount { reload() }\n  on_live [Item] { reload() }\n\n  render {\n    Page(title: \"Board\", lang: \"en\", theme: \"focus\") {\n      Column(gap: 16, width: \"md\") {\n        Heading(\"Board ({count})\")\n        if error != \"\" { Banner(text: error, tone: \"error\") }\n        Row(gap: 8, align: \"end\") {\n          Input(value: bind title, label: \"Title\", placeholder: \"New item\", grow: true, on_submit: add)\n          Select(value: bind filter, label: \"Filter\", options: [\"All\", \"Open\", \"Done\"], on_change: (_) => reload())\n          Button(label: \"Add\", variant: \"primary\", on_click: add)\n        }\n        for item in items {\n          Card(key: item.id, padding: 12) {\n            Row(justify: \"between\", align: \"center\") {\n              Text(item.name)\n              Badge(text: \"Active\", tone: \"success\")\n            }\n          }\n        }\n      }\n    }\n  }\n}\nroute \"/\" -> Board\n```\n- Shared themes use `theme Aurora { primary: \"#55368A\" background: \"#F8F6FC\" font: \"serif\" spacing: 18 radius: 16 motion: \"rise\" duration: 520 }`. Apply with `Page(theme: \"Aurora\")` or `page Home(theme: \"Aurora\")`. Other optional fields are `on_primary`, `text`, `muted`, `surface`, `border`, `font_size` and `title_size`. Colors are #RRGGBB. Wrap the elements to animate in `Motion()`. Explicit component options win. See `context --json` for theme names.\n- For web and desktop use a local bare CSS import, e.g. `import \"./theme.css\"`, and `Heading(\"Hello\", class: \"hero\")`. Built-in elements except Slot accept `class: String`, including conditional strings. Compact lists accept `page Home(class: \"tasks\") { ... }`. CSS is global in first-import order after the base styles. Use local UTF-8 files under the entry directory. No CSS preprocessing or asset copying. Native mobile uses themes and component props.\n- Layout (`width: \"auto|full|sm|md|lg\"`, `grow: Bool`, `radius: \"none|sm|md|lg|full\"`, `tone: \"default|muted|accent|success|warning|danger\"`, `hide_on: \"mobile|desktop\"`): `Page(title, lang?: \"en\", theme: \"focus|store|dark|docs|ocean\")`, `Column`, `Row(align: \"start|center|end|stretch|baseline\", justify: \"start|center|end|between|around|evenly\", compact: \"wrap|stack|keep\")`, `Grid`, `Split`, `Card(variant: \"default|elevated|list|item|product|sidebar\")`, `Divider`, `Slot`\n- Display (20): `CodeBlock(code, lang?, title?, copyable?)`, `Chart(kind: \"bar|line|area\", title?, labels, values, tone?)`, `Accordion(title, open?) { ... }`, `Link(to, label, variant: \"default|muted|button\")`, `Spinner(label, size: \"sm|md|lg\")`, `Avatar(name, src?, size: \"sm|md|lg\", tone?)`, `Table(columns: List<String>, rows: List<List<String>>, empty_text?)`, `Image`, `Price(cents, size: \"sm|md|lg\")`, `SpecRow`, `Heading(text, control_id?)`, `Subheading`, `Text`, `Badge(text, tone: \"neutral|info|accent|success|warning|danger\")`, `Stat(label, value, tone: \"neutral|info|accent|success|warning|danger\")`, `ProgressBar`, `Banner(text, tone: \"info|success|warning|error|danger\")`, `EmptyState`, `Splash`, `Modal`\n- Controls (7): `Input(value: bind s, kind: \"text|password|email|number|search|tel|url|date\", placeholder, label, on_submit)`, `Textarea`, `Select(value: bind s, options: List<String>, label?, on_change?: (v) => ...)`, `Button(label, variant: \"primary|secondary|ghost|danger|nav\", size: \"sm|md|lg\", accessibility_label?, on_click, on_long_press?)`, `Checkbox(checked: bind b, label, on_change?: (b) => ...)`, `Tabs(items: List<String>, active: String, on_change: (tab) => ...)`, `FileUpload(label?, accept?, on_upload: (url) => ..., on_error: (message) => ...)`\n- Animated drawing: `orkalio new animation orbit` then `orkalio verify`. Inside `Canvas(width: 960, height: 540, fps: 30, duration: 8000) { Circle(x: 60 + 840 * progress, y: 270, radius: 40) }` each frame binds `progress` (0..1), `seconds` (Float) and `frame_ms` (Int). Use Rect, Circle, Line, Shape, Shader(kind: \"aurora\"|\"plasma\"|\"ocean\") and Particles(kind: \"snow\"|\"rain\"|\"stars\"|\"sparks\"). Put buttons outside Canvas. Set `paused` or seek with `time` in ms.\n- Inside Canvas, `Shader(field: 0.5 + 0.5 * math.sin(6 * u + seconds), color: \"#161642\", accent: \"#59F6CE\")` mixes two colors. Normalized pixel coordinates u and v start at the top left. Supports numeric variables, + - * /, abs, min, max, math.pi(), math.sin, math.cos, math.sqrt, math.lerp and math.atan2. Preset props kind, speed and intensity cannot be combined with field.\n- `orkalio video app.oki --out clip.mp4` runs trusted local code with one unconditional Canvas or Landscape in the root view. Renders initial state without controls. Optional `--audio track.mp3` uses a local audio track, trimmed or padded with silence to match the drawing and encoded as AAC. Silent by default. Requires Node, FFmpeg with libx264, and `npm install --prefix target/render --no-save @napi-rs/canvas@0.1.100`. Never overwrites existing files.\n- Animation and drawing (11). Wrap UI in `Motion(effect: \"rise\", duration: 520, delay: 0, paused: false) { ... }`. Entries are `fade`, `rise`, `slide`, `pop`, `flip`, `bounce` and `spring`. Cycles are `float`, `drift`, `sway`, `spin`, `breathe` and `twinkle`. Use milliseconds and change `key` to replay. `amount` controls distance, angle or scale percentage. System reduced motion takes priority.\n- `Landscape(sky: \"aurora\", terrain: \"fjord\", wind: 42, paused: false, alt: \"Northern lights\")` is an animated 16:9 scene. Pick sky aurora/night/dawn, terrain fjord/islands/open, wind and intensity 0..100, speed 0..300 percent, seed 0..65535, village Bool. Optional time 0..20000 pins a frame in ms. Omit time for playback. Web and macOS use Canvas, Expo uses a local WebView. No child nodes.\n- `Solid(kind: \"crystal\", speed: 18, particles: 72, paused: false, alt: \"Crystal\")` projects a draggable 3D solid with inertia. Choose `crystal`, `cube`, `diamond` or `torus`. Speed is -180 to 180 degrees per second. Particles range from 0 to 160. Use `Motion(effect: \"flip\", key: screen)` for keyed screen transitions.\n- `Scene(width: 100, height: 100, alt: \"Triangle\") { Shape(path: \"M50 5L95 95H5Z\", fill: \"#65F6D2\") }`. Layers paint in order. Group paths in a Motion inside a Scene to animate them together. Shape accepts a vertical gradient via `end`, `stroke`, `weight` and `opacity` from 0 to 100. Use #RRGGBB or none for colors.\n- Client helpers: `ui.navigate`, `ui.back`, `ui.copy`, `ui.set_token`, `ui.clear_token`, `ui.get_token`, `ui.toast`, `ui.focus`, `ui.celebrate`, `ui.pulse`, `ui.burst`, `storage.get/set/remove`, `device.haptics.impact`, `device.camera.capture`, `device.gps.current`, `device.biometrics.authenticate`, `device.push.request_permission`.\n\nFileUpload picks one document and posts multipart data to `/_aether/upload`. The callback receives a relative server path like `/_aether/files/...`. Both handlers take String. Cancellation calls neither handler. The sample endpoint is public. Use test files up to 5 MiB.\n\n## CLI & MCP\nPrefer relative imports such as `import \"./src/models\"`. Import resolution tries the source file’s own extension first.\nFrom the project root, use `orkalio help --json` for commands, options and examples. Inspect allowed UI properties with `orkalio help ui Button --json`. Project commands take an optional `[file.oki]`. Explicit files override `orkalio.json` and the local `app.oki` fallback. Use `orkalio help build --es` for Spanish help.\n- Create and run with `orkalio new hello`, `cd hello`, `orkalio dev` for apps, `orkalio run` for console projects. One name creates a fullstack app. Choose a template with `orkalio new api catalog` or `orkalio new catalog --template api`.\n- Templates: fullstack (notes), simple (shared list), endpoint (GET /hello and a test), api (REST + SQLite), web (static), mobile (Expo), edge (Fetch handler), worker (local SQLite queue), minimal (one UI file), animation (Canvas to HTML), console (terminal), routines (bounded tasks, try `orkalio new routines demo`), package (library). Use `orkalio new --list --json` for examples and `orkalio new web demo --dry-run --json` to preview files.\n- `orkalio build` uses the optional app manifest `target` (fallback all = server, web and mobile). An explicit file skips manifest defaults. Use `--target` to override the destination. For libraries run `orkalio pkg pack`.\n- Export a single local UI page to a portable `dist/html/index.html` with `orkalio build --target html --minify`. Scripts and CSS are embedded. Use only local drawing or data URLs for images.\n- For a local UI-only page on macOS use `orkalio build --target desktop` then `bash dist/desktop/build.sh`. Services, external modules and multi-page routing require another target.\n- Offline library registry: `orkalio pkg publish utils --registry registry` and `orkalio add utils --registry registry --version 0.1.0`. Dependencies must come from the same registry and are pinned by version and integrity. Verify the entire graph with `orkalio pkg audit --locked` before building.\n- For Expo, build, then run `npm install`, `npm run typecheck` and `npm start` in `dist/mobile`. Use Expo Go for SDK 52. Set `EXPO_PUBLIC_ORKALIO_API_URL` before starting Expo for a physical device or a custom server port. Never put secrets in public variables.\n- Every check is always on: numeric narrowing (an `Int` never takes a `Float`), list and map literals of one type, and callback parameter types. Division of two numbers yields Float. Use floor, ceil or round to choose an Int deliberately. `--strict` (MCP `strict: true`) is still accepted and changes nothing.\n- Modular references: `orkalio spec --core` (language only), `--fullstack` (rules + services + DB + UI views without animation/video/CLI), `--service` (rules + services + backend APIs), or `--ui` (views + UI primitives + themes + animation). MCP `orkalio_spec` accepts `section: \"core\"|\"fullstack\"|\"service\"|\"ui\"|\"full\"` (or `core: true`). Inspect exact prop types & allowed tokens with `orkalio help ui Button --json` or MCP `orkalio_ui`.\n- Inspect with `orkalio context [--json]`, `outline --json` and `check --json`. Review diagnostics before `fix --json` or `fmt --write`, which edit files. Verify with `test --json` and `build --target all|web|server|mobile|edge|console|desktop [--minify]`.\n- Use `orkalio schema --model Note` (MCP `orkalio_schema`), `openapi`, `migrate [--from old.oki] [--dialect sqlite|postgres] [--out path] [--json]` or `orkalio sdk --lang ts|python`.\n- Extend a project with `orkalio generate crud Product --dry-run` (also model, service, view). Run again without --dry-run to add a new file and its import. Check, test, then build with `orkalio verify --minify`.\n- For MCP clients start `orkalio mcp` in a workspace. Use orkalio_examples, orkalio_ui, orkalio_plan, orkalio_new, orkalio_generate and orkalio_verify. Pass es: true to orkalio_examples, orkalio_plan and orkalio_new for Spanish guides and localized mobile and fullstack screens. Pass dir for an existing project, file for single-file tools. Review suggested fixes before calling orkalio_fix.\n- Packages support `add <pkg> --path dir` or `--git url`, `install` and `pkg audit|pack`. Use `orkalio pkg audit --locked --json` or `orkalio_pkg_audit` with `locked: true` to check installed direct dependencies against orkalio.lock without rewriting it. Other tools include `doctor`, `bench`, `deploy` (local files), `lsp` and `mcp` (23 tools). Preview package contents without writing with `orkalio pkg pack --dry-run --json` or `orkalio_pkg_preview`.\n";
}
function orkalio_icon() {
return "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20role%3D%22img%22%20aria-label%3D%22Orkalio%22%3E%0A%3Ccircle%20cx%3D%22126%22%20cy%3D%22129%22%20r%3D%22115%22%20fill%3D%22%2365F6D2%22%2F%3E%0A%3Cpath%20stroke-linejoin%3D%22round%22%20stroke%3D%22%2365F6D2%22%20stroke-width%3D%226%22%20paint-order%3D%22stroke%22%20fill%3D%22%23041431%22%20d%3D%22M46%20203C47%20178%2056%20138%2089%20106C94%2082%2084%2059%2059%2044C55%2041%2056%2038%2061%2038C86%2036%20116%2046%20138%2074C175%2058%20223%2052%20245%2065C251%2069%20253%2074%20249%2080C239%2098%20209%20119%20175%20130C132%20143%2082%20152%2059%20205C65%20213%2066%20227%2059%20243C49%20237%2042%20228%2040%20219C29%20223%2017%20221%205%20216C17%20205%2032%20201%2046%20203Z%22%2F%3E%0A%3Cpath%20fill%3D%22%23FFFDF6%22%20d%3D%22M72%20176C88%20134%20126%20128%20163%20115C181%2091%20207%2081%20246%2075C223%20104%20197%20117%20168%20126C146%20133%20101%20142%2072%20176Z%22%2F%3E%0A%3Cpath%20fill%3D%22%23FFFDF6%22%20d%3D%22M156%2089C167%2076%20190%2068%20208%2070C195%2084%20176%2094%20156%2089Z%22%2F%3E%0A%3Cpath%20fill%3D%22%23041431%22%20d%3D%22M162%20105C173%20100%20178%20108%20174%20118C162%20150%20136%20174%20112%20180C108%20181%20104%20179%20105%20173C110%20144%20140%20114%20162%20105Z%22%2F%3E%0A%3C%2Fsvg%3E%0A";
}
function start_commands() {
return "orkalio new notes\ncd notes\norkalio dev";
}
function first_app_es() {
return DocSection({ id: "sec-overview", slug: "overview", num: "01", title: "Tu primera app", eyebrow: "PRIMEROS PASOS", lead: "Crea una app de notas con API, web y móvil. Su código vive en archivos .oki y se comparte entre las tres plataformas.", snippet_title: "1. Ejecuta en tu terminal", snippet_lang: "sh", snippet_code: "orkalio new notas --es\ncd notas\norkalio dev", callout: "Necesitas Orkalio y Bun o Node.js con SQLite. Comprueba tu instalación con orkalio doctor.", highlights: ["Abre http://localhost:3000 y crea una nota.", "En src/views.oki, cambia el texto del primer Heading a Mis notas y guarda."] });
}
function all_sections() {
return [DocSection({ id: "sec-overview", slug: "overview", num: "01", title: "Your first app", eyebrow: "GET STARTED", lead: "Build a notes app with a working API. Save a note, then change the screen and watch it update.", snippet_title: "1. Run in your terminal", snippet_lang: "sh", snippet_code: start_commands(), callout: "You need Orkalio and either Bun or Node.js. Check your setup with orkalio doctor.", highlights: ["Open http://localhost:3000 and create a note.", "In src/views.oki, change the heading to My notes and save."] }), DocSection({ id: "sec-store", slug: "store", num: "02", title: "Build an API", eyebrow: "WALKTHROUGH", lead: "Create a SQLite store, generate a product resource and request the list of products from a second terminal.", snippet_title: "1. Run in a fresh workspace", snippet_lang: "sh", snippet_code: "orkalio new api shop\ncd shop\norkalio generate crud Product --dry-run\norkalio generate crud Product\norkalio verify --minify\norkalio dev", callout: "Review the proposed source and import in the dry run. The next command writes the changes. Choose a new project folder.", highlights: ["2. Expect four passing tests. Inspect src/product.oki and its import in app.oki.", "3. Visit http://localhost:3000/_orkalio/docs. The sample routes are public. Add access control before sharing the API."] }), DocSection({ id: "sec-syntax", slug: "syntax", num: "03", title: "Language basics", eyebrow: "03 · CORE LANGUAGE", lead: "One canonical syntax built for local reasoning: immutable by default, zero function coloring (no async/await), no null/undefined, exhaustive match, raw strings, map literals, inclusive ranges, and a unified snake_case standard library.", snippet_title: "syntax.oki · Enums, pattern matching, ranges and maps", snippet_lang: "oki", snippet_code: "enum OrderStatus { Pending, Paid, Cancelled(String) }\n\nfn describe(s: OrderStatus) -> String {\n  match s {\n    OrderStatus.Pending => \"Waiting for payment\"\n    OrderStatus.Paid => \"Confirmed\"\n    OrderStatus.Cancelled(reason) => \"Cancelled: {reason}\"\n  }\n}\n\nfn summarize(nums: List<Int>) -> Map<String, Int> {\n  let raw_json = r#\"{\"ok\": true, \"mode\": \"raw\"}\"#\n  let mut acc = 0\n  for n in 1..=5 { acc += n }\n  let unique_sum = nums.unique().sum()\n  { \"range_sum\": acc, \"unique_sum\": unique_sum, \"len\": raw_json.len() }\n}\n\ntest \"describe an order\" {\n  assert describe(OrderStatus.Paid) == \"Confirmed\"\n}", callout: "Zero function coloring: never write `async` or `await`. The compiler computes transitive async graphs automatically and rejects async calls inside `derived`, `render`, and `db.transaction` (E0304-E0306).", highlights: ["let (immutable, E0115 on mutation) vs let mut — const/var/===/::/null auto-healed by orkalio fix", "Option<T> (some(x)/None) & Result<T, E> (ok(x)/err(e)) with exhaustive match (E0120), if let, ? and .ok_or()", "Raw strings r\"...\" / r#\"...\"#, map literals { \"k\": v } / {:}, ranges 0..n & 0..=n, while/break/continue", "Unified snake_case stdlib: .is_empty, .first, .last, .find (Option), .reduce, .flat_map, .sum, .unique, .parse_int, .unwrap_or"] }), DocSection({ id: "sec-models", slug: "models", num: "04", title: "Models & SQLite", eyebrow: "04 · RELATIONAL DATA LAYER", lead: "Every model compiles into its own typed SQLite WAL table with automatic schema evolution, declarative @index / @unique constraints, @ref Foreign Keys enforced on both SQLite and JSON fallback, rich parameterized queries, and ACID transactions.", snippet_title: "models.oki · @ref(Model, cascade|restrict|set_null), @unique, @index, db.patch & ACID tx", snippet_lang: "oki", snippet_code: "model Product {\n  id: String\n  @unique slug: String\n  @index category: String = \"General\"\n  price_cents: Int where price_cents > 0\n  stock: Int = 0\n}\n\nmodel Review {\n  id: String\n  @ref(Product, cascade) @index product_id: String\n  rating: Int where rating >= 1 && rating <= 5\n  comment: String = \"\"\n}\n\nservice Inventory {\n  fn buy(product_id: String, qty: Int) -> Result<Product, String> uses [db.read, db.write] {\n    db.transaction(() => {\n      let p = db.find(\"Product\", product_id).ok_or(\"Product not found\")?\n      if qty < 1 { return err(\"Quantity must be positive\") }\n      if p.stock < qty { return err(\"Out of stock\") }\n      let next = db.patch(\"Product\", product_id, stock: p.stock - qty).ok_or(\"Update failed\")?\n      ok(next)\n    })\n  }\n}", callout: "Relational integrity everywhere: `@ref(Target[, restrict|cascade|set_null])` emits `REFERENCES` with `PRAGMA foreign_keys = ON` in SQLite AND mirrors identical cascade/restrict/set_null rules in the JSON fallback store.", highlights: ["Queries: db.all, db.find (Option), db.exists (Bool), db.where / db.first / db.count", "Typed SQL filters: exact, _gt, _gte, _lt, _lte, _ne, _contains, _in + order_by, limit, offset", "Mutations: db.insert (strict), db.upsert, db.update, partial db.patch, db.delete, db.delete_where", "ACID db.transaction(() => { ... }): BEGIN IMMEDIATE + nested SAVEPOINTs, rolls back on Err or ?"] }), DocSection({ id: "sec-api", slug: "api", num: "05", title: "APIs & scheduled jobs", eyebrow: "05 · PRODUCTION API ENGINE", lead: "Use annotations to expose an HTTP endpoint, handle a webhook or schedule a task — with automatic OpenAPI 3.1.0, interactive /_aether/docs, @cache, @rate_limit, Gzip, and ETag 304.", snippet_title: "api.oki · GET /hello, a catalog and scheduled jobs", snippet_lang: "oki", snippet_code: "service Saludos {\n  @get \"/hello\"\n  fn saludar() -> String {\n    \"Hello, world!\"\n  }\n}\n\ntest \"devuelve el saludo\" {\n  assert Saludos.saludar() == \"Hello, world!\"\n}\n\nmodel Product {\n  id: String\n  @index category: String\n  price_cents: Int\n}\n\nservice Catalog {\n  @get \"/api/products\"\n  @cache 30\n  @rate_limit 120\n  fn list(category: String) -> Result<List<Product>, String> uses [db.read] {\n    ok(db.where(\"Product\", category: category, order_by: \"-price_cents\", limit: 50))\n  }\n\n  @every 60\n  fn heartbeat() uses [db.read, log] { log.info(\"Alive\") }\n\n  @cron \"0 9 * * *\"\n  fn daily_summary() uses [db.read, log] { log.info(\"Daily report sent\") }\n}", callout: "Every Orkalio server automatically serves pre-gzipped `GET /_aether/openapi.json` (ETag 304), zero-dep interactive `GET /_aether/docs`, `GET /_aether/health`, security headers (`nosniff`, `DENY`), and optional `AETHER_LOG=json`.", highlights: ["Save the sample as api.oki, run orkalio dev api.oki and open http://localhost:3000/hello. GET returns the greeting as a JSON string.", "@get, @post, @put, @patch, @delete with :params, query strings, raw body: String & decoded JSON models", "@cache N caches GET responses (X-Aether-Cache: HIT|MISS) and auto-invalidates on any DB write", "@rate_limit N enforces per-IP 60s sliding windows (429 + Retry-After + X-RateLimit-* headers)", "@every N and 5-field @cron \"m h dom mon dow\" validated at compile time (E0102, E0139, E0301)"] }), DocSection({ id: "sec-effects", slug: "effects", num: "06", title: "Effects & permissions", eyebrow: "06 · CAPABILITY SECURITY & INTEROP", lead: "Every side effect is explicit in `uses [...]`. The compiler enforces strict Server/Web/Mobile security boundaries at compile time and strips server-only code from client bundles automatically.", snippet_title: "interop.oki · Service permissions, accounts and external data", snippet_lang: "oki", snippet_code: "model User {\n  id: String\n  @unique email: String\n  pass_hash: String\n  role: String\n}\n\nmodel Rate {\n  id: String\n  amount: Float\n}\n\nservice Accounts {\n  fn register(email: String, pass: String) -> Result<String, String> uses [db.write, secrets] {\n    let hash = auth.hash_password(pass) // scryptSync + random salt\n    db.insert(\"User\", User(id: uid(), email: email, pass_hash: hash, role: \"user\"))\n    ok(auth.issue_token(email, \"user\"))\n  }\n\n  fn sync_rates() -> Result<Rate, String> uses [env, net, fs.write] {\n    let key = env.require(\"RATES_API_KEY\")?\n    let body = net.get(\"https://api.example.com/rate\", headers: { \"Authorization\": \"Bearer {key}\" })?\n    fs.write_text(\"rates.json\", body)? // strictly sandboxed in .aether-data/files/\n    json.decode(\"Rate\", body)\n  }\n}", callout: "Forgetting any capability triggers `E0201` with a deterministic autofix (`orkalio fix`). Server effects inside `view` raise `E0301`; client effects inside `service` raise `E0302`.", highlights: ["Server-only: db.read, db.write, fs.read, fs.write, env, secrets, auth.user (401), auth.admin (403)", "Client-only: ui, storage.local | Mobile-only: device.camera/gps/haptics/push/biometrics", "Universal: net (blocked & mockable via net.mock in tests), time, rand, log", "Server http.* helpers: http.header(name)->Option, http.method(), http.path(), http.ip()"] }), DocSection({ id: "sec-ui", slug: "ui", num: "07", title: "Web & mobile UI", eyebrow: "07 · REACTIVE WEB + EXPO MOBILE", lead: "Use orkalio help ui Button to check property names. Write UI once in `view` with 46 compile-time-checked primitives (including native syntax-highlighted `CodeBlock` and `ui.copy`), typed layout tokens, stateful components with `Slot()`, SPA/Mobile Router, real-time `on_live` SSE, and first-class React Native / Expo output.", snippet_title: "ui.oki · Theme docs, Slot(), on_live SSE, Tabs, Table, CodeBlock & Mobile device.*", snippet_lang: "oki", snippet_code: "model Order {\n  id: String\n}\n\nservice Orders {\n  fn list() -> Result<List<Order>, String> uses [db.read] {\n    ok(db.all(\"Order\"))\n  }\n}\n\nview DocsCard(title: String) uses [ui] {\n  render {\n    Card(padding: 18, radius: \"lg\") {\n      Column(gap: 10) {\n        Subheading(title)\n        Slot()\n      }\n    }\n  }\n}\n\nview OpsBoard() uses [ui, net, device.haptics] {\n  state tab: String = \"Overview\"\n  state orders: List<Order> = []\n  on_mount { reload() }\n  on_live [Order] { reload() } // Transaction-safe GET /_aether/events SSE\n\n  fn reload() uses [net] {\n    match Orders.list() { Ok(xs) => { orders = xs } Err(_) => {} }\n  }\n  fn copy_cmd() uses [ui, device.haptics] {\n    device.haptics.impact(\"medium\")\n    ui.copy(\"orkalio dev\")\n    ui.toast(\"Copied CLI command!\")\n  }\n\n  render {\n    Page(title: \"Operations\", theme: \"docs\") {\n      Column(gap: 16, width: \"lg\") {\n        Tabs(items: [\"Overview\", \"Orders\"], active: tab, on_change: (t) => { tab = t })\n        CodeBlock(title: \"terminal\", lang: \"sh\", code: \"orkalio dev\")\n        DocsCard(title: tab) {\n          Text(\"Orders: {orders.len()}\")\n        }\n        Button(label: \"Copy & Haptic Ping\", on_click: copy_cmd)\n      }\n    }\n  }\n}\nroute \"/\" -> OpsBoard", callout: "Every UI tag, prop, route param (`E0132`), and layout token (`width`, `grow`, `radius`, `tone`, `hide_on` -> `E0137`) is statically verified with did-you-mean autofixes. Mobile builds auto-generate `App.tsx`, `package.json`, and `app.json`.", highlights: ["Layout (8): Page (focus|store|dark|docs), Column, Row, Grid, Split, Card, Divider, Slot", "Display (20): Chart, Accordion, CodeBlock, Heading, Subheading, Text, Badge, Stat, ProgressBar, Banner, EmptyState, Image, Price, SpecRow, Link, Spinner, Avatar, Table, Splash, Modal", "Canvas (6) computes drawing layers per frame. Start with orkalio new animation moon and export a local page with orkalio verify.", "Motion (5) includes Motion, Scene, Shape, Solid and Landscape. Try examples/norte/app.oki.", "Controls (7): FileUpload, Input(kind:), Textarea, Select, Button, Checkbox, Tabs", "Client/Mobile runtime: ui.copy/toast/navigate/back/celebrate/pulse/burst, storage.*, device.*"] }), DocSection({ id: "sec-agents", slug: "agents", num: "08", title: "AI agents & MCP", eyebrow: "08 · AUTOMATION", lead: "Give an agent the language rules, a project summary and machine-readable feedback for each edit.", snippet_title: "From the project folder", snippet_lang: "sh", snippet_code: "orkalio help --json\norkalio spec\norkalio context --json\norkalio check --json\norkalio test --json", callout: "Use orkalio mcp for tools over stdio. The table below comes from the server’s tools/list response.", highlights: ["orkalio_context reports files, routes, services, views and diagnostics.", "Review the proposed changes before running orkalio fix. It edits source files.", "Use orkalio_schema to export a model and the types it references.", "Use orkalio_migrate with a previous entry to check an incremental migration."] }), DocSection({ id: "sec-cli", slug: "cli", num: "09", title: "Commands & errors", eyebrow: "09 · COMMAND LINE", lead: "Start in the folder with orkalio.json. Orkalio reads its entry file. Without a manifest it looks for app.oki. Pass a file explicitly to use a different one.", snippet_title: "Check, test and build your app", snippet_lang: "sh", snippet_code: "orkalio verify --minify\norkalio help generate", callout: "Try orkalio help --es for Spanish help, or add --help to any command for an example.", highlights: ["orkalio dev starts the app. Use orkalio dev --port 4000 if port 3000 is busy.", "orkalio build uses the project target. Without one it builds web, server and mobile. Use --target to override it.", "orkalio test prints each test by name. Add --json for automation.", "orkalio help ui Button lists the property names you can use on a button."] }), DocSection({ id: "sec-releases", slug: "releases", num: "10", title: "Release history", eyebrow: "10 · CHANGELOG", lead: "Review changes to the language, compiler and runtimes by release.", snippet_title: "Check your installed compiler", snippet_lang: "sh", snippet_code: "orkalio --version\norkalio doctor\norkalio help", callout: "This is the development reference. Check the help from your installed binary before using new options.", highlights: ["Use .oki for new projects. The compiler also recognizes .toco and .ae files.", "To measure your project on this machine, run orkalio bench in its folder."] }), DocSection({ id: "sec-packages", slug: "packages", num: "11", title: "Packages & migrations", eyebrow: "11 · SHARING CODE", lead: "Create a local package, add it to a notes app, then generate SQL from the app’s models.", snippet_title: "Run in an empty folder", snippet_lang: "sh", snippet_code: "orkalio new package utils\norkalio new notes\ncd notes\norkalio add utils --path ../utils\norkalio pkg audit\norkalio check\norkalio migrate --out migrations/", callout: "The package template exports slugify and clamp from src/lib.oki. Add import \"utils\" to app.oki to use both functions.", highlights: ["The default package declares no capabilities. E0309 flags a use outside its declared permissions.", "orkalio install restores dependencies from the manifest and orkalio.lock.", "orkalio pkg pack creates an archive. Run it inside the package folder.", "Use orkalio migrate --from old.oki --json for a change plan. Review any blockers before applying SQL."] }), DocSection({ id: "sec-playground", slug: "playground", num: "12", title: "Playground", eyebrow: "12 · INTERACTIVE COMPILER", lead: "Try a sample or paste your own Orkalio code. The compiler checks your source without running the app.", snippet_title: "v1_features.oki · optimistic { ... }, on_channel WebSockets, realtime.* & --target edge", snippet_lang: "oki", snippet_code: "service Chat {\n  @post \"/api/chat\"\n  fn send(room: String, text: String) -> Result<Bool, String> uses [net] {\n    ok(realtime.publish(room, text))\n  }\n}\n\nview LiveRoom() uses [ui, net] {\n  state msgs: List<String> = []\n  state draft: String = \"\"\n\n  on_channel \"lobby\" (msg: String) { msgs.push(msg) }\n\n  fn post() uses [ui, net] {\n    let text = draft\n    let res = optimistic {\n      msgs.push(text)\n      draft = \"\"\n      Chat.send(\"lobby\", text)\n    }\n    match res {\n      Ok(_) => {}\n      Err(e) => { ui.toast(e) } // Auto-rolled back `msgs` & `draft` on Err!\n    }\n  }\n\n  render {\n    Page(title: \"Live Room\", theme: \"docs\") {\n      Column(gap: 10) {\n        Input(value: bind draft, placeholder: \"Say hi...\", on_submit: post)\n        for m in msgs { Text(m) }\n      }\n    }\n  }\n}", callout: "Compile any Orkalio service to Cloudflare Workers / Deno Deploy / Vercel Edge with `orkalio build app.oki --target edge --out dist --minify` (0 `node:*` imports!), pack VS Code `.vsix` via `bash scripts/pack-vsix.sh`, or install globally via `bash install.sh`.", highlights: ["optimistic { ... } updates local state while waiting for a result and rolls back changes on Err.", "Bidirectional RFC 6455 WebSockets on Node 24 & native Bun.serve on Bun (/_aether/ws + realtime.* + on_channel)", "Web-Standard Edge Worker target (--target edge -> worker.mjs + wrangler.toml, 0 node:* imports)", "The playground invokes the compiler through an Orkalio extern function."] })];
}
function playground_preset(name) {
{
const __m_84992 = name;
if (__m_84992 === "WebSocket Chat") {
return "service Chat {\n  @post \"/api/chat\"\n  fn send(room: String, msg: String) -> Result<Bool, String> uses [net] {\n    ok(realtime.publish(room, msg))\n  }\n}\n\nview Lobby() uses [ui, net] {\n  state feed: List<String> = []\n  on_channel \"lobby\" (msg: String) { feed.push(msg) }\n  render { Page(title: \"Chat\") { for m in feed { Text(m) } } }\n}\nroute \"/\" -> Lobby";
}
else if (__m_84992 === "AI Extract") {
return "model Ticket {\n  id: String\n  title: String\n  severity: Int where severity >= 1 && severity <= 5\n  urgent: Bool = false\n}\n\nservice TriageAI {\n  @post \"/api/triage\"\n  @rate_limit 30\n  fn triage(raw: String) -> Result<Ticket, String> uses [ai] {\n    ai.extract(\"Ticket\", raw, system: \"Classify incident severity 1-5\", model: \"gpt-4o-mini\")\n  }\n}\n\ntest \"deterministic offline AI extraction\" {\n  ai.mock(\"outage\", r#\"{\"id\":\"t1\",\"title\":\"DB Failover\",\"severity\":5}\"#)\n  let t = TriageAI.triage(\"Production DB outage!\").unwrap()\n  assert t.severity == 5\n  assert ai.cosine([1.0, 0.0], [1.0, 0.0]) == 1.0\n}";
}
else if (__m_84992 === "FK + Optimistic") {
return "model Project {\n  id: String\n  @unique slug: String\n  name: String\n}\n\nmodel Issue {\n  id: String\n  @ref(Project, cascade) @index project_id: String\n  title: String\n  done: Bool = false\n}\n\nservice Tracker {\n  @get \"/api/projects/:id/issues\"\n  @cache 30\n  fn issues(id: String) -> Result<List<Issue>, String> uses [db.read] {\n    ok(db.children(\"Issue\", \"project_id\", id))\n  }\n}";
}
else if (true) {
return "model Task {\n  id: String\n  @index title: String where len(title) >= 1\n  done: Bool = false\n}\n\nservice Tasks {\n  @get \"/api/tasks\"\n  @cache 30\n  @rate_limit 120\n  fn list() -> Result<List<Task>, String> uses [db.read] {\n    ok(db.all(\"Task\"))\n  }\n\n  @post \"/api/tasks\"\n  fn create(title: String) -> Result<Task, String> uses [db.write] {\n    let t = Task(id: uid(), title: title.trim(), done: false)\n    db.insert(\"Task\", t)\n    ok(t)\n  }\n}";
}
else { throw new Error("Non-exhaustive match"); }
}
}
function all_benchmarks() {
return [BenchmarkItem({ id: "b-web-js", asset: "web/app.js", before_label: "191.5 KB", after_label: "116.3 KB (-39.3%)", wire_label: "22.5 KB gzip", savings_pct: 88 }), BenchmarkItem({ id: "b-web-css", asset: "web/styles.css", before_label: "28.5 KB", after_label: "24.0 KB (-15.7%)", wire_label: "5.5 KB gzip", savings_pct: 81 }), BenchmarkItem({ id: "b-openapi", asset: "/_aether/openapi.json", before_label: "9.4 KB raw", after_label: "Pre-gzip + ETag", wire_label: "1.6 KB gzip (304)", savings_pct: 83 }), BenchmarkItem({ id: "b-mobile", asset: "mobile/App.tsx", before_label: "161.5 KB", after_label: "133.0 KB (-17.6%)", wire_label: "Tree-shaken TSX", savings_pct: 18 }), BenchmarkItem({ id: "b-server", asset: "server/server.mjs", before_label: "143.4 KB", after_label: "128.4 KB (-10.5%)", wire_label: "Zero-npm ESM", savings_pct: 11 })];
}
function starter_commands(spanish) {
return [CliCommand({ id: "fullstack", cmd: "src/views.oki", example: "orkalio new fullstack demo", summary: (() => { if (spanish) {
return "App de notas con API y SQLite";
} else {
return "Notes app with an API and SQLite";
} })() }), CliCommand({ id: "simple", cmd: "app.oki", example: "orkalio new simple demo", summary: (() => { if (spanish) {
return "Tareas compartidas, API y SQLite en un archivo";
} else {
return "One file for a shared task list, API and SQLite";
} })() }), CliCommand({ id: "endpoint", cmd: "app.oki", example: "orkalio new endpoint demo", summary: (() => { if (spanish) {
return "Hello, world! en GET /hello con una prueba";
} else {
return "Hello, world! at GET /hello with a test";
} })() }), CliCommand({ id: "api", cmd: "src/services.oki", example: "orkalio new api demo", summary: (() => { if (spanish) {
return "API REST con SQLite y OpenAPI";
} else {
return "REST API with SQLite and OpenAPI";
} })() }), CliCommand({ id: "web", cmd: "app.oki", example: "orkalio new web demo", summary: (() => { if (spanish) {
return "Web estática con lista de tareas local";
} else {
return "Static site with a local checklist";
} })() }), CliCommand({ id: "mobile", cmd: "app.oki", example: "orkalio new mobile demo", summary: (() => { if (spanish) {
return "App Expo sin conexión con respuesta háptica";
} else {
return "Offline Expo app with haptics";
} })() }), CliCommand({ id: "edge", cmd: "app.oki", example: "orkalio new edge demo", summary: (() => { if (spanish) {
return "Worker HTTP sin estado con fetch";
} else {
return "Stateless HTTP worker using fetch";
} })() }), CliCommand({ id: "worker", cmd: "app.oki", example: "orkalio new worker demo", summary: (() => { if (spanish) {
return "Tareas en segundo plano con cola local de SQLite";
} else {
return "Background jobs with a local SQLite queue";
} })() }), CliCommand({ id: "minimal", cmd: "app.oki", example: "orkalio new minimal demo", summary: (() => { if (spanish) {
return "Un archivo para aprender Orkalio";
} else {
return "One file to learn Orkalio";
} })() }), CliCommand({ id: "animation", cmd: "app.oki", example: "orkalio new animation demo", summary: (() => { if (spanish) {
return "Animación en un archivo HTML portátil";
} else {
return "Animated canvas with a portable HTML file";
} })() }), CliCommand({ id: "console", cmd: "app.oki", example: "orkalio new console demo", summary: (() => { if (spanish) {
return "Hello, world! en la terminal";
} else {
return "Hello, world! in the terminal";
} })() }), CliCommand({ id: "routines", cmd: "app.oki", example: "orkalio new routines demo", summary: (() => { if (spanish) {
return "Tareas concurrentes con un plazo compartido";
} else {
return "Concurrent tasks with a shared deadline";
} })() }), CliCommand({ id: "package", cmd: "src/lib.oki", example: "orkalio new package demo", summary: (() => { if (spanish) {
return "Biblioteca reutilizable con pruebas";
} else {
return "Reusable library with tests";
} })() })];
}
function all_cli_commands(spanish) {
return [CliCommand({ id: "new", cmd: "orkalio new", example: "orkalio new api catalog", summary: (() => { if (spanish) {
return "Crea una app o un paquete";
} else {
return "Create an app or package";
} })() }), CliCommand({ id: "run", cmd: "orkalio run", example: "orkalio run hola.oki", summary: (() => { if (spanish) {
return "Ejecuta un programa de consola o inicia el servidor de la app";
} else {
return "Run a console program or start the app server";
} })() }), CliCommand({ id: "dev", cmd: "orkalio dev", example: "orkalio dev --port 4000", summary: (() => { if (spanish) {
return "Inicia el servidor local con recarga automática";
} else {
return "Start a local server with live reload";
} })() }), CliCommand({ id: "check", cmd: "orkalio check", example: "orkalio check", summary: (() => { if (spanish) {
return "Busca errores sin ejecutar la app";
} else {
return "Find errors without running the app";
} })() }), CliCommand({ id: "test", cmd: "orkalio test", example: "orkalio test", summary: (() => { if (spanish) {
return "Ejecuta las pruebas del proyecto";
} else {
return "Run the tests in your code";
} })() }), CliCommand({ id: "build", cmd: "orkalio build", example: "orkalio build --target web", summary: (() => { if (spanish) {
return "Compila la app en dist/";
} else {
return "Compile your app into dist/";
} })() }), CliCommand({ id: "video", cmd: "orkalio video", example: "orkalio video app.oki --out clip.mp4", summary: (() => { if (spanish) {
return "Graba un Canvas o Landscape en MP4";
} else {
return "Render one Canvas or Landscape to MP4";
} })() }), CliCommand({ id: "verify", cmd: "orkalio verify", example: "orkalio verify --minify", summary: (() => { if (spanish) {
return "Verifica, prueba y compila el proyecto";
} else {
return "Check, test and build a project";
} })() }), CliCommand({ id: "doctor", cmd: "orkalio doctor", example: "orkalio doctor", summary: (() => { if (spanish) {
return "Comprueba si tienes Bun o Node";
} else {
return "Check local runtimes";
} })() }), CliCommand({ id: "generate", cmd: "orkalio generate", example: "orkalio generate crud Product --dry-run", summary: (() => { if (spanish) {
return "Agrega un modelo, servicio, vista o CRUD";
} else {
return "Add a model, service, view or CRUD module";
} })() }), CliCommand({ id: "fmt", cmd: "orkalio fmt", example: "orkalio fmt --check", summary: (() => { if (spanish) {
return "Muestra el formato o guárdalo con -w";
} else {
return "Preview formatting or write it with -w";
} })() }), CliCommand({ id: "fix", cmd: "orkalio fix", example: "orkalio fix app.oki", summary: (() => { if (spanish) {
return "Aplica correcciones en el archivo";
} else {
return "Apply compiler fixes in place";
} })() }), CliCommand({ id: "outline", cmd: "orkalio outline", example: "orkalio outline", summary: (() => { if (spanish) {
return "Lista las definiciones del proyecto";
} else {
return "List what the project defines";
} })() }), CliCommand({ id: "bench", cmd: "orkalio bench", example: "orkalio bench --iterations 5", summary: (() => { if (spanish) {
return "Mide tiempos y tamaños";
} else {
return "Measure compile time and output sizes";
} })() }), CliCommand({ id: "openapi", cmd: "orkalio openapi", example: "orkalio openapi --out openapi.json", summary: (() => { if (spanish) {
return "Exporta la API en formato OpenAPI";
} else {
return "Export the HTTP API as OpenAPI";
} })() }), CliCommand({ id: "schema", cmd: "orkalio schema", example: "orkalio schema --model Note", summary: (() => { if (spanish) {
return "Exporta un modelo o enum como JSON Schema";
} else {
return "Export a model or enum as JSON Schema";
} })() }), CliCommand({ id: "migrate", cmd: "orkalio migrate", example: "orkalio migrate --from old.oki --json", summary: (() => { if (spanish) {
return "Genera SQL o compara dos versiones";
} else {
return "Generate SQL or compare two versions";
} })() }), CliCommand({ id: "sdk", cmd: "orkalio sdk", example: "orkalio sdk --lang python --out sdk", summary: (() => { if (spanish) {
return "Genera un cliente tipado";
} else {
return "Generate a typed client";
} })() }), CliCommand({ id: "deploy", cmd: "orkalio deploy", example: "orkalio deploy --out deploy", summary: (() => { if (spanish) {
return "Genera archivos de despliegue locales";
} else {
return "Generate deployment files locally";
} })() }), CliCommand({ id: "add", cmd: "orkalio add", example: "orkalio add utils --path ../utils", summary: (() => { if (spanish) {
return "Agrega una dependencia desde una carpeta, Git o un registro local";
} else {
return "Add a dependency from a folder, Git or a local registry";
} })() }), CliCommand({ id: "install", cmd: "orkalio install", example: "orkalio install", summary: (() => { if (spanish) {
return "Instala las dependencias del proyecto";
} else {
return "Restore project dependencies";
} })() }), CliCommand({ id: "pkg audit", cmd: "orkalio pkg audit", example: "orkalio pkg audit --json", summary: (() => { if (spanish) {
return "Revisa permisos e integridad de las dependencias";
} else {
return "Check dependency permissions and integrity";
} })() }), CliCommand({ id: "pkg publish", cmd: "orkalio pkg publish", example: "orkalio pkg publish utils --registry ./registry", summary: (() => { if (spanish) {
return "Guarda una versión en un registro local";
} else {
return "Save a version to a local registry";
} })() }), CliCommand({ id: "pkg pack", cmd: "orkalio pkg pack", example: "orkalio pkg pack --dry-run", summary: (() => { if (spanish) {
return "Empaqueta la biblioteca";
} else {
return "Create a package archive";
} })() }), CliCommand({ id: "spec", cmd: "orkalio spec", example: "orkalio spec --fullstack", summary: (() => { if (spanish) {
return "Consulta la referencia del lenguaje";
} else {
return "Read the language reference";
} })() }), CliCommand({ id: "context", cmd: "orkalio context", example: "orkalio context --json", summary: (() => { if (spanish) {
return "Resume el proyecto para un agente";
} else {
return "Summarize the project for an agent";
} })() }), CliCommand({ id: "lsp", cmd: "orkalio lsp", example: "orkalio lsp", summary: (() => { if (spanish) {
return "Inicia el servidor del editor por stdio";
} else {
return "Start the editor server over stdio";
} })() }), CliCommand({ id: "mcp", cmd: "orkalio mcp", example: "orkalio mcp", summary: (() => { if (spanish) {
return "Inicia el servidor MCP por stdio";
} else {
return "Start the MCP server over stdio";
} })() })];
}
function all_mcp_tools() {
return [McpToolEntry({ id: "orkalio_spec", name: "orkalio_spec", summary: "Read the Orkalio language rules and the CLI and MCP workflow for agents. Pass section ('core', 'fullstack', 'service', 'ui', or 'full') or core: true for a smaller slice." }), McpToolEntry({ id: "orkalio_check", name: "orkalio_check", summary: "Check types, effects and server/client boundaries. Return diagnostics and suggested_fixes." }), McpToolEntry({ id: "orkalio_fix", name: "orkalio_fix", summary: "Automatically apply all deterministic compiler suggested_fixes in place across the project." }), McpToolEntry({ id: "orkalio_outline", name: "orkalio_outline", summary: "Return a compact multi-file semantic outline (models, enums, services, views, routes, functions, line ranges)." }), McpToolEntry({ id: "orkalio_test", name: "orkalio_test", summary: "Run inline tests with an isolated SQLite in-memory database." }), McpToolEntry({ id: "orkalio_build", name: "orkalio_build", summary: "Compile the project using its manifest target by default. Choose either dir or file." }), McpToolEntry({ id: "orkalio_verify", name: "orkalio_verify", summary: "Check and run tests before building. Libraries skip build unless target is explicit." }), McpToolEntry({ id: "orkalio_examples", name: "orkalio_examples", summary: "List the starter catalog or read a complete example with template. Does not create files." }), McpToolEntry({ id: "orkalio_ui", name: "orkalio_ui", summary: "List built-in UI components or inspect the accepted properties of a component." }), McpToolEntry({ id: "orkalio_new", name: "orkalio_new", summary: "Create a starter in an empty project folder. Set dry_run=true to preview." }), McpToolEntry({ id: "orkalio_generate", name: "orkalio_generate", summary: "Add one checked module and its import. CRUD creates public REST example routes. Set dry_run=true to preview." }), McpToolEntry({ id: "orkalio_plan", name: "orkalio_plan", summary: "Preview without writing. Provide a project name and optional template, or kind and a module name for an existing project." }), McpToolEntry({ id: "orkalio_symbol", name: "orkalio_symbol", summary: "Inspect a single symbol (Model, Enum, Service, Service.method, View, or fn) and return its exact file, line range, signature, and source snippet." }), McpToolEntry({ id: "orkalio_fmt", name: "orkalio_fmt", summary: "Format the source file (2-space indentation, comment-preserving, idempotent)." }), McpToolEntry({ id: "orkalio_schema", name: "orkalio_schema", summary: "Export JSON Schema for one Orkalio model or enum, including reachable types and supported where constraints." }), McpToolEntry({ id: "orkalio_openapi", name: "orkalio_openapi", summary: "Generate an OpenAPI 3.1.0 JSON specification from the project's models, enums, HTTP routes, and RPC endpoints." }), McpToolEntry({ id: "orkalio_context", name: "orkalio_context", summary: "Single-call ultra-compact project snapshot (files, packages, health/errors, models + FKs, services + REST/cache/rate_limit/cron, views + routes, tests) designed for instant AI-agent onboarding." }), McpToolEntry({ id: "orkalio_pkg_preview", name: "orkalio_pkg_preview", summary: "Preview the files, declared permissions and SHA-256 content digest of a package. Does not create an archive or publish anything." }), McpToolEntry({ id: "orkalio_pkg_audit", name: "orkalio_pkg_audit", summary: "Check dependency permissions, compilation, extern bindings and SHA-256 integrity. Set locked=true to compare installed direct dependencies with orkalio.lock." }), McpToolEntry({ id: "orkalio_migrate", name: "orkalio_migrate", summary: "Generate full SQLite or PostgreSQL DDL, or pass from to plan an additive migration. A blocked plan reports blockers and returns no SQL. Never executes SQL." }), McpToolEntry({ id: "orkalio_bench", name: "orkalio_bench", summary: "Benchmark Orkalio compiler pipeline latency (analyze + Server/Web/Mobile/Edge emit in microseconds, KLOC/s) and output bundle/AI-context sizes." }), McpToolEntry({ id: "orkalio_deploy", name: "orkalio_deploy", summary: "Generate a complete zero-dependency production deployment bundle (Dockerfile, docker-compose.yml, fly.toml, render.yaml, wrangler.toml, SQLite+PostgreSQL migrations, and minified Server/Web/Mobile/Edge builds)." }), McpToolEntry({ id: "orkalio_sdk", name: "orkalio_sdk", summary: "Generate a zero-dependency typed TypeScript or Python client SDK directly from the project's models, enums, and services." })];
}
function all_error_codes() {
return [ErrorCodeEntry({ id: "e1", range: "E0001-E0039", category: "Syntax & Anti-Habits", details: "Auto-fixable const/var/===/function/def/async/await/::/null, string interpolation (E0020), extern syntax (E0021), reserved numeric namespace (E0036)" }), ErrorCodeEntry({ id: "e2", range: "E0040-E0046", category: "Modules, Packages & FFI", details: "Import cycle (E0040), missing file (E0041), unknown export (E0042), missing .mjs FFI (E0043), alias shadow (E0045), undeclared package (E0046)" }), ErrorCodeEntry({ id: "e3", range: "E0100-E0119", category: "Types & Schema", details: "Duplicate decl/route (E0100), arity/job params (E0102), gradual type/field/immutability (E0110-E0115), missing id: String (E0116)" }), ErrorCodeEntry({ id: "e4", range: "E0120", category: "Exhaustiveness", details: "Non-exhaustive match on enum, Option, Result, Bool or literals (functions & render)" }), ErrorCodeEntry({ id: "e5", range: "E0130-E0137", category: "UI & Layout Tokens", details: "Unknown UI tag/prop with did-you-mean autofix, route param mismatch (E0132), invalid layout token, SVG path or shader expression (E0137)" }), ErrorCodeEntry({ id: "e6", range: "E0138-E0142", category: "REST, Cron, FKs & Policies", details: "Reserved /_aether/ route (E0138), invalid @cron/@every/@retries (E0139), @ref FK checks (E0140-E0141), @cache/@rate_limit (E0142)" }), ErrorCodeEntry({ id: "workers", range: "E0143-E0144", category: "Workers", details: "Use a non-empty topic with zero arguments or one String (E0143). Keep one worker per topic (E0144)." }), ErrorCodeEntry({ id: "format-range", range: "E0145", category: "Number formatting", details: "Use 0 through 100 decimal places for toFixed or a base from 2 through 36 for toString. Check computed arguments before the call." }), ErrorCodeEntry({ id: "e7", range: "E0201", category: "Effects", details: "Undeclared capability in uses [...] — always provides a deterministic autofix" }), ErrorCodeEntry({ id: "e8", range: "E0301-E0310", category: "Realm, Async & Sandbox", details: "Server in view (E0301), client in service (E0302), async in pure/render/tx (E0304-E0306), extern realm (E0308), package capability violation (E0309), optimistic outside view (E0310)" }), ErrorCodeEntry({ id: "e9", range: "E0401-E0406", category: "Control Flow", details: "? / .ok_or() propagation rules (E0401-E0404), break/continue outside loop (E0406)" })];
}
function all_releases() {
return [ReleaseEntry({ id: "r1300", version: "v1.3.0", title: "Queues/@worker, Email, AES-256-GCM Crypto, SVG Charts & TS/Python SDKs", tone: "success", summary: "queue.enqueue/drain + @worker/@retries (/_aether/queues), email.send + /_aether/mailbox, universal crypto.* + AES-256-GCM encrypt/decrypt, http.cookie, SVG Chart (#34), Accordion (#35), orkalio sdk --lang ts|python & 15 MCP tools." }), ReleaseEntry({ id: "r1200", version: "v1.2.0", title: "Streaming AI, Cloud DB Sync, Uploads & One-Command Deploy", tone: "success", summary: "Live ai.stream over WebSockets, db.search, PostgreSQL migrations (--dialect postgres), zero-dep Turso/LibSQL HTTP cloud sync, /_aether/upload + FileUpload (#33), orkalio deploy, 14 MCP tools & apps/ai-studio.ae." }), ReleaseEntry({ id: "r1100", version: "v1.1.0", title: "Native AI Stdlib, Prometheus Metrics, SSR/SEO & Bench", tone: "success", summary: "Server-only uses [ai] (ai.complete, typed ai.extract with where validation, ai.embed, pure ai.cosine, test ai.mock), /_aether/metrics + Server-Timing + X-Request-Id, SEO/SSR Web HTML shell, orkalio bench & 13th MCP tool." }), ReleaseEntry({ id: "r1000", version: "v1.0.0", title: "Full-Stack GA: Optimistic UI, WebSockets, Edge & Playground", tone: "success", summary: "Declarative optimistic { ... } rollback (E0310), zero-dep RFC 6455 WebSockets & presence (on_channel + realtime.*), Web-Standard --target edge, Live Playground in docs.ae, .vsix & install.sh." }), ReleaseEntry({ id: "r100", version: "v0.10.0", title: "Capability-Sandboxed Packages & SQL Migrations", tone: "success", summary: "orkalio new --template package, orkalio add/install/pkg audit|pack, SHA-256 orkalio.lock, compile-time E0309 sandboxing, db.children/db.parent, orkalio migrate & 12 MCP tools." }), ReleaseEntry({ id: "r91", version: "v0.9.1", title: "Dogfooded Docs, CodeBlock & ui.copy", tone: "success", summary: "Added native syntax-highlighted CodeBlock primitive (#32), ui.copy(), docs theme, subpath-safe assets, and rebuilt aether-docs in pure Orkalio (.oki)." }), ReleaseEntry({ id: "r90", version: "v0.9.0", title: "AI-Agent Context Engine", tone: "success", summary: "Single-call ~400-token orkalio context [--json], 10th native MCP tool orkalio_context, and llms.txt." }), ReleaseEntry({ id: "r81", version: "v0.8.1", title: "Ultra-Optimization Engine", tone: "accent", summary: "Routed-view dedup, cross-target reachability tree-shaking, zero-dep --minify (JS/CSS), automatic Gzip + ETag 304 (-88.3% wire Web JS)." }), ReleaseEntry({ id: "r80", version: "v0.8.0", title: "Production API Engine", tone: "accent", summary: "Auto OpenAPI 3.1.0 (/_aether/openapi.json & /_aether/docs), @rate_limit, DB-invalidated @cache, security headers, AETHER_LOG=json & orkalio doctor." }), ReleaseEntry({ id: "r70", version: "v0.7.x", title: "REST, Cron, FKs & Stdlib", tone: "neutral", summary: "@get-@delete REST/Webhooks, @every/@cron jobs, @ref FKs (restrict/cascade/set_null), db.exists/patch/delete_where, universal log/rand/time, ..=, webhook HMAC & http.header." }), ReleaseEntry({ id: "r60", version: "v0.6.x", title: "Live SSE, MCP & Mobile Parity", tone: "neutral", summary: "Transaction-safe on_live SSE, @index/@unique rich SQL queries, orkalio mcp, orkalio fmt, raw strings, maps, while, scrypt, fs, Expo device.* & Tabs/Avatar/Table." }), ReleaseEntry({ id: "r50", version: "v0.5.0", title: "Relational SQLite, LSP & HMR", tone: "neutral", summary: "Per-model SQLite tables + ACID db.transaction, env/net/json/extern fn, zero-dep orkalio lsp + VS Code extension, orkalio dev HMR & orkalio new." }), ReleaseEntry({ id: "r40", version: "v0.4.0", title: "Modules, Router & Auth", tone: "neutral", summary: "Multi-file import, match/if let in render, stateful components + Slot(), SPA/Mobile Router, SQLite WAL & HMAC-SHA256 Bearer Auth." })];
}
function ui_catalog_rows(category) {
{
const __m_107969 = category;
if (__m_107969 === "Layout (8)") {
return [["Page", "title, theme (focus|store|dark|docs|ocean)", "Root container & theme switcher"], ["Column / Row", "gap, padding, align, justify, width, grow, radius, tone, hide_on", "Flex stack primitives with responsive tokens"], ["Grid / Split", "columns, gap, width, hide_on", "Responsive grid & sticky sidebar/main split"], ["Card", "padding, variant (elevated|sidebar|list|item), radius, tone", "Themed surface container"], ["Divider / Slot", "key", "Horizontal divider & component children slot"]];
}
else if (__m_107969 === "Canvas (6)") {
return [["Canvas", "width, height, duration, fps, time, paused, background, alt, key, class", "Runs a drawing function at each frame. Clock values are seconds, progress, frame_ms."], ["Circle", "x, y, radius, fill, end, stroke, weight, opacity", "Draw a disk or ring around its center."], ["Rect", "x, y, width, height, fill, end, stroke, weight, opacity", "Draw from a top-left origin."], ["Line", "x1, y1, x2, y2, stroke, weight, opacity", "Draw a line with rounded caps."], ["Shader", "kind, field, color, accent, speed, intensity", "Choose aurora, plasma or ocean, or use field to mix two colors at each pixel."], ["Particles", "kind, seed, count, size, wind, gravity, speed, color, opacity", "Choose stars, snow, rain or sparks."]];
}
else if (__m_107969 === "Motion (5)") {
return [["Motion", "effect, duration, delay, amount, paused, key", "Animate a group. Use rise for an entrance or float for a loop. Times are in milliseconds."], ["Landscape", "sky, terrain, wind, intensity, seed, village, speed, time, paused, alt, class, key", "Animate a sky over water. Set time in milliseconds to pin a frame in a 20-second loop."], ["Solid", "kind, speed, particles, paused, alt, key", "Drag a crystal, cube or diamond to rotate it. Use speed in degrees per second."], ["Scene", "width, height, alt, key", "Stack vector layers in a responsive drawing area."], ["Shape", "path, fill, end, stroke, weight, opacity, key", "Draw an SVG path. Use #RRGGBB colors. Add end for a vertical gradient."]];
}
else if (__m_107969 === "Controls (7)") {
return [["Input", "value: bind s, kind (text|password|email|number|search|tel|url|date), on_submit", "Two-way bound input with keyboard shortcuts"], ["Textarea", "value: bind s, rows, max_length, placeholder, label", "Multi-line bound text editor"], ["Select", "value: bind s, options, label, on_cancel", "Native dropdown (Web) / modal picker (Mobile)"], ["Button", "label, variant (primary|secondary|ghost|danger|nav), active, on_click", "Accessible button with pressed/disabled states"], ["Checkbox", "checked: bind b, label, on_change", "Boolean toggle (Checkbox on Web, Switch on Mobile)"], ["Tabs", "items: List<String>, active: String, on_change: (t) => ...", "ARIA tablist compiled to Web & React Native"], ["FileUpload", "label, accept, on_upload, on_error", "Choose one document up to 5 MiB on web or mobile. Receive the server path after upload."]];
}
else if (true) {
return [["Heading", "text, control_id", "Use ui.focus with the heading ID when switching sections"], ["CodeBlock", "code, lang, title, copyable", "XSS-safe syntax-highlighted code block + Copy"], ["Chart", "kind (bar|line|area), title, labels, values, tone (v1.3 NEW)", "Zero-dep responsive SVG chart on Web & native bars on Mobile"], ["Accordion", "title, open { ... } (v1.3 NEW)", "Accessible collapsible section on Web (<details>) & Mobile"], ["Table", "columns: List<String>, rows: List<List<String>>, empty_text", "Structured responsive data table"], ["Avatar / Badge / Stat", "name, src, size, tone, label, value", "Visual indicators, initials avatars & KPI cards"], ["ProgressBar / Spinner", "value, max, label, size", "Progress meters & loading indicators"], ["Banner / EmptyState / Modal / Splash", "title, subtitle, open, on_close, tone", "Feedback banners, empty views & dialogs"], ["Link / Image / Price / SpecRow", "to, label, variant, src, cents", "Sanitized router/external links & commerce display"]];
}
else { throw new Error("Non-exhaustive match"); }
}
}
function search_in(sections, query, spanish) {
const q = String(query.trim()).toLowerCase();
if (__ae_is_empty(q)) {
return sections;
}
return sections.filter((s) => {
return ((((((((((((((__ae_includes(String(s.title).toLowerCase(), q) || __ae_includes(String(s.snippet_title).toLowerCase(), q)) || __ae_includes(String(s.eyebrow).toLowerCase(), q)) || (__ae_eq(s.slug, "overview") && (((((__ae_eq(q, "editor") || __ae_eq(q, "vscode")) || __ae_eq(q, "vs code")) || __ae_eq(q, "cursor")) || __ae_eq(q, "imports")) || __ae_eq(q, "importaciones")))) || __ae_includes(String(s.slug).toLowerCase(), q)) || __ae_includes(String(s.lead).toLowerCase(), q)) || __ae_includes(String(s.snippet_code).toLowerCase(), q)) || __ae_includes(String(s.callout).toLowerCase(), q)) || (__ae_eq(s.slug, "overview") && (starter_commands(false)).some((c) => ((__ae_includes(c.example, q) || __ae_includes(String(c.summary).toLowerCase(), q)))))) || (__ae_eq(s.slug, "overview") && (starter_commands(true)).some((c) => (__ae_includes(String(c.summary).toLowerCase(), q))))) || (__ae_eq(s.slug, "api") && (["@worker", "@retries", "queue.retry", "queue.enqueue", "queue.drain", "queue.pending", "queue.dead_letters", "cola de tareas", "background jobs"]).some((keyword) => (__ae_includes(keyword, q))))) || (__ae_eq(s.slug, "cli") && (!__ae_is_empty(filter_errors(q))))) || (__ae_eq(s.slug, "cli") && (all_cli_commands(spanish)).some((c) => ((__ae_includes(String(c.example).toLowerCase(), q) || __ae_includes(String(c.summary).toLowerCase(), q)))))) || (__ae_eq(s.slug, "agents") && (all_mcp_tools()).some((t) => (__ae_includes(t.name, q))))) || (s.highlights).some((h) => (__ae_includes(String(h).toLowerCase(), q))));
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
function section_index(slug) {
const secs = all_sections();
let idx = 0;
let i = 0;
for (const s of secs) {
if (__ae_eq(s.slug, slug)) {
idx = i;
}
i = (i + 1);
}
return idx;
}
function section_es(s) {
{
const __m_119366 = s.slug;
if (__m_119366 === "overview") {
return first_app_es();
}
else if (__m_119366 === "store") {
return ({ ...(s), title: "Crea una API", eyebrow: "GUÍA PRÁCTICA", lead: "Crea una tienda con SQLite. Añade los productos, comprueba las rutas y consulta la lista desde otra terminal.", snippet_title: "1. Abre una carpeta de trabajo y ejecuta", snippet_code: "orkalio new api tienda --es\ncd tienda\norkalio generate crud Product --dry-run\norkalio generate crud Product\norkalio verify --minify\norkalio dev", callout: "La primera generación con --dry-run muestra el módulo y la importación. La segunda los escribe. Usa un nombre de carpeta nuevo.", highlights: ["2. Verás cuatro pruebas correctas. Revisa src/product.oki y la importación en app.oki.", "3. Abre http://localhost:3000/_orkalio/docs. Las rutas de ejemplo son públicas. Añade permisos antes de exponer el servicio."] });
}
else if (__m_119366 === "syntax") {
return ({ ...(s), title: "Sintaxis y funciones", eyebrow: "LENGUAJE", lead: "Define un estado con enum. Usa match para cubrir todos los casos y comprueba el resultado con una prueba.", snippet_title: "syntax.oki · Estados, funciones y pruebas", callout: "Guarda el ejemplo como syntax.oki. Ejecuta orkalio test syntax.oki en la misma carpeta.", highlights: ["Guarda print(\"Hello, world!\") en hola.oki y ejecuta orkalio run hola.oki en la terminal.", "Las sentencias sueltas de un archivo se ejecutan en orden, sin fn main. Puedes escribir let, for, while, if y match junto a tus funciones.", "Las funciones genéricas infieren el tipo de cada llamada. Por ejemplo, fn identidad<T>(x: T) -> T { x } acepta texto o números.", "Caja<T> conserva el tipo de su contenido. Usa T: Number en funciones numéricas. Ejecuta orkalio run examples/cajas.oki.", "Crea un lote con orkalio new routines demo --es. Entra en demo y ejecuta orkalio run. Verás 20.", "Con spawn puedes enviar un mensaje por un canal tipado. Prueba orkalio run examples/canales.oki. Con parallel.select recibes un solo mensaje de varias fuentes.", "parallel.map(ids, tarea) ejecuta hasta ocho tareas a la vez y da treinta segundos al lote. Con parallel.map(ids, 2, 1000, tarea) eliges dos tareas y un segundo. parallel.settle conserva los errores de cada posición.", "Guarda una función asíncrona con let buscar = consultar y usa buscar(1). Con parallel.any, un error devuelto con ? termina solo esa tarea.", "let crea un valor inmutable. Usa let mut si quieres reasignarlo.", "Option representa un valor que puede faltar. Result permite devolver un valor o un error.", "Cuando una función puede fallar, decide si vas a propagar el error con ? o a tratarlo con match.", "Importa otros archivos con una ruta relativa, por ejemplo import \"./src/models\"."] });
}
else if (__m_119366 === "models") {
return ({ ...(s), title: "Modelos y SQLite", eyebrow: "DATOS", lead: "Product define existencias y precio. Review pertenece a un producto. Inventory.buy descuenta existencias dentro de una transacción.", snippet_title: "models.oki · Inventario y reseñas", callout: "Con @ref(Product, cascade), borrar un producto elimina también sus reseñas. Elige restrict si necesitas impedir ese borrado.", highlights: ["Usa @unique para evitar valores repetidos y @index para consultas frecuentes.", "db.find devuelve Option. Convierte la ausencia en un error explícito con ok_or.", "Para usar PostgreSQL compila con orkalio build --target postgres. Revisa dist/postgres/schema.sql antes de instalarlo.", "db.patch actualiza solo los campos indicados.", "Un error devuelto por la transacción revierte sus cambios."] });
}
else if (__m_119366 === "api") {
return ({ ...(s), title: "Tu primer endpoint HTTP", eyebrow: "SERVIDOR", lead: "Ejecuta orkalio new endpoint saludo --es y entra con cd saludo. El archivo app.oki ya incluye el ejemplo. Un endpoint combina un método HTTP y una ruta.", snippet_title: "app.oki · GET /hello", snippet_code: "service Saludos {\n  @get \"/hello\"\n  fn saludar() -> String {\n    \"Hello, world!\"\n  }\n}\n\ntest \"devuelve el saludo\" {\n  assert Saludos.saludar() == \"Hello, world!\"\n}", callout: "Ejecuta orkalio test y después orkalio dev. Abre http://localhost:3000/hello o usa curl -i http://localhost:3000/hello en otra terminal.", highlights: ["service Saludos agrupa las funciones del servidor. @get conecta /hello con la función que aparece debajo.", "fn saludar() no necesita argumentos. La flecha indica que devuelve texto. La última expresión es el resultado.", "test llama a la función y assert comprueba el saludo. La petición real debe responder 200 OK con una cadena JSON entre comillas.", "Para ver el contrato visita http://localhost:3000/_orkalio/docs. Para detener el servidor pulsa Ctrl+C.", "@cache 30 reutiliza la respuesta durante 30 segundos. @rate_limit 120 limita la frecuencia de las solicitudes.", "@every programa intervalos. @cron ejecuta tareas según un horario.", "La plantilla worker guarda las tareas en SQLite. Usa queue.retry(id) para reactivar una tarea agotada.", "Declara la autorización que corresponda antes de compartir una ruta de escritura."] });
}
else if (__m_119366 === "effects") {
return ({ ...(s), title: "Permisos y efectos", eyebrow: "LÍMITES", lead: "La firma de cada función declara sus efectos en uses. Mantén los datos sensibles en el servidor y llama al servicio desde la vista.", snippet_title: "interop.oki · Permisos de un servicio", callout: "Si falta un permiso, revisa el diagnóstico E0201 antes de ejecutar orkalio fix. Este comando modifica archivos.", highlights: ["Distingue entre lectura y escritura de datos con db.read y db.write.", "Usa net cuando una vista llama a un servicio.", "Las pruebas pueden simular la red y la respuesta de un modelo de IA.", "Los permisos del compilador no reemplazan los controles de acceso de tu aplicación."] });
}
else if (__m_119366 === "ui") {
return ({ ...(s), title: "Web y móvil", eyebrow: "INTERFAZ", lead: "Combina una vista de pedidos, estado local y una tarjeta reutilizable. Comprueba qué componentes admite cada pantalla.", snippet_title: "views.oki · Vista de pedidos", callout: "Consulta orkalio help ui Button --es para ver las propiedades de un botón. El editor también ofrece sugerencias.", highlights: ["Para compartir colores y tipografía entre web y móvil, declara un theme y selecciónalo en Page. Ejecuta orkalio dev examples/aurora.oki desde el kit.", "En web puedes importar un archivo CSS local y aplicar class a tus componentes. Mira examples/luna/app.oki y examples/luna/tema.css.", "Crea una web con orkalio new web portal y compílala con orkalio verify desde portal.", "Para móvil usa orkalio new mobile pulso --es. En pulso, ejecuta orkalio verify y entra en dist/mobile.", "En dist/mobile ejecuta npm install, npm run typecheck y npm start con Expo Go para SDK 52. La vibración depende del dispositivo.", "Con orkalio new notas --es, deja orkalio dev activo. Guarda una nota en la web y búscala en el móvil. Para cambiar de servidor define EXPO_PUBLIC_ORKALIO_API_URL antes de iniciar Expo.", "Agrupa trazados Shape en un Scene y envuélvelos en Motion. Prueba el ejemplo de la orca en examples/marea.oki.", "Crea una animación con orkalio new animation luna --es. Canvas recibe el tiempo de cada fotograma. Usa orkalio video --out luna.mp4 y añade --audio pista.mp3 para incluir sonido.", "En examples/ondas.oki prueba Shader(field: u) para mezclar dos colores de izquierda a derecha. Sustituye u por v para cambiar de eje.", "Abre Norte.html para cambiar el cielo y el oleaje. Prueba Landscape en examples/norte/app.oki y exporta tu pantalla con orkalio build --target html --minify.", "Solid permite arrastrar y girar figuras en tres dimensiones. Prueba examples/orbita.oki y consulta orkalio help ui Solid --es.", "FileUpload abre el selector de documentos. Al subir, on_upload recibe la ruta del servidor. Si falla, on_error recibe el mensaje.", "Edita los archivos .oki de origen. La compilación vuelve a generar dist/."] });
}
else if (__m_119366 === "agents") {
return ({ ...(s), title: "Agentes de IA y MCP", eyebrow: "AUTOMATIZACIÓN", lead: "Da al agente las reglas del lenguaje y un resumen del proyecto antes de pedirle un cambio.", snippet_title: "Consulta el proyecto desde la terminal", callout: "Tu cliente MCP inicia orkalio mcp por stdio en una carpeta de confianza. Descubre los esquemas con tools/list. La verificación ejecuta pruebas locales.", highlights: ["orkalio_context resume rutas, vistas, archivos y diagnósticos. Indica el archivo en file.", "Usa es: true en orkalio_examples, orkalio_plan y orkalio_new para ver las plantillas de notas y móvil en español.", "orkalio_plan permite revisar el proyecto o el módulo sin escribir.", "orkalio_new y orkalio_generate escriben los cambios. Revisa antes la carpeta de destino.", "En test --json cada prueba conserva sus mensajes en logs. Con verify --json, revisa tests_passed y los destinos de artifacts.", "Usa orkalio check o envía strict como booleano en orkalio_check para comprobar conversiones numéricas, colecciones y parámetros de eventos.", "orkalio_verify analiza, prueba y compila. Si falla una etapa, se detiene."] });
}
else if (__m_119366 === "cli") {
return ({ ...(s), title: "Comandos y errores", eyebrow: "REFERENCIA", lead: "Ejecuta los comandos en la carpeta con orkalio.json. Sin manifiesto, la CLI busca app.oki. Puedes elegir otro archivo de forma explícita.", snippet_title: "Verifica tu app y consulta la ayuda", callout: "Usa orkalio help --es y orkalio help new --es. Para herramientas automáticas, elige --json cuando aparezca en la ayuda.", highlights: ["Si el puerto está ocupado, prueba orkalio dev --port 4000.", "orkalio check revisa el código. orkalio test ejecuta las pruebas.", "orkalio build usa el destino del proyecto. El argumento --target tiene prioridad.", "Si falla un comando, empieza por el primer archivo y la primera línea del diagnóstico."] });
}
else if (__m_119366 === "releases") {
return ({ ...(s), title: "Historial y versiones", eyebrow: "VERSIONES", lead: "Esta guía corresponde a la edición local de Orkalio. Las notas históricas conservan los nombres de versiones anteriores.", snippet_title: "Identifica el compilador instalado", callout: "Comprueba las opciones con orkalio help. Las cifras de versiones anteriores describen ejemplos concretos.", highlights: ["Para proyectos nuevos usa archivos .oki y orkalio.json. Los proyectos .ae y .toco se pueden abrir sin renombrarlos.", "Ejecuta orkalio bench en tu proyecto para medir tu propia compilación."] });
}
else if (__m_119366 === "packages") {
return ({ ...(s), title: "Paquetes y migraciones", eyebrow: "REUTILIZACIÓN", lead: "Crea una biblioteca y agrégala a una aplicación vecina. Revisa sus permisos y genera el esquema SQL de la app.", snippet_title: "Ejecuta en una carpeta vacía", callout: "La biblioteca exporta slugify y clamp desde src/lib.oki. Añade import \"utils\" en app.oki para usar ambas funciones.", highlights: ["El kit incluye scripts/registro.mjs para firmar y descargar versiones exactas con una clave pública de confianza.", "Usa orkalio pkg pack desde la biblioteca para crear un archivo distribuible.", "Revisa orkalio.json y orkalio.lock. Ejecuta orkalio install para restaurar dependencias.", "E0309 indica el uso de una capacidad fuera de los permisos declarados.", "orkalio migrate genera SQL. Revisa el plan antes de aplicarlo a una base de datos."] });
}
else if (__m_119366 === "playground") {
return ({ ...(s), title: "Prueba el compilador", eyebrow: "LABORATORIO", lead: "Elige un ejemplo o pega tu propio código. Usa Check para revisarlo y Context para inspeccionar sus símbolos.", snippet_title: "chat.oki · Mensajes y actualizaciones optimistas", callout: "En el portal local usa orkalio dev desde la carpeta de documentación. La versión estática permite leer y copiar los ejemplos.", highlights: ["El editor acepta un archivo a la vez. Guarda un proyecto local si necesitas importar otros módulos.", "Check analiza el ejemplo sin ejecutar la aplicación. OpenAPI produce el contrato de sus servicios.", "No pegues datos privados ni credenciales en los ejemplos.", "Para ejecutar pruebas, guarda el código como demo.oki y ejecuta orkalio test demo.oki."] });
}
else if (true) {
return s;
}
else { throw new Error("Non-exhaustive match"); }
}
}
function moon_height(t) {
return (244 - (((184 * 4) * t) * (1 - t)));
}
const DocsApi = {
async list_sections(...args) { return __ae_rpc("DocsApi", "list_sections", args, true); },
async get_section(...args) { return __ae_rpc("DocsApi", "get_section", args, true); },
async search(...args) { return __ae_rpc("DocsApi", "search", args, true); },
async spec(...args) { return __ae_rpc("DocsApi", "spec", args, true); },
async benchmarks(...args) { return __ae_rpc("DocsApi", "benchmarks", args, true); },
async errors(...args) { return __ae_rpc("DocsApi", "errors", args, true); },
async playground(...args) { return __ae_rpc("DocsApi", "playground", args, true); },
};
function __view_SectionHighlights(__p, __instKey, __compCtx) {
const __p_safe = __p || {};
const { items } = __p_safe;
const __children = [];
const __c_0 = [];
let __fi_1 = 0;
for (const item of items) {
const __fk_1 = (item && typeof item === "object" && item.id != null) ? String(item.id) : String(__fi_1++);
const __c_2 = [];
__c_2.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String(`✦ ${item}`)], null));
__c_0.push(__ae_h("div", { className: `ae-card ae-card-${"default"} ae-r-${"md"}`, style: `padding:${14}px` }, __c_2, null));
}
__children.push(__ae_h("div", { className: `ae-grid`, style: `--ae-cols:${2};gap:${12}px` }, __c_0, null));
const __root = __children.length === 1 ? __children[0] : __ae_h("div", { className: "ae-root" }, __children);
if (__p_safe.key != null && __root && typeof __root === "object") __root.key = __p_safe.key;
return __root;
}
function __view_MoonLesson(__p, __instKey, __compCtx) {
const __p_safe = __p || {};
const { spanish } = __p_safe;
const __ck = "MoonLesson" + ":" + (__p_safe.key != null ? String(__p_safe.key) : String(__instKey || "0"));
if (__compCtx) __compCtx.active.add(__ck);
let state = __compCtx ? __compCtx.states.get(__ck) : null;
if (!state) {
state = {};
state.paused = false;
if (__compCtx) __compCtx.states.set(__ck, state);
}
const __ae_schedule = __compCtx ? __compCtx.schedule : () => {};
const __ae_snapshotState = () => Object.fromEntries(Object.entries(state).map(([k, v]) => [k, Array.isArray(v) ? v.slice() : v]));
const __ae_restoreState = (snap) => { Object.assign(state, snap); __ae_schedule(); };
async function toggle() {
state.paused = (!state.paused); __ae_schedule();
}
const __children = [];
const __c_0 = [];
__c_0.push(__ae_film({ width: 800, height: 320, duration: 6000, fps: 30, paused: state.paused, alt: (() => { if (spanish) {
return "Una luna sobre las montañas";
} else {
return "A moon above the mountains";
} })(),  draw: (frame_ms, seconds, progress) => {
const __ae_ink = [];
__ae_ink.push({ op: "Shader", field: {ops: "vpp*pp-*+", values: [0.8, progress, 1, progress]}, color: "#081238", accent: "#179BAD", });
for (const i of __ae_range(0, 60, false)) {
__ae_ink.push({ op: "Circle", x: ((i * 197) % 800), y: (((i * i) * 113) % 220), radius: 1, fill: "#AFDEFF", });
}
__ae_ink.push({ op: "Circle", x: 400, y: moon_height(progress), radius: 54, fill: "#8BCBFF", opacity: 19, });
__ae_ink.push({ op: "Circle", x: 400, y: moon_height(progress), radius: 36, fill: "#FFFCE3", end: "#B7FCFF", });
__ae_ink.push({ op: "Shape", path: "M0 230L146 127L224 211L268 191L406 300L544 160L650 232L758 131L800 159V320H0Z", fill: "#346087", end: "#0E2040", });
__ae_ink.push({ op: "Shape", path: "M0 204L140 269L205 225L331 273L425 291L540 246L586 255L692 200L800 252V320H0Z", fill: "#0D1C3A", });
return __ae_ink;
} }, null));
__c_0.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"primary"} ae-btn-size-${"md"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: toggle, onKeyDown: null }, [String((() => { if (state.paused) {
if (spanish) {
return "Reanudar";
} else {
return "Resume";
}
} else {
if (spanish) {
return "Pausar";
} else {
return "Pause";
}
} })())], null));
__c_0.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String((() => { if (spanish) {
return "Cada fotograma recibe progress, seconds y frame_ms. Duplica duration para que la luna tarde el doble.";
} else {
return "Each frame receives progress, seconds and frame_ms. Double duration to slow the moon to half speed.";
} })())], null));
{ const __cbCode = String("view Moon() {\n  render {\n    Canvas(width: 800, height: 320, duration: 6000) {\n      Shader(field: v + 0.8 * progress * (1 - progress),\n        color: \"#081238\", accent: \"#179BAD\")\n      Circle(x: 400, y: 244 - 184 * 4 * progress * (1 - progress),\n        radius: 36, fill: \"#FFFCE3\", end: \"#B7FCFF\")\n    }\n  }\n}\nroute \"/\" -> Moon"); const __cbLang = String("oki"); const __cbTitle = String("luna.oki") || __cbLang; const __cbCopy = Boolean(true); __c_0.push(__ae_h("div", { className: "ae-codeblock" }, [__ae_h("div", { className: "ae-codeblock-head" }, [__ae_h("span", { className: "ae-codeblock-title" }, [__cbTitle]), ...(__cbCopy ? [__ae_h("button", { type: "button", className: "ae-codeblock-copy", onClick: () => { ui.copy(__cbCode); ui.toast("Copied to clipboard"); } }, ["Copy"])] : [])]), __ae_h("pre", { className: "ae-codeblock-pre" }, [__ae_h("code", { className: `ae-codeblock-code ae-lang-${__cbLang}` }, __ae_hlCode(__cbCode, __cbLang))])], null)); }
{ const __cbCode = String((() => { if (spanish) {
return "orkalio new animation luna --es\ncd luna\norkalio verify";
} else {
return "orkalio new animation moon\ncd moon\norkalio verify";
} })()); const __cbLang = String("sh"); const __cbTitle = String("Terminal") || __cbLang; const __cbCopy = Boolean(true); __c_0.push(__ae_h("div", { className: "ae-codeblock" }, [__ae_h("div", { className: "ae-codeblock-head" }, [__ae_h("span", { className: "ae-codeblock-title" }, [__cbTitle]), ...(__cbCopy ? [__ae_h("button", { type: "button", className: "ae-codeblock-copy", onClick: () => { ui.copy(__cbCode); ui.toast("Copied to clipboard"); } }, ["Copy"])] : [])]), __ae_h("pre", { className: "ae-codeblock-pre" }, [__ae_h("code", { className: `ae-codeblock-code ae-lang-${__cbLang}` }, __ae_hlCode(__cbCode, __cbLang))])], null)); }
__c_0.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String((() => { if (spanish) {
return "Abre dist/html/index.html. El ejemplo examples/pulso.oki del kit añade gravedad y colisiones. Para grabar tu proyecto usa orkalio help video --es.";
} else {
return "Open dist/html/index.html. The kit example examples/pulso.oki adds gravity and collisions. See orkalio help video for recording.";
} })())], null));
__children.push(__ae_h("div", { className: `ae-col`, style: `gap:${12}px` }, __c_0, null));
const __root = __children.length === 1 ? __children[0] : __ae_h("div", { className: "ae-root" }, __children);
if (__p_safe.key != null && __root && typeof __root === "object") __root.key = __p_safe.key;
return __root;
}
function __view_NorthernLights(__p, __instKey, __compCtx) {
const __p_safe = __p || {};
const { spanish } = __p_safe;
const __ck = "NorthernLights" + ":" + (__p_safe.key != null ? String(__p_safe.key) : String(__instKey || "0"));
if (__compCtx) __compCtx.active.add(__ck);
let state = __compCtx ? __compCtx.states.get(__ck) : null;
if (!state) {
state = {};
state.sky = "aurora";
state.stopped = false;
if (__compCtx) __compCtx.states.set(__ck, state);
}
const __ae_schedule = __compCtx ? __compCtx.schedule : () => {};
const __ae_snapshotState = () => Object.fromEntries(Object.entries(state).map(([k, v]) => [k, Array.isArray(v) ? v.slice() : v]));
const __ae_restoreState = (snap) => { Object.assign(state, snap); __ae_schedule(); };
async function select_sky(name) {
state.sky = name; __ae_schedule();
}
async function toggle_sky() {
state.stopped = (!state.stopped); __ae_schedule();
}
const __children = [];
const __c_0 = [];
__c_0.push(__ae_landscape({ sky: state.sky, terrain: "fjord", wind: 42, paused: state.stopped, alt: (() => { if (spanish) {
return "Cielo sobre un fiordo nevado";
} else {
return "Sky over a snowy fjord";
} })() }, [], null));
const __c_2 = [];
{ const __tabItems = Array.isArray(["aurora", "night", "dawn"]) ? ["aurora", "night", "dawn"] : []; const __tabActive = String(state.sky); const __tabCb = select_sky; __c_2.push(__ae_h("div", { className: "ae-tabs", role: "tablist", "data-ae-id": null }, __tabItems.map((__t, __i) => { const __tv = String(__t); const __sel = __tv === __tabActive; return __ae_h("button", { type: "button", role: "tab", "aria-selected": String(__sel), tabindex: __sel || (__i === 0 && !__tabItems.some(t => String(t) === __tabActive)) ? 0 : -1, onKeyDown: __ae_tabKey, className: __sel ? "ae-tab ae-tab-active" : "ae-tab", onClick: (event) => { event.currentTarget.focus(); if (typeof __tabCb === "function") __tabCb(__tv); } }, [__tv], __tv); }), null)); }
__c_2.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"primary"} ae-btn-size-${"md"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: toggle_sky, onKeyDown: null }, [String((() => { if (state.stopped) {
if (spanish) {
return "Reanudar";
} else {
return "Resume";
}
} else {
if (spanish) {
return "Pausar";
} else {
return "Pause";
}
} })())], null));
__c_0.push(__ae_h("div", { className: `ae-row ae-row-compact-${"wrap"}`, style: `gap:${10}px;align-items:${"center"}` }, __c_2, null));
{ const __cbCode = String(`Landscape(sky: "${state.sky}", terrain: "fjord", wind: 42, paused: ${state.stopped})`); const __cbLang = String("oki"); const __cbTitle = String("Landscape") || __cbLang; const __cbCopy = Boolean(true); __c_0.push(__ae_h("div", { className: "ae-codeblock" }, [__ae_h("div", { className: "ae-codeblock-head" }, [__ae_h("span", { className: "ae-codeblock-title" }, [__cbTitle]), ...(__cbCopy ? [__ae_h("button", { type: "button", className: "ae-codeblock-copy", onClick: () => { ui.copy(__cbCode); ui.toast("Copied to clipboard"); } }, ["Copy"])] : [])]), __ae_h("pre", { className: "ae-codeblock-pre" }, [__ae_h("code", { className: `ae-codeblock-code ae-lang-${__cbLang}` }, __ae_hlCode(__cbCode, __cbLang))])], null)); }
__c_0.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(true) ? " ae-muted" : ""}` }, [String((() => { if (spanish) {
return "Prueba wind: 8 para calmar el mar. Con time: 8000 puedes fijar el fotograma de los ocho segundos.";
} else {
return "Try wind: 8 for calmer water. Add time: 8000 to freeze the scene at eight seconds.";
} })())], null));
__children.push(__ae_h("div", { className: `ae-col`, style: `gap:${12}px` }, __c_0, null));
const __root = __children.length === 1 ? __children[0] : __ae_h("div", { className: "ae-root" }, __children);
if (__p_safe.key != null && __root && typeof __root === "object") __root.key = __p_safe.key;
return __root;
}
function __view_StarterGuide(__p, __instKey, __compCtx) {
const __p_safe = __p || {};
const { spanish } = __p_safe;
const __children = [];
const __c_0 = [];
__c_0.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String((() => { if (spanish) {
return "Elige un comando y cambia demo por el nombre de tu carpeta. Con un solo nombre, orkalio new demo crea la app completa de notas.";
} else {
return "Choose one command and replace demo with your folder name. With a single name, orkalio new demo creates the full notes app.";
} })())], null));
{ const __tCols = Array.isArray((() => { if (spanish) {
return ["Proyecto", "Comando", "Primer archivo"];
} else {
return ["Project", "Command", "First file to edit"];
} })()) ? (() => { if (spanish) {
return ["Proyecto", "Comando", "Primer archivo"];
} else {
return ["Project", "Command", "First file to edit"];
} })() : []; const __tRows = Array.isArray(starter_commands(spanish).map((c) => ([c.summary, c.example, c.cmd]))) ? starter_commands(spanish).map((c) => ([c.summary, c.example, c.cmd])) : []; const __tEmpty = String("Sin registros"); __c_0.push(__ae_h("div", { className: "ae-table-wrap" }, [__ae_h("table", { className: "ae-table" }, [__ae_h("thead", {}, [__ae_h("tr", {}, __tCols.map((__c) => __ae_h("th", {}, [String(__c)])))]), __ae_h("tbody", {}, __tRows.length ? __tRows.map((__r, __ri) => __ae_h("tr", {}, (Array.isArray(__r) ? __r : []).map((__cell) => __ae_h("td", {}, [String(__cell ?? "")])), String(__ri))) : [__ae_h("tr", { className: "ae-table-empty-row" }, [__ae_h("td", { colSpan: String(Math.max(1, __tCols.length)) }, [__tEmpty])])])])], null)); }
__c_0.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String((() => { if (spanish) {
return "Usa --dry-run para ver los archivos antes de crear el proyecto.";
} else {
return "Use --dry-run to preview the files before creating a project.";
} })())], null));
{ const __cbCode = String((() => { if (spanish) {
return "orkalio new --list --es\norkalio new api tienda --dry-run";
} else {
return "orkalio new --list\norkalio new api catalog --dry-run";
} })()); const __cbLang = String("sh"); const __cbTitle = String("Terminal") || __cbLang; const __cbCopy = Boolean(true); __c_0.push(__ae_h("div", { className: "ae-codeblock" }, [__ae_h("div", { className: "ae-codeblock-head" }, [__ae_h("span", { className: "ae-codeblock-title" }, [__cbTitle]), ...(__cbCopy ? [__ae_h("button", { type: "button", className: "ae-codeblock-copy", onClick: () => { ui.copy(__cbCode); ui.toast("Copied to clipboard"); } }, ["Copy"])] : [])]), __ae_h("pre", { className: "ae-codeblock-pre" }, [__ae_h("code", { className: `ae-codeblock-code ae-lang-${__cbLang}` }, __ae_hlCode(__cbCode, __cbLang))])], null)); }
__c_0.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(true) ? " ae-muted" : ""}` }, [String((() => { if (spanish) {
return "Entra en la carpeta y usa orkalio run para la consola u orkalio dev para la web. Compila con orkalio build. Para bibliotecas usa orkalio pkg pack. La plantilla worker guarda las tareas en un archivo de SQLite.";
} else {
return "In the new folder, use orkalio run for console programs or orkalio dev for the web. Compile with orkalio build. Use orkalio pkg pack for libraries. The worker starter keeps jobs in a local SQLite file.";
} })())], null));
__children.push(__ae_h("div", { className: `ae-col`, style: `gap:${12}px` }, __c_0, null));
const __root = __children.length === 1 ? __children[0] : __ae_h("div", { className: "ae-root" }, __children);
if (__p_safe.key != null && __root && typeof __root === "object") __root.key = __p_safe.key;
return __root;
}
function __view_BenchmarkPanel(__p, __instKey, __compCtx) {
const __p_safe = __p || {};
const { spanish } = __p_safe;
const __children = [];
const __c_0 = [];
const __c_1 = [];
const __c_2 = [];
const __c_3 = [];
__c_3.push(__ae_h("p", { className: "ae-subheading" }, [String((() => { if (spanish) {
return "Resultados históricos de apps/shop.ae";
} else {
return "Historical results for apps/shop.ae";
} })())], null));
__c_3.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(true) ? " ae-muted" : ""}` }, [String((() => { if (spanish) {
return "Estas cifras corresponden a versiones anteriores. Usa orkalio bench para medir la compilación de tu proyecto.";
} else {
return "These figures describe an earlier build. Run orkalio bench in your own project for current timings.";
} })())], null));
__c_2.push(__ae_h("div", { className: `ae-col`, style: `gap:${2}px` }, __c_3, null));
__c_2.push(__ae_h("span", { className: `ae-badge ae-badge-${"success"}`, "data-ae-id": null }, [String("v0.8.1 + v0.9.1")], null));
__c_1.push(__ae_h("div", { className: `ae-row ae-row-compact-${"wrap"}`, style: `justify-content:${(v => v === "between" ? "space-between" : v === "end" ? "flex-end" : v === "center" ? "center" : "flex-start")("between")};align-items:${"center"}` }, __c_2, null));
let __fi_7 = 0;
for (const b of all_benchmarks()) {
const __fk_7 = (b && typeof b === "object" && b.id != null) ? String(b.id) : String(__fi_7++);
{ const __pv = Number(b.savings_pct) || 0; const __pm = Number(100) || 0; const __pct = __pm <= 0 ? 0 : Math.min(100, Math.max(0, Math.round((__pv / __pm) * 100))); __c_1.push(__ae_h("div", { className: "ae-progress-wrap" }, [__ae_h("div", { className: "ae-progress-head" }, [__ae_h("span", { className: "ae-progress-label" }, [String(`${b.asset}  (${b.before_label} -> ${b.after_label} · ${b.wire_label})`)]), __ae_h("span", { className: "ae-progress-pct" }, [`${__pct} %`])]), __ae_h("div", { className: "ae-progress-track", role: "progressbar", "aria-label": String(`${b.asset}  (${b.before_label} -> ${b.after_label} · ${b.wire_label})`), "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(__pct) }, [__ae_h("div", { className: "ae-progress-fill", style: `width:${__pct}%` }, [])])], null)); }
}
__c_0.push(__ae_h("div", { className: `ae-col`, style: `gap:${14}px` }, __c_1, null));
__children.push(__ae_h("div", { className: `ae-card ae-card-${"default"} ae-r-${"lg"}`, style: `padding:${20}px` }, __c_0, null));
const __root = __children.length === 1 ? __children[0] : __ae_h("div", { className: "ae-root" }, __children);
if (__p_safe.key != null && __root && typeof __root === "object") __root.key = __p_safe.key;
return __root;
}
function mount_DocsPortal(root, __routeParams = {}) {
if (root && root.getAttribute && root.getAttribute("data-ae-ssr")) { root.innerHTML = ""; root.removeAttribute("data-ae-ssr"); }
const state = {};
state.menu_open = false;
state.spanish = true;
state.active_slug = "overview";
state.search_query = "";
state.ui_cat = "Display (20)";
state.err_filter = "";
state.spec_copies = 0;
state.play_mode = "Check";
state.play_code = playground_preset("Task REST");
state.play_output = "";
state.play_running = false;
const derived_sections = () => ((() => { if (state.spanish) {
return all_sections().map((s) => (section_es(s)));
} else {
return all_sections();
} })());
const derived_search_hits = () => (search_in(derived_sections(), state.search_query, state.spanish));
const derived_current = () => (__ae_unwrap_or(__ae_find(derived_sections(), (s) => (__ae_eq(s.slug, state.active_slug))), derived_sections()[0]));
const derived_cur_idx = () => (section_index(state.active_slug));
const derived_filtered_errs = () => (filter_errors(state.err_filter));
const __ae_snapshotState = () => Object.fromEntries(Object.entries(state).map(([k, v]) => [k, Array.isArray(v) ? v.slice() : v]));
const __ae_restoreState = (snap) => { Object.assign(state, snap); __ae_schedule(); };
let __disposed = false;
let __scheduled = false;
let __prevVNode = null;
const __compStates = new Map();
const __compMounted = new Set();
const __compCleanups = new Map();
const __liveCleanups = [];
let __pendingCompMounts = [];
const __compCtx = {
states: __compStates,
mounted: __compMounted,
active: new Set(),
schedule: __ae_schedule,
queueMount(fn) { __pendingCompMounts.push(fn); },
addCleanup(ck, fn) { if (!__compCleanups.has(ck)) __compCleanups.set(ck, []); __compCleanups.get(ck).push(fn); },
};
function __flushCompMounts() {
const q = __pendingCompMounts;
__pendingCompMounts = [];
for (const mf of q) { if (!__disposed) mf(); }
}
function __ae_schedule() {
if (__disposed || __scheduled) return;
__scheduled = true;
queueMicrotask(() => {
__scheduled = false;
if (__disposed) return;
const next = renderView();
__prevVNode = __ae_patch(root, __prevVNode, next);
__ae_flushFocus();
__flushCompMounts();
});
}
async function go(slug) {
state.menu_open = false; __ae_schedule();
state.active_slug = slug; __ae_schedule();
state.search_query = ""; __ae_schedule();
return ui.focus("section-title");
}
async function go_prev() {
const idx = section_index(state.active_slug);
if ((idx > 0)) {
return (await go(all_sections()[(idx - 1)].slug));
}
}
async function go_next() {
const all = all_sections();
const idx = section_index(state.active_slug);
if (((idx + 1) < __ae_len(all))) {
return (await go(all[(idx + 1)].slug));
}
}
async function copy_ai_spec() {
ui.copy(ai_spec());
state.spec_copies = (state.spec_copies + 1); __ae_schedule();
ui.toast((() => { if (state.spanish) {
return "Referencia para agentes copiada";
} else {
return "Copied the agent reference";
} })());
return ui.celebrate();
}
async function clear_search() {
state.search_query = ""; __ae_schedule();
}
async function set_ui_cat(tab) {
state.ui_cat = tab; __ae_schedule();
}
async function set_play_mode(tab) {
state.play_mode = tab; __ae_schedule();
}
async function load_preset(name) {
state.play_code = playground_preset(name); __ae_schedule();
return ui.toast((() => { if (state.spanish) {
return `Ejemplo cargado · ${name}`;
} else {
return `Loaded preset: ${name}`;
} })());
}
async function run_play() {
state.play_running = true; __ae_schedule();
const mode_lc = String(state.play_mode).toLowerCase();
{
const __m_8398 = (await DocsApi.playground(mode_lc, state.play_code));
if (__m_8398 && __m_8398._tag === "Ok") {
const res_text = __m_8398.value;
state.play_output = res_text; __ae_schedule();
ui.toast((() => { if (state.spanish) {
return `Finalizó orkalio ${mode_lc}`;
} else {
return `orkalio ${mode_lc} finished!`;
} })());
}
else if (__m_8398 && __m_8398._tag === "Err") {
const err_msg = __m_8398.error;
if (state.spanish) {
state.play_output = `Ejecuta orkalio dev en la carpeta del portal y abre la dirección local.
  ${err_msg}`; __ae_schedule();
} else {
state.play_output = `Run orkalio dev in the portal folder and open its local URL.
  ${err_msg}`; __ae_schedule();
}
ui.toast((() => { if (state.spanish) {
return "Comprueba el servidor local";
} else {
return "Run local server for live playground";
} })());
}
else { throw new Error("Non-exhaustive match"); }
}
state.play_running = false; __ae_schedule();
}
function renderView() {
__aeModalClose = null;
__compCtx.active = new Set();
const __children = [];
const __pageTheme_0 = __ae_useTheme("docs");
const __c_0 = [];
const __c_1 = [];
const __c_2 = [];
const __c_3 = [];
const __c_4 = [];
const __c_5 = [];
{ const __avName = String("O" || "").trim(); const __avSrc = String(orkalio_icon() || "").trim(); const __avParts = __avName ? __avName.split(/\s+/).filter(Boolean) : []; const __avInit = __avParts.length >= 2 ? (__avParts[0][0] + __avParts[__avParts.length - 1][0]).toUpperCase() : (__avName.slice(0, 2).toUpperCase() || "?"); __c_5.push(__ae_h("div", { className: `ae-avatar ae-avatar-${"md"} ae-avatar-${"neutral"}`, title: __avName || null, "aria-label": __avName || "Avatar" }, __avSrc ? [__ae_h("img", { className: "ae-avatar-img", src: __avSrc, alt: __avName }, [])] : [__ae_h("span", { className: "ae-avatar-initials" }, [__avInit])], null)); }
const __c_7 = [];
__c_7.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String("Orkalio")], null));
__c_7.push(__ae_h("p", { className: "ae-subheading" }, [String((() => { if (state.spanish) {
return "Documentación · .oki";
} else {
return "Documentation · .oki";
} })())], null));
__c_5.push(__ae_h("div", { className: `ae-col`, style: `gap:${0}px` }, __c_7, null));
__c_4.push(__ae_h("div", { className: `ae-row ae-row-compact-${"wrap"}`, style: `gap:${8}px;align-items:${"center"}` }, __c_5, null));
const __c_10 = [];
__c_10.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"secondary"} ae-btn-size-${"sm"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: () => {
state.menu_open = (!state.menu_open); __ae_schedule();
}, onKeyDown: null }, [String((() => { if (state.menu_open) {
if (state.spanish) {
return "Cerrar";
} else {
return "Close";
}
} else {
if (state.spanish) {
return "Menú";
} else {
return "Menu";
}
} })())], null));
__c_4.push(__ae_h("div", { className: `ae-col ae-hide-${"desktop"}` }, __c_10, null));
__c_3.push(__ae_h("div", { className: `ae-row ae-row-compact-${"wrap"}`, style: `justify-content:${(v => v === "between" ? "space-between" : v === "end" ? "flex-end" : v === "center" ? "center" : "flex-start")("between")};align-items:${"center"}` }, __c_4, null));
__c_3.push(__ae_h("input", { type: ("search" || "text"), className: (true) ? "ae-input ae-input-grow" : "ae-input", value: state.search_query, placeholder: (() => { if (state.spanish) {
return "Buscar en la guía";
} else {
return "Search docs";
} })(), "aria-label": (() => { if (state.spanish) {
return "Buscar en la documentación de Orkalio";
} else {
return "Search Orkalio documentation";
} })(), disabled: Boolean(false), "data-ae-id": "docs-search", onInput: (e) => { state.search_query = e.target.value; __ae_schedule(); }, onKeyDown: (e) => { if (e.key === "Escape") { e.preventDefault(); (clear_search)(); } } }, [], "__ae_form_12"));
const __c_13 = [];
__c_13.push(__ae_h("hr", { className: "ae-divider" }, [], null));
const __c_15 = [];
let __fi_16 = 0;
for (const sec of derived_sections()) {
const __fk_16 = (sec && typeof sec === "object" && sec.id != null) ? String(sec.id) : String(__fi_16++);
__c_15.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"nav"} ae-btn-size-${"md"}${((__ae_eq(state.active_slug, sec.slug) && __ae_is_empty(state.search_query.trim()))) ? " ae-btn-active" : ""}`, "aria-pressed": String(Boolean((__ae_eq(state.active_slug, sec.slug) && __ae_is_empty(state.search_query.trim())))), disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: async () => {
return (await go(sec.slug));
}, onKeyDown: null }, [String(`${sec.num}  ${sec.title}`)], sec.slug));
}
__c_13.push(__ae_h("div", { className: `ae-col`, style: `gap:${4}px` }, __c_15, null));
__c_13.push(__ae_h("hr", { className: "ae-divider" }, [], null));
const __c_19 = [];
__c_19.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"primary"} ae-btn-size-${"md"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: copy_ai_spec, onKeyDown: null }, [String((() => { if (state.spanish) {
return "Copiar guía para IA";
} else {
return "Copy agent reference";
} })())], null));
const __c_21 = [];
__c_21.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"secondary"} ae-btn-size-${"sm"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: async () => {
return (await go("agents"));
}, onKeyDown: null }, [String((() => { if (state.spanish) {
return "Guía MCP";
} else {
return "MCP guide";
} })())], null));
__c_21.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"secondary"} ae-btn-size-${"sm"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: async () => {
return (await go("cli"));
}, onKeyDown: null }, [String((() => { if (state.spanish) {
return "Comandos";
} else {
return "Commands";
} })())], null));
__c_19.push(__ae_h("div", { className: `ae-row ae-row-compact-${"wrap"}`, style: `gap:${8}px` }, __c_21, null));
if ((state.spec_copies > 0)) {
__c_19.push(__ae_h("p", { className: "ae-subheading" }, [String((() => { if (state.spanish) {
return `Copias en esta sesión · ${state.spec_copies}`;
} else {
return `Spec copied ${state.spec_copies}x this session`;
} })())], null));
}
__c_13.push(__ae_h("div", { className: `ae-col`, style: `gap:${8}px` }, __c_19, null));
__c_3.push(__ae_h("div", { className: `ae-col ae-hide-${(() => { if (state.menu_open) {
  return "none";
} else {
  return "mobile";
} })()}`, style: `gap:${12}px` }, __c_13, null));
__c_2.push(__ae_h("div", { className: `ae-col`, style: `gap:${14}px` }, __c_3, null));
__c_1.push(__ae_h("div", { className: `ae-card ae-card-${"sidebar"}`, style: `padding:${18}px` }, __c_2, null));
const __c_25 = [];
if ((!__ae_is_empty(state.search_query.trim()))) {
const __c_26 = [];
const __c_27 = [];
const __c_28 = [];
__c_28.push(__ae_h("p", { className: "ae-subheading" }, [String((() => { if (state.spanish) {
return `Resultados para «${state.search_query}» (${__ae_len(derived_search_hits())})`;
} else {
return `Results for "${state.search_query}" (${__ae_len(derived_search_hits())})`;
} })())], null));
__c_28.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"ghost"} ae-btn-size-${"sm"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: clear_search, onKeyDown: null }, [String((() => { if (state.spanish) {
return "Limpiar";
} else {
return "Clear";
} })())], null));
__c_27.push(__ae_h("div", { className: `ae-row ae-row-compact-${"wrap"}`, style: `justify-content:${(v => v === "between" ? "space-between" : v === "end" ? "flex-end" : v === "center" ? "center" : "flex-start")("between")};align-items:${"center"}` }, __c_28, null));
if (__ae_is_empty(derived_search_hits())) {
__c_27.push(__ae_h("div", { className: "ae-empty" }, [__ae_h("div", { className: "ae-empty-title" }, [String((() => { if (state.spanish) {
return "Sin resultados";
} else {
return "No matching sections";
} })())]), __ae_h("div", { className: "ae-empty-sub" }, [String((() => { if (state.spanish) {
return "Prueba con permisos, openapi, @ref, CodeBlock, orkalio_context, E0301 o SQLite.";
} else {
return "Try openapi, @ref, @cache, CodeBlock, orkalio_context, E0301 or SQLite.";
} })())]), ...(Array.isArray([]) && [].length ? [__ae_h("div", { className: "ae-empty-actions" }, [])] : [])], null));
} else {
const __c_32 = [];
let __fi_33 = 0;
for (const hit of derived_search_hits()) {
const __fk_33 = (hit && typeof hit === "object" && hit.id != null) ? String(hit.id) : String(__fi_33++);
const __c_34 = [];
const __c_35 = [];
const __c_36 = [];
__c_36.push(__ae_h("span", { className: `ae-badge ae-badge-${"accent"}`, "data-ae-id": null }, [String(`${hit.num} · ${hit.title}`)], null));
__c_36.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"secondary"} ae-btn-size-${"sm"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: async () => {
return (await go(hit.slug));
}, onKeyDown: null }, [String((() => { if (state.spanish) {
return "Abrir →";
} else {
return "Open ->";
} })())], null));
__c_35.push(__ae_h("div", { className: `ae-row ae-row-compact-${"wrap"}`, style: `justify-content:${(v => v === "between" ? "space-between" : v === "end" ? "flex-end" : v === "center" ? "center" : "flex-start")("between")};align-items:${"center"}` }, __c_36, null));
__c_35.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(true) ? " ae-muted" : ""}` }, [String(hit.lead)], null));
__c_34.push(__ae_h("div", { className: `ae-col`, style: `gap:${8}px` }, __c_35, null));
__c_32.push(__ae_h("div", { className: `ae-card ae-card-${"default"} ae-r-${"md"}`, style: `padding:${14}px` }, __c_34, hit.id));
}
__c_27.push(__ae_h("div", { className: `ae-grid`, style: `--ae-cols:${2};gap:${10}px` }, __c_32, null));
}
__c_26.push(__ae_h("div", { className: `ae-col`, style: `gap:${12}px` }, __c_27, null));
__c_25.push(__ae_h("div", { className: `ae-card ae-card-${"default"} ae-r-${"lg"} ae-tone-${"accent"}`, style: `padding:${18}px` }, __c_26, null));
}
const __c_40 = [];
const __c_41 = [];
__c_41.push(__ae_h("span", { className: `ae-badge ae-badge-${"success"}`, "data-ae-id": null }, [String(derived_current().eyebrow)], null));
__c_41.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"secondary"} ae-btn-size-${"sm"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: () => {
state.spanish = (!state.spanish); __ae_schedule();
}, onKeyDown: null }, [String((() => { if (state.spanish) {
return "English";
} else {
return "Español";
} })())], null));
__c_40.push(__ae_h("div", { className: `ae-row ae-row-compact-${"wrap"}`, style: `justify-content:${(v => v === "between" ? "space-between" : v === "end" ? "flex-end" : v === "center" ? "center" : "flex-start")("between")};align-items:${"center"}` }, __c_41, null));
__c_40.push(__ae_h("h1", { className: "ae-heading", "data-ae-id": "section-title", tabindex: -1 }, [String(derived_current().title)], null));
__c_40.push(__ae_h("p", { className: "ae-subheading" }, [String(derived_current().lead)], null));
__c_25.push(__ae_h("div", { className: `ae-col`, style: `gap:${8}px` }, __c_40, null));
if (__ae_eq(state.active_slug, "playground")) {
const __c_46 = [];
const __c_47 = [];
const __c_48 = [];
const __c_49 = [];
__c_49.push(__ae_h("p", { className: "ae-subheading" }, [String((() => { if (state.spanish) {
return "Prueba el compilador";
} else {
return "Try the compiler";
} })())], null));
__c_49.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(true) ? " ae-muted" : ""}` }, [String((() => { if (state.spanish) {
return "Edita el ejemplo, elige un comando y ejecútalo en el servidor local. En la versión estática puedes leer y copiar el código.";
} else {
return "Edit the sample, choose a command and run it on the local docs server. Static hosting supports reading the samples only.";
} })())], null));
__c_48.push(__ae_h("div", { className: `ae-col`, style: `gap:${2}px` }, __c_49, null));
{ const __tabItems = Array.isArray(["Check", "Context", "Migrate", "OpenAPI", "Bench"]) ? ["Check", "Context", "Migrate", "OpenAPI", "Bench"] : []; const __tabActive = String(state.play_mode); const __tabCb = set_play_mode; __c_48.push(__ae_h("div", { className: "ae-tabs", role: "tablist", "data-ae-id": null }, __tabItems.map((__t, __i) => { const __tv = String(__t); const __sel = __tv === __tabActive; return __ae_h("button", { type: "button", role: "tab", "aria-selected": String(__sel), tabindex: __sel || (__i === 0 && !__tabItems.some(t => String(t) === __tabActive)) ? 0 : -1, onKeyDown: __ae_tabKey, className: __sel ? "ae-tab ae-tab-active" : "ae-tab", onClick: (event) => { event.currentTarget.focus(); if (typeof __tabCb === "function") __tabCb(__tv); } }, [__tv], __tv); }), null)); }
__c_47.push(__ae_h("div", { className: `ae-row ae-row-compact-${"wrap"}`, style: `justify-content:${(v => v === "between" ? "space-between" : v === "end" ? "flex-end" : v === "center" ? "center" : "flex-start")("between")};align-items:${"center"}` }, __c_48, null));
const __c_53 = [];
__c_53.push(__ae_h("p", { className: "ae-subheading" }, [String((() => { if (state.spanish) {
return "Ejemplos";
} else {
return "Samples";
} })())], null));
__c_53.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"secondary"} ae-btn-size-${"sm"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: async () => {
return (await load_preset("Task REST"));
}, onKeyDown: null }, [String("Task REST")], null));
__c_53.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"secondary"} ae-btn-size-${"sm"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: async () => {
return (await load_preset("AI Extract"));
}, onKeyDown: null }, [String("AI Extract")], null));
__c_53.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"secondary"} ae-btn-size-${"sm"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: async () => {
return (await load_preset("WebSocket Chat"));
}, onKeyDown: null }, [String("WebSocket Chat")], null));
__c_53.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"secondary"} ae-btn-size-${"sm"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: async () => {
return (await load_preset("FK + Optimistic"));
}, onKeyDown: null }, [String("FK + Optimistic")], null));
__c_47.push(__ae_h("div", { className: `ae-row ae-row-compact-${"wrap"}`, style: `gap:${8}px;align-items:${"center"}` }, __c_53, null));
__c_47.push(__ae_h("textarea", { className: "ae-textarea", rows: Number(12) || 3, value: state.play_code, placeholder: (() => { if (state.spanish) {
return "Escribe código Orkalio (.oki)…";
} else {
return "Write Orkalio (.oki) code here...";
} })(), "aria-label": (() => { if (state.spanish) {
return "Editor de Orkalio";
} else {
return "Orkalio playground editor";
} })(), disabled: Boolean(false), maxLength: 16000, "data-ae-id": null, onCompositionStart: (e) => { e.target.__aeComposing = true; }, onCompositionEnd: (e) => { e.target.__aeComposing = false; state.play_code = e.target.value; __ae_schedule(); }, onInput: (e) => { state.play_code = e.target.value; if (!e.isComposing) __ae_schedule(); }, onKeyDown: null }, [], "__ae_form_59"));
const __c_60 = [];
__c_60.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"primary"} ae-btn-size-${"md"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(state.play_running), "data-ae-id": null, "aria-label": null, onClick: run_play, onKeyDown: null }, [String((() => { if (state.spanish) {
return `Ejecutar orkalio ${String(state.play_mode).toLowerCase()}`;
} else {
return `Run orkalio ${String(state.play_mode).toLowerCase()}`;
} })())], null));
if (state.play_running) {
__c_60.push(__ae_h("div", { className: `ae-spinner ae-spinner-${"sm"}`, role: "status", "aria-live": "polite" }, [__ae_h("span", { className: "ae-spinner-ring" }, []), ...(String((() => { if (state.spanish) {
return "Ejecutando el compilador…";
} else {
return "Running Rust compiler...";
} })()) ? [__ae_h("span", { className: "ae-spinner-label" }, [String((() => { if (state.spanish) {
return "Ejecutando el compilador…";
} else {
return "Running Rust compiler...";
} })())])] : [])], null));
} else {
__c_60.push(__ae_h("span", { className: `ae-badge ae-badge-${"accent"}`, "data-ae-id": null }, [String("Local · 16 KB · 3 s")], null));
}
__c_47.push(__ae_h("div", { className: `ae-row ae-row-compact-${"wrap"}`, style: `justify-content:${(v => v === "between" ? "space-between" : v === "end" ? "flex-end" : v === "center" ? "center" : "flex-start")("between")};align-items:${"center"}` }, __c_60, null));
{ const __cbCode = String((() => { if (__ae_is_empty(state.play_output)) {
if (state.spanish) {
return "// Elige un ejemplo y ejecuta el compilador local.";
} else {
return "// Choose a sample and run the local compiler.";
}
} else {
return state.play_output;
} })()); const __cbLang = String("sh"); const __cbTitle = String((() => { if (state.spanish) {
return `Resultado de orkalio ${String(state.play_mode).toLowerCase()}`;
} else {
return `Compiler Output (orkalio ${String(state.play_mode).toLowerCase()})`;
} })()) || __cbLang; const __cbCopy = Boolean(true); __c_47.push(__ae_h("div", { className: "ae-codeblock" }, [__ae_h("div", { className: "ae-codeblock-head" }, [__ae_h("span", { className: "ae-codeblock-title" }, [__cbTitle]), ...(__cbCopy ? [__ae_h("button", { type: "button", className: "ae-codeblock-copy", onClick: () => { ui.copy(__cbCode); ui.toast("Copied to clipboard"); } }, ["Copy"])] : [])]), __ae_h("pre", { className: "ae-codeblock-pre" }, [__ae_h("code", { className: `ae-codeblock-code ae-lang-${__cbLang}` }, __ae_hlCode(__cbCode, __cbLang))])], null)); }
__c_46.push(__ae_h("div", { className: `ae-col`, style: `gap:${14}px` }, __c_47, null));
__c_25.push(__ae_h("div", { className: `ae-card ae-card-${"default"} ae-r-${"lg"}`, style: `padding:${20}px` }, __c_46, null));
}
if (__ae_eq(state.active_slug, "overview")) {
const __c_65 = [];
__c_65.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String(derived_current().callout)], null));
__c_65.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String((() => { if (state.spanish) {
return "Desde el código fuente del compilador, con Rust y Cargo instalados, ejecuta estos comandos.";
} else {
return "From the compiler source folder, with Rust and Cargo installed, run these commands.";
} })())], null));
{ const __cbCode = String("cargo install --path . --bin orkalio\norkalio doctor"); const __cbLang = String("sh"); const __cbTitle = String("Terminal") || __cbLang; const __cbCopy = Boolean(true); __c_65.push(__ae_h("div", { className: "ae-codeblock" }, [__ae_h("div", { className: "ae-codeblock-head" }, [__ae_h("span", { className: "ae-codeblock-title" }, [__cbTitle]), ...(__cbCopy ? [__ae_h("button", { type: "button", className: "ae-codeblock-copy", onClick: () => { ui.copy(__cbCode); ui.toast("Copied to clipboard"); } }, ["Copy"])] : [])]), __ae_h("pre", { className: "ae-codeblock-pre" }, [__ae_h("code", { className: `ae-codeblock-code ae-lang-${__cbLang}` }, __ae_hlCode(__cbCode, __cbLang))])], null)); }
__c_65.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(true) ? " ae-muted" : ""}` }, [String((() => { if (state.spanish) {
return "Si usas el ZIP, abre la carpeta descomprimida y ejecuta export PATH=\"$PWD/bin:$PATH\" en la terminal.";
} else {
return "From the unpacked ZIP folder, run export PATH=\"$PWD/bin:$PATH\" in your terminal.";
} })())], null));
__c_25.push(__ae_h("details", { className: "ae-accordion", open: Boolean(false) ? "open" : undefined }, [__ae_h("summary", { className: "ae-accordion-head" }, [String((() => { if (state.spanish) {
return "¿Cómo instalo Orkalio?";
} else {
return "How do I install Orkalio?";
} })())]), __ae_h("div", { className: "ae-accordion-body" }, __c_65)], null));
} else {
__c_25.push(__ae_h("div", { className: `ae-banner ae-banner-${"info"}` }, [__ae_h("span", { className: "ae-banner-msg", role: "status", "aria-live": "polite" }, [String(derived_current().callout)]), ...(Array.isArray([]) && [].length ? [__ae_h("div", { className: "ae-banner-actions" }, [])] : [])], null));
}
{ const __cbCode = String(derived_current().snippet_code); const __cbLang = String(derived_current().snippet_lang); const __cbTitle = String(derived_current().snippet_title) || __cbLang; const __cbCopy = Boolean(true); __c_25.push(__ae_h("div", { className: "ae-codeblock" }, [__ae_h("div", { className: "ae-codeblock-head" }, [__ae_h("span", { className: "ae-codeblock-title" }, [__cbTitle]), ...(__cbCopy ? [__ae_h("button", { type: "button", className: "ae-codeblock-copy", onClick: () => { ui.copy(__cbCode); ui.toast("Copied to clipboard"); } }, ["Copy"])] : [])]), __ae_h("pre", { className: "ae-codeblock-pre" }, [__ae_h("code", { className: `ae-codeblock-code ae-lang-${__cbLang}` }, __ae_hlCode(__cbCode, __cbLang))])], null)); }
if (__ae_eq(state.active_slug, "overview")) {
const __c_72 = [];
__c_72.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String((() => { if (state.spanish) {
return "Abre app.oki en la raíz. El manifiesto orkalio.json indica el archivo de entrada y el destino de compilación. El ejemplo importa los módulos de src sin escribir la extensión.";
} else {
return "Open app.oki at the root. The manifest orkalio.json records the entry file and the target. These imports refer to .oki files under src.";
} })())], null));
{ const __cbCode = String("import \"./src/models\"\nimport \"./src/services\"\nimport \"./src/views\""); const __cbLang = String("oki"); const __cbTitle = String("app.oki") || __cbLang; const __cbCopy = Boolean(true); __c_72.push(__ae_h("div", { className: "ae-codeblock" }, [__ae_h("div", { className: "ae-codeblock-head" }, [__ae_h("span", { className: "ae-codeblock-title" }, [__cbTitle]), ...(__cbCopy ? [__ae_h("button", { type: "button", className: "ae-codeblock-copy", onClick: () => { ui.copy(__cbCode); ui.toast("Copied to clipboard"); } }, ["Copy"])] : [])]), __ae_h("pre", { className: "ae-codeblock-pre" }, [__ae_h("code", { className: `ae-codeblock-code ae-lang-${__cbLang}` }, __ae_hlCode(__cbCode, __cbLang))])], null)); }
__c_72.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String((() => { if (state.spanish) {
return "Al importar sin extensión, se busca primero la extensión del archivo actual. En proyectos mixtos usa la extensión explícita si dos archivos comparten nombre.";
} else {
return "The importing file’s extension is tried first. Use an explicit extension to distinguish modules with the same name.";
} })())], null));
__c_25.push(__ae_h("details", { className: "ae-accordion", open: Boolean(false) ? "open" : undefined }, [__ae_h("summary", { className: "ae-accordion-head" }, [String((() => { if (state.spanish) {
return "Archivos .oki e importaciones";
} else {
return "Files and imports";
} })())]), __ae_h("div", { className: "ae-accordion-body" }, __c_72)], null));
const __c_76 = [];
__c_76.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String((() => { if (state.spanish) {
return "Instala el VSIX desde el menú Extensiones. Si hace falta, configura orkalio.binaryPath con la ruta absoluta del compilador y recarga la ventana. Abre el proyecto en una carpeta de confianza.";
} else {
return "Install the VSIX from Extensions. If needed, set orkalio.binaryPath to the absolute compiler path and reload the editor. Open a trusted project folder.";
} })())], null));
__c_76.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(true) ? " ae-muted" : ""}` }, [String("Orkalio: New Project · Orkalio: Generate Module · Orkalio: Verify Project")], null));
__c_25.push(__ae_h("details", { className: "ae-accordion", open: Boolean(false) ? "open" : undefined }, [__ae_h("summary", { className: "ae-accordion-head" }, [String((() => { if (state.spanish) {
return "VS Code y Cursor";
} else {
return "VS Code and Cursor";
} })())]), __ae_h("div", { className: "ae-accordion-body" }, __c_76)], null));
const __c_79 = [];
__c_79.push(__view_StarterGuide({ spanish: state.spanish }, `s80`, __compCtx));
__c_25.push(__ae_h("details", { className: "ae-accordion", open: Boolean(false) ? "open" : undefined }, [__ae_h("summary", { className: "ae-accordion-head" }, [String((() => { if (state.spanish) {
return "Otras plantillas para API, web, móvil y más";
} else {
return "More starters for API, web, mobile and other projects";
} })())]), __ae_h("div", { className: "ae-accordion-body" }, __c_79)], null));
const __c_81 = [];
__c_81.push(__ae_h("p", { className: "ae-subheading" }, [String((() => { if (state.spanish) {
return "2. Prueba un cambio";
} else {
return "2. Make a change";
} })())], null));
let __fi_83 = 0;
for (const step of derived_current().highlights) {
const __fk_83 = (step && typeof step === "object" && step.id != null) ? String(step.id) : String(__fi_83++);
__c_81.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String(step)], null));
}
__c_25.push(__ae_h("div", { className: `ae-col`, style: `gap:${10}px` }, __c_81, null));
const __c_85 = [];
__c_85.push(__ae_h("p", { className: "ae-subheading" }, [String((() => { if (state.spanish) {
return "3. Verifica tu app";
} else {
return "3. Check your app";
} })())], null));
__c_85.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String((() => { if (state.spanish) {
return "Detén el servidor con Ctrl+C y ejecuta estos comandos en la misma carpeta.";
} else {
return "Stop the server with Ctrl+C and run these commands in the same folder.";
} })())], null));
{ const __cbCode = String("orkalio verify --minify"); const __cbLang = String("sh"); const __cbTitle = String("Terminal") || __cbLang; const __cbCopy = Boolean(true); __c_85.push(__ae_h("div", { className: "ae-codeblock" }, [__ae_h("div", { className: "ae-codeblock-head" }, [__ae_h("span", { className: "ae-codeblock-title" }, [__cbTitle]), ...(__cbCopy ? [__ae_h("button", { type: "button", className: "ae-codeblock-copy", onClick: () => { ui.copy(__cbCode); ui.toast("Copied to clipboard"); } }, ["Copy"])] : [])]), __ae_h("pre", { className: "ae-codeblock-pre" }, [__ae_h("code", { className: `ae-codeblock-code ae-lang-${__cbLang}` }, __ae_hlCode(__cbCode, __cbLang))])], null)); }
__c_85.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(true) ? " ae-muted" : ""}` }, [String((() => { if (state.spanish) {
return "Verás los resultados de las pruebas y los archivos compilados en dist/.";
} else {
return "Look for the test results in your terminal and the compiled files in dist/.";
} })())], null));
__c_25.push(__ae_h("div", { className: `ae-col`, style: `gap:${10}px` }, __c_85, null));
const __c_90 = [];
__c_90.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"primary"} ae-btn-size-${"md"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: async () => {
return (await go("cli"));
}, onKeyDown: null }, [String((() => { if (state.spanish) {
return "Ver comandos";
} else {
return "Explore commands";
} })())], null));
__c_90.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"secondary"} ae-btn-size-${"md"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: async () => {
return (await go("playground"));
}, onKeyDown: null }, [String((() => { if (state.spanish) {
return "Abrir playground";
} else {
return "Open playground";
} })())], null));
__c_25.push(__ae_h("div", { className: `ae-row ae-row-compact-${"wrap"}`, style: `gap:${10}px` }, __c_90, null));
} else {
__c_25.push(__view_SectionHighlights({ items: derived_current().highlights }, `s93`, __compCtx));
}
if (__ae_eq(state.active_slug, "store")) {
__c_25.push(__ae_h("p", { className: "ae-subheading" }, [String((() => { if (state.spanish) {
return "4. Añade un producto en otra terminal";
} else {
return "4. Create a product in another terminal";
} })())], null));
{ const __cbCode = String("curl -X POST http://localhost:3000/api/products -H 'Content-Type: application/json' -d '{\"name\":\"Café\"}'\ncurl http://localhost:3000/api/products"); const __cbLang = String("sh"); const __cbTitle = String("HTTP") || __cbLang; const __cbCopy = Boolean(true); __c_25.push(__ae_h("div", { className: "ae-codeblock" }, [__ae_h("div", { className: "ae-codeblock-head" }, [__ae_h("span", { className: "ae-codeblock-title" }, [__cbTitle]), ...(__cbCopy ? [__ae_h("button", { type: "button", className: "ae-codeblock-copy", onClick: () => { ui.copy(__cbCode); ui.toast("Copied to clipboard"); } }, ["Copy"])] : [])]), __ae_h("pre", { className: "ae-codeblock-pre" }, [__ae_h("code", { className: `ae-codeblock-code ae-lang-${__cbLang}` }, __ae_hlCode(__cbCode, __cbLang))])], null)); }
__c_25.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String((() => { if (state.spanish) {
return "Busca Café en la lista. Para detener el servidor, vuelve a la primera terminal y pulsa Ctrl+C.";
} else {
return "Look for Café in the list. Return to the first terminal and press Ctrl+C to stop the server.";
} })())], null));
}
if (__ae_eq(state.active_slug, "api")) {
const __c_97 = [];
__c_97.push(__ae_h("p", { className: "ae-subheading" }, [String((() => { if (state.spanish) {
return "Procesa tareas en segundo plano";
} else {
return "Run a background worker";
} })())], null));
__c_97.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String((() => { if (state.spanish) {
return "Guarda un artículo y procesa su título en segundo plano. Crea la plantilla y deja el servidor en ejecución.";
} else {
return "Save an article and process its title in the background. Create the starter and leave the server running.";
} })())], null));
{ const __cbCode = String((() => { if (state.spanish) {
return "orkalio new worker articulos --es\ncd articulos\norkalio dev";
} else {
return "orkalio new worker articles\ncd articles\norkalio dev";
} })()); const __cbLang = String("sh"); const __cbTitle = String("Terminal 1") || __cbLang; const __cbCopy = Boolean(true); __c_97.push(__ae_h("div", { className: "ae-codeblock" }, [__ae_h("div", { className: "ae-codeblock-head" }, [__ae_h("span", { className: "ae-codeblock-title" }, [__cbTitle]), ...(__cbCopy ? [__ae_h("button", { type: "button", className: "ae-codeblock-copy", onClick: () => { ui.copy(__cbCode); ui.toast("Copied to clipboard"); } }, ["Copy"])] : [])]), __ae_h("pre", { className: "ae-codeblock-pre" }, [__ae_h("code", { className: `ae-codeblock-code ae-lang-${__cbLang}` }, __ae_hlCode(__cbCode, __cbLang))])], null)); }
{ const __cbCode = String("curl -X POST http://localhost:3000/api/articles -H 'Content-Type: application/json' -d '{\"title\":\"Hello World\"}'\ncurl http://localhost:3000/_orkalio/queues"); const __cbLang = String("sh"); const __cbTitle = String("Terminal 2") || __cbLang; const __cbCopy = Boolean(true); __c_97.push(__ae_h("div", { className: "ae-codeblock" }, [__ae_h("div", { className: "ae-codeblock-head" }, [__ae_h("span", { className: "ae-codeblock-title" }, [__cbTitle]), ...(__cbCopy ? [__ae_h("button", { type: "button", className: "ae-codeblock-copy", onClick: () => { ui.copy(__cbCode); ui.toast("Copied to clipboard"); } }, ["Copy"])] : [])]), __ae_h("pre", { className: "ae-codeblock-pre" }, [__ae_h("code", { className: `ae-codeblock-code ae-lang-${__cbLang}` }, __ae_hlCode(__cbCode, __cbLang))])], null)); }
__c_97.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String((() => { if (state.spanish) {
return "Consulta GET /api/articles/:id con el ID devuelto. El slug pasará a hello-world. La cola conserva los trabajos al reiniciar si storage indica sqlite y reutilizas el mismo archivo.";
} else {
return "Use the returned ID in GET /api/articles/:id. The slug changes to hello-world. If storage is sqlite, jobs survive restarts with the same database file.";
} })())], null));
__c_97.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(true) ? " ae-muted" : ""}` }, [String((() => { if (state.spanish) {
return "Una tarea puede llegar dos veces. Comprueba primero si el artículo ya tiene slug. @retries 2 permite dos intentos en total. Usa queue.retry(id) con el ID de una tarea agotada para reactivarla.";
} else {
return "Delivery can repeat. Check for a slug before saving. @retries 2 allows two attempts in total. Use queue.retry(id) with the ID of a dead job to replay it.";
} })())], null));
__c_25.push(__ae_h("div", { className: `ae-col`, style: `gap:${10}px` }, __c_97, null));
}
if (__ae_eq(state.active_slug, "ui")) {
const __c_104 = [];
const __c_105 = [];
const __c_106 = [];
__c_106.push(__ae_h("p", { className: "ae-subheading" }, [String((() => { if (state.spanish) {
return "46 componentes para web y móvil";
} else {
return "46 components for web and mobile";
} })())], null));
{ const __tabItems = Array.isArray(["Layout (8)", "Display (20)", "Controls (7)", "Motion (5)", "Canvas (6)"]) ? ["Layout (8)", "Display (20)", "Controls (7)", "Motion (5)", "Canvas (6)"] : []; const __tabActive = String(state.ui_cat); const __tabCb = set_ui_cat; __c_106.push(__ae_h("div", { className: "ae-tabs", role: "tablist", "data-ae-id": null }, __tabItems.map((__t, __i) => { const __tv = String(__t); const __sel = __tv === __tabActive; return __ae_h("button", { type: "button", role: "tab", "aria-selected": String(__sel), tabindex: __sel || (__i === 0 && !__tabItems.some(t => String(t) === __tabActive)) ? 0 : -1, onKeyDown: __ae_tabKey, className: __sel ? "ae-tab ae-tab-active" : "ae-tab", onClick: (event) => { event.currentTarget.focus(); if (typeof __tabCb === "function") __tabCb(__tv); } }, [__tv], __tv); }), null)); }
__c_105.push(__ae_h("div", { className: `ae-row ae-row-compact-${"wrap"}`, style: `justify-content:${(v => v === "between" ? "space-between" : v === "end" ? "flex-end" : v === "center" ? "center" : "flex-start")("between")};align-items:${"center"}` }, __c_106, null));
if (__ae_eq(state.ui_cat, "Canvas (6)")) {
__c_105.push(__view_MoonLesson({ spanish: state.spanish }, `s109`, __compCtx));
}
if (__ae_eq(state.ui_cat, "Motion (5)")) {
__c_105.push(__view_NorthernLights({ spanish: state.spanish }, `s110`, __compCtx));
}
{ const __tCols = Array.isArray((() => { if (state.spanish) {
return ["Componente", "Propiedades", "Comportamiento por plataforma"];
} else {
return ["Primitive(s)", "Key Props", "Cross-Platform Behavior"];
} })()) ? (() => { if (state.spanish) {
return ["Componente", "Propiedades", "Comportamiento por plataforma"];
} else {
return ["Primitive(s)", "Key Props", "Cross-Platform Behavior"];
} })() : []; const __tRows = Array.isArray(ui_catalog_rows(state.ui_cat)) ? ui_catalog_rows(state.ui_cat) : []; const __tEmpty = String("Sin registros"); __c_105.push(__ae_h("div", { className: "ae-table-wrap" }, [__ae_h("table", { className: "ae-table" }, [__ae_h("thead", {}, [__ae_h("tr", {}, __tCols.map((__c) => __ae_h("th", {}, [String(__c)])))]), __ae_h("tbody", {}, __tRows.length ? __tRows.map((__r, __ri) => __ae_h("tr", {}, (Array.isArray(__r) ? __r : []).map((__cell) => __ae_h("td", {}, [String(__cell ?? "")])), String(__ri))) : [__ae_h("tr", { className: "ae-table-empty-row" }, [__ae_h("td", { colSpan: String(Math.max(1, __tCols.length)) }, [__tEmpty])])])])], null)); }
__c_104.push(__ae_h("div", { className: `ae-col`, style: `gap:${14}px` }, __c_105, null));
__c_25.push(__ae_h("div", { className: `ae-card ae-card-${"default"} ae-r-${"lg"}`, style: `padding:${18}px` }, __c_104, null));
}
if (__ae_eq(state.active_slug, "agents")) {
const __c_112 = [];
__c_112.push(__ae_h("p", { className: "ae-subheading" }, [String((() => { if (state.spanish) {
return "Crea una API desde tu agente";
} else {
return "Create an API from your agent";
} })())], null));
__c_112.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String((() => { if (state.spanish) {
return "Configura tu cliente para iniciar orkalio mcp por stdio en la carpeta de trabajo. Revisa el plan antes de crear cada archivo. Añade es con valor true a orkalio_plan y orkalio_new para recibir la guía del proyecto en español.";
} else {
return "Configure your client to launch orkalio mcp over stdio in your workspace. Inspect each plan before applying it. Set es to true on orkalio_plan and orkalio_new for Spanish starter guides.";
} })())], null));
__c_112.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(true) ? " ae-muted" : ""}` }, [String((() => { if (state.spanish) {
return "El archivo llms.txt de la carpeta del portal contiene la referencia para modelos. En la terminal puedes consultarla con orkalio spec.";
} else {
return "Find the agent reference in llms.txt in the portal folder, or run orkalio spec.";
} })())], null));
{ const __cbCode = String("[\n  { \"name\": \"orkalio_plan\", \"arguments\": { \"template\": \"api\", \"name\": \"shop\" } },\n  { \"name\": \"orkalio_new\", \"arguments\": { \"template\": \"api\", \"name\": \"shop\" } },\n  { \"name\": \"orkalio_plan\", \"arguments\": { \"dir\": \"shop\", \"kind\": \"crud\", \"name\": \"Product\" } },\n  { \"name\": \"orkalio_generate\", \"arguments\": { \"dir\": \"shop\", \"kind\": \"crud\", \"name\": \"Product\" } },\n  { \"name\": \"orkalio_verify\", \"arguments\": { \"dir\": \"shop\", \"minify\": true } }\n]"); const __cbLang = String("json"); const __cbTitle = String("MCP") || __cbLang; const __cbCopy = Boolean(true); __c_112.push(__ae_h("div", { className: "ae-codeblock" }, [__ae_h("div", { className: "ae-codeblock-head" }, [__ae_h("span", { className: "ae-codeblock-title" }, [__cbTitle]), ...(__cbCopy ? [__ae_h("button", { type: "button", className: "ae-codeblock-copy", onClick: () => { ui.copy(__cbCode); ui.toast("Copied to clipboard"); } }, ["Copy"])] : [])]), __ae_h("pre", { className: "ae-codeblock-pre" }, [__ae_h("code", { className: `ae-codeblock-code ae-lang-${__cbLang}` }, __ae_hlCode(__cbCode, __cbLang))])], null)); }
__c_112.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(true) ? " ae-muted" : ""}` }, [String((() => { if (state.spanish) {
return "Usa cada objeto como parámetros de una llamada tools/call. Verás cuatro pruebas aprobadas y el servidor en shop/dist/server.";
} else {
return "Send each object as the params of one tools/call request. Expect four tests and a server in shop/dist/server.";
} })())], null));
__c_25.push(__ae_h("div", { className: `ae-col`, style: `gap:${10}px` }, __c_112, null));
const __c_118 = [];
const __c_119 = [];
__c_119.push(__ae_h("p", { className: "ae-subheading" }, [String((() => { if (state.spanish) {
return "Herramientas MCP";
} else {
return "MCP tools";
} })())], null));
{ const __tCols = Array.isArray((() => { if (state.spanish) {
return ["Herramienta", "Función"];
} else {
return ["Tool", "Purpose"];
} })()) ? (() => { if (state.spanish) {
return ["Herramienta", "Función"];
} else {
return ["Tool", "Purpose"];
} })() : []; const __tRows = Array.isArray(all_mcp_tools().map((t) => ([t.name, t.summary]))) ? all_mcp_tools().map((t) => ([t.name, t.summary])) : []; const __tEmpty = String("Sin registros"); __c_119.push(__ae_h("div", { className: "ae-table-wrap" }, [__ae_h("table", { className: "ae-table" }, [__ae_h("thead", {}, [__ae_h("tr", {}, __tCols.map((__c) => __ae_h("th", {}, [String(__c)])))]), __ae_h("tbody", {}, __tRows.length ? __tRows.map((__r, __ri) => __ae_h("tr", {}, (Array.isArray(__r) ? __r : []).map((__cell) => __ae_h("td", {}, [String(__cell ?? "")])), String(__ri))) : [__ae_h("tr", { className: "ae-table-empty-row" }, [__ae_h("td", { colSpan: String(Math.max(1, __tCols.length)) }, [__tEmpty])])])])], null)); }
__c_118.push(__ae_h("div", { className: `ae-col`, style: `gap:${14}px` }, __c_119, null));
__c_25.push(__ae_h("div", { className: `ae-card ae-card-${"default"} ae-r-${"lg"}`, style: `padding:${18}px` }, __c_118, null));
}
if (__ae_eq(state.active_slug, "cli")) {
const __c_122 = [];
{ const __cbCode = String("orkalio new api shop\ncd shop\norkalio generate crud Product --dry-run\norkalio generate crud Product\norkalio verify --minify"); const __cbLang = String("sh"); const __cbTitle = String("Terminal") || __cbLang; const __cbCopy = Boolean(true); __c_122.push(__ae_h("div", { className: "ae-codeblock" }, [__ae_h("div", { className: "ae-codeblock-head" }, [__ae_h("span", { className: "ae-codeblock-title" }, [__cbTitle]), ...(__cbCopy ? [__ae_h("button", { type: "button", className: "ae-codeblock-copy", onClick: () => { ui.copy(__cbCode); ui.toast("Copied to clipboard"); } }, ["Copy"])] : [])]), __ae_h("pre", { className: "ae-codeblock-pre" }, [__ae_h("code", { className: `ae-codeblock-code ae-lang-${__cbLang}` }, __ae_hlCode(__cbCode, __cbLang))])], null)); }
__c_122.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String((() => { if (state.spanish) {
return "Abre src/product.oki y revisa las rutas públicas antes de compartir el servidor.";
} else {
return "Inspect the public routes in src/product.oki before sharing the server.";
} })())], null));
__c_25.push(__ae_h("details", { className: "ae-accordion", open: Boolean(false) ? "open" : undefined }, [__ae_h("summary", { className: "ae-accordion-head" }, [String((() => { if (state.spanish) {
return "Agrega productos a una API";
} else {
return "Add products to an API";
} })())]), __ae_h("div", { className: "ae-accordion-body" }, __c_122)], null));
const __c_125 = [];
__c_125.push(__view_StarterGuide({ spanish: state.spanish }, `s126`, __compCtx));
__c_25.push(__ae_h("details", { className: "ae-accordion", open: Boolean(false) ? "open" : undefined }, [__ae_h("summary", { className: "ae-accordion-head" }, [String((() => { if (state.spanish) {
return "Crear un proyecto con orkalio new";
} else {
return "Start a project with orkalio new";
} })())]), __ae_h("div", { className: "ae-accordion-body" }, __c_125)], null));
const __c_127 = [];
const __c_128 = [];
__c_128.push(__ae_h("p", { className: "ae-subheading" }, [String((() => { if (state.spanish) {
return "Ejemplos de comandos";
} else {
return "Command examples";
} })())], null));
{ const __tCols = Array.isArray((() => { if (state.spanish) {
return ["Comando", "Ejemplo", "Función"];
} else {
return ["Command", "Example", "Purpose"];
} })()) ? (() => { if (state.spanish) {
return ["Comando", "Ejemplo", "Función"];
} else {
return ["Command", "Example", "Purpose"];
} })() : []; const __tRows = Array.isArray(all_cli_commands(state.spanish).map((c) => ([c.cmd, c.example, c.summary]))) ? all_cli_commands(state.spanish).map((c) => ([c.cmd, c.example, c.summary])) : []; const __tEmpty = String("Sin registros"); __c_128.push(__ae_h("div", { className: "ae-table-wrap" }, [__ae_h("table", { className: "ae-table" }, [__ae_h("thead", {}, [__ae_h("tr", {}, __tCols.map((__c) => __ae_h("th", {}, [String(__c)])))]), __ae_h("tbody", {}, __tRows.length ? __tRows.map((__r, __ri) => __ae_h("tr", {}, (Array.isArray(__r) ? __r : []).map((__cell) => __ae_h("td", {}, [String(__cell ?? "")])), String(__ri))) : [__ae_h("tr", { className: "ae-table-empty-row" }, [__ae_h("td", { colSpan: String(Math.max(1, __tCols.length)) }, [__tEmpty])])])])], null)); }
__c_127.push(__ae_h("div", { className: `ae-col`, style: `gap:${14}px` }, __c_128, null));
__c_25.push(__ae_h("div", { className: `ae-card ae-card-${"default"} ae-r-${"lg"}`, style: `padding:${18}px` }, __c_127, null));
const __c_131 = [];
const __c_132 = [];
const __c_133 = [];
__c_133.push(__ae_h("p", { className: "ae-subheading" }, [String((() => { if (state.spanish) {
return "Códigos de diagnóstico";
} else {
return "Diagnostic codes";
} })())], null));
__c_133.push(__ae_h("input", { type: ("search" || "text"), className: (false) ? "ae-input ae-input-grow" : "ae-input", value: state.err_filter, placeholder: (() => { if (state.spanish) {
return "Filtra por E0301, FK, match…";
} else {
return "Filter error code (e.g. E0301, FK, match)...";
} })(), "aria-label": null, disabled: Boolean(false), "data-ae-id": null, onInput: (e) => { state.err_filter = e.target.value; __ae_schedule(); }, onKeyDown: null }, [], "__ae_form_135"));
__c_132.push(__ae_h("div", { className: `ae-row ae-row-compact-${"wrap"}`, style: `justify-content:${(v => v === "between" ? "space-between" : v === "end" ? "flex-end" : v === "center" ? "center" : "flex-start")("between")};align-items:${"center"}` }, __c_133, null));
{ const __tCols = Array.isArray((() => { if (state.spanish) {
return ["Códigos", "Categoría", "Comprobaciones del compilador"];
} else {
return ["Code Range", "Category", "Compile-Time Checks"];
} })()) ? (() => { if (state.spanish) {
return ["Códigos", "Categoría", "Comprobaciones del compilador"];
} else {
return ["Code Range", "Category", "Compile-Time Checks"];
} })() : []; const __tRows = Array.isArray(derived_filtered_errs().map((e) => ([e.range, e.category, e.details]))) ? derived_filtered_errs().map((e) => ([e.range, e.category, e.details])) : []; const __tEmpty = String((() => { if (state.spanish) {
return "Ningún código coincide con el filtro.";
} else {
return "No error codes matched your filter.";
} })()); __c_132.push(__ae_h("div", { className: "ae-table-wrap" }, [__ae_h("table", { className: "ae-table" }, [__ae_h("thead", {}, [__ae_h("tr", {}, __tCols.map((__c) => __ae_h("th", {}, [String(__c)])))]), __ae_h("tbody", {}, __tRows.length ? __tRows.map((__r, __ri) => __ae_h("tr", {}, (Array.isArray(__r) ? __r : []).map((__cell) => __ae_h("td", {}, [String(__cell ?? "")])), String(__ri))) : [__ae_h("tr", { className: "ae-table-empty-row" }, [__ae_h("td", { colSpan: String(Math.max(1, __tCols.length)) }, [__tEmpty])])])])], null)); }
__c_131.push(__ae_h("div", { className: `ae-col`, style: `gap:${14}px` }, __c_132, null));
__c_25.push(__ae_h("div", { className: `ae-card ae-card-${"default"} ae-r-${"lg"}`, style: `padding:${18}px` }, __c_131, null));
}
if (__ae_eq(state.active_slug, "releases")) {
const __c_137 = [];
__c_137.push(__view_BenchmarkPanel({ spanish: state.spanish }, `s138`, __compCtx));
__c_25.push(__ae_h("details", { className: "ae-accordion", open: Boolean(false) ? "open" : undefined }, [__ae_h("summary", { className: "ae-accordion-head" }, [String((() => { if (state.spanish) {
return "Mediciones de versiones anteriores";
} else {
return "Historical build measurements";
} })())]), __ae_h("div", { className: "ae-accordion-body" }, __c_137)], null));
const __c_139 = [];
let __fi_140 = 0;
for (const rel of all_releases()) {
const __fk_140 = (rel && typeof rel === "object" && rel.id != null) ? String(rel.id) : String(__fi_140++);
const __c_141 = [];
const __c_142 = [];
const __c_143 = [];
__c_143.push(__ae_h("span", { className: `ae-badge ae-badge-${rel.tone}`, "data-ae-id": null }, [String(rel.version)], null));
__c_143.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(false) ? " ae-muted" : ""}` }, [String(rel.title)], null));
__c_142.push(__ae_h("div", { className: `ae-row ae-row-compact-${"wrap"}`, style: `gap:${8}px;align-items:${"center"}` }, __c_143, null));
__c_142.push(__ae_h("span", { className: `ae-text${(false) ? " ae-strike" : ""}${(true) ? " ae-muted" : ""}` }, [String(rel.summary)], null));
__c_141.push(__ae_h("div", { className: `ae-col`, style: `gap:${8}px` }, __c_142, null));
__c_139.push(__ae_h("div", { className: `ae-card ae-card-${"default"} ae-r-${"md"}`, style: `padding:${16}px` }, __c_141, rel.id));
}
__c_25.push(__ae_h("div", { className: `ae-grid`, style: `--ae-cols:${2};gap:${12}px` }, __c_139, null));
}
__c_25.push(__ae_h("hr", { className: "ae-divider" }, [], null));
const __c_148 = [];
if ((derived_cur_idx() > 0)) {
__c_148.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"secondary"} ae-btn-size-${"md"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: go_prev, onKeyDown: null }, [String(`<- ${derived_sections()[(derived_cur_idx() - 1)].title}`)], null));
} else {
__c_148.push(__ae_h("p", { className: "ae-subheading" }, [String((() => { if (state.spanish) {
return "Orkalio · Versión de desarrollo";
} else {
return "Orkalio Docs · Development build";
} })())], null));
}
if (((derived_cur_idx() + 1) < __ae_len(derived_sections()))) {
__c_148.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"primary"} ae-btn-size-${"md"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: go_next, onKeyDown: null }, [String(`${derived_sections()[(derived_cur_idx() + 1)].title} ->`)], null));
} else {
__c_148.push(__ae_h("button", { type: "button", className: `ae-btn ae-btn-${"primary"} ae-btn-size-${"md"}${(false) ? " ae-btn-active" : ""}`, "aria-pressed": null, disabled: Boolean(false), "data-ae-id": null, "aria-label": null, onClick: async () => {
return (await go("overview"));
}, onKeyDown: null }, [String((() => { if (state.spanish) {
return "Volver al inicio";
} else {
return "Back to the start";
} })())], null));
}
__c_25.push(__ae_h("div", { className: `ae-row ae-row-compact-${"wrap"}`, style: `justify-content:${(v => v === "between" ? "space-between" : v === "end" ? "flex-end" : v === "center" ? "center" : "flex-start")("between")};align-items:${"center"}` }, __c_148, null));
__c_1.push(__ae_h("div", { className: `ae-col`, style: `gap:${20}px` }, __c_25, null));
__c_0.push(__ae_h("div", { className: `ae-split`, style: `gap:${28}px` }, __c_1, null));
if (typeof document !== "undefined") document.title = String("Orkalio · Docs & Playground");
__children.push(__ae_h("main", { className: `ae-page ae-page-${__pageTheme_0}` }, __c_0, null));
for (const __ck of Array.from(__compStates.keys())) {
if (!__compCtx.active.has(__ck)) {
__compStates.delete(__ck);
__compMounted.delete(__ck);
const __cl = __compCleanups.get(__ck);
if (__cl) { for (const __fn of __cl) { try { __fn(); } catch (_) {} } __compCleanups.delete(__ck); }
}
}
return __children.length === 1 ? __children[0] : __ae_h("div", { className: "ae-root" }, __children);
}
__prevVNode = __ae_patch(root, null, renderView());
__ae_flushFocus();
__flushCompMounts();
return () => {
__disposed = true;
for (const __fn of __liveCleanups) { try { __fn(); } catch (_) {} }
__liveCleanups.length = 0;
for (const __cl of __compCleanups.values()) { for (const __fn of __cl) { try { __fn(); } catch (_) {} } }
__compCleanups.clear();
__compStates.clear();
__compMounted.clear();
};
}
mount_DocsPortal(document.getElementById("app"));
