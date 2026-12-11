import React, { useState, useRef, useEffect } from "react";
import { SafeAreaView, ScrollView, View, Text, TextInput, Pressable, Switch, Modal, Image, ActivityIndicator, Linking, Vibration, StyleSheet, useWindowDimensions, AccessibilityInfo, findNodeHandle } from "react-native";
const AETHER_API_URL = (typeof process !== "undefined" && process.env && process.env.EXPO_PUBLIC_AETHER_API_URL) || "http://localhost:3123";
const __AE_NET_ERR = "No se pudo conectar. Inténtalo de nuevo.";
let __aeAuthToken = "";
const __aeMemStorage = new Map<string, string>();
function __ae_optMod(name: string): any {
try {
const reg = (globalThis as any).__aetherNative;
if (reg && reg[name]) return reg[name];
const req = (globalThis as any).require;
if (typeof req === "function") {
const m = req(name);
return m && m.default ? m.default : m;
}
} catch (_) {}
return null;
}
function __ae_asyncStorage(): any {
return __ae_optMod("@react-native-async-storage/async-storage");
}
async function __ae_hydrateStorage(): Promise<boolean> {
const as = __ae_asyncStorage();
if (!as || typeof as.getAllKeys !== "function") return false;
try {
const keys: string[] = await as.getAllKeys();
const aeKeys = (keys || []).filter((k) => k === "__ae_auth_token" || k.startsWith("__ae_s:"));
if (!aeKeys.length) return false;
const pairs: [string, string | null][] = typeof as.multiGet === "function"
? await as.multiGet(aeKeys)
: await Promise.all(aeKeys.map(async (k) => [k, await as.getItem(k)] as [string, string | null]));
let changed = false;
for (const [k, v] of pairs) {
if (v == null) continue;
if (k === "__ae_auth_token") {
if (__aeAuthToken !== v) { __aeAuthToken = v; changed = true; }
} else if (k.startsWith("__ae_s:")) {
const sk = k.slice(7);
if (__aeMemStorage.get(sk) !== v) { __aeMemStorage.set(sk, v); changed = true; }
}
}
return changed;
} catch (_) {
return false;
}
}
const storage = {
get(k: string) { return __aeMemStorage.get(String(k)) || ""; },
set(k: string, v: string) {
const sk = String(k);
const sv = String(v ?? "");
__aeMemStorage.set(sk, sv);
const as = __ae_asyncStorage();
if (as && typeof as.setItem === "function") as.setItem(`__ae_s:${sk}`, sv).catch(() => {});
},
remove(k: string) {
const sk = String(k);
__aeMemStorage.delete(sk);
const as = __ae_asyncStorage();
if (as && typeof as.removeItem === "function") as.removeItem(`__ae_s:${sk}`).catch(() => {});
},
};
function __ae_persistToken(tok: string) {
__aeAuthToken = String(tok || "");
const as = __ae_asyncStorage();
if (!as) return;
if (__aeAuthToken && typeof as.setItem === "function") {
as.setItem("__ae_auth_token", __aeAuthToken).catch(() => {});
} else if (!__aeAuthToken && typeof as.removeItem === "function") {
as.removeItem("__ae_auth_token").catch(() => {});
}
}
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
const device = {
haptics: {
impact(style: string = "medium") {
try {
const Haptics = __ae_optMod("expo-haptics");
if (Haptics && typeof Haptics.impactAsync === "function") {
const S = Haptics.ImpactFeedbackStyle || {};
const chosen = style === "heavy" ? (S.Heavy ?? "heavy") : style === "light" ? (S.Light ?? "light") : (S.Medium ?? "medium");
Haptics.impactAsync(chosen).catch(() => {});
return;
}
Vibration.vibrate(style === "heavy" ? 35 : style === "light" ? 10 : 20);
} catch (_) {}
},
},
camera: {
async capture() {
const IP = __ae_optMod("expo-image-picker");
if (!IP || typeof IP.launchCameraAsync !== "function") {
return err("Install expo-image-picker to use device.camera.capture()");
}
try {
if (typeof IP.requestCameraPermissionsAsync === "function") {
const perm = await IP.requestCameraPermissionsAsync();
if (perm && perm.status !== "granted") return err("Camera permission denied");
}
const res = await IP.launchCameraAsync({ quality: 0.8 });
if (!res || res.canceled) return err("Camera capture canceled");
const uri = res.assets && res.assets[0] ? res.assets[0].uri : res.uri;
return uri ? ok(String(uri)) : err("No image captured");
} catch (e: any) {
return err(String((e && e.message) || e));
}
},
},
gps: {
async current() {
const Loc = __ae_optMod("expo-location");
if (Loc && typeof Loc.getCurrentPositionAsync === "function") {
try {
if (typeof Loc.requestForegroundPermissionsAsync === "function") {
const perm = await Loc.requestForegroundPermissionsAsync();
if (perm && perm.status !== "granted") return err("Location permission denied");
}
const pos = await Loc.getCurrentPositionAsync({});
return ok(`${pos.coords.latitude},${pos.coords.longitude}`);
} catch (e: any) {
return err(String((e && e.message) || e));
}
}
const nav: any = typeof navigator !== "undefined" ? navigator : null;
if (nav && nav.geolocation) {
return new Promise((resolve) => {
nav.geolocation.getCurrentPosition(
(pos: any) => resolve(ok(`${pos.coords.latitude},${pos.coords.longitude}`)),
(e: any) => resolve(err(String((e && e.message) || "Location denied"))),
{ timeout: 8000 }
);
});
}
return err("Install expo-location to use device.gps.current()");
},
},
biometrics: {
async authenticate(reason: string = "Confirm identity") {
const LA = __ae_optMod("expo-local-authentication");
if (!LA || typeof LA.authenticateAsync !== "function") {
return err("Install expo-local-authentication to use device.biometrics.authenticate()");
}
try {
const res = await LA.authenticateAsync({ promptMessage: String(reason || "Confirm identity") });
return res && res.success ? ok(true) : err(String((res && res.error) || "Authentication failed"));
} catch (e: any) {
return err(String((e && e.message) || e));
}
},
},
push: {
async request_permission() {
const Notif = __ae_optMod("expo-notifications");
if (!Notif || typeof Notif.requestPermissionsAsync !== "function") {
return err("Install expo-notifications to use device.push.request_permission()");
}
try {
const perm = await Notif.requestPermissionsAsync();
if (!perm || perm.status !== "granted") return err("Push notification permission denied");
if (typeof Notif.getExpoPushTokenAsync === "function") {
try {
const tok = await Notif.getExpoPushTokenAsync();
if (tok && tok.data) return ok(String(tok.data));
} catch (_) {}
}
return ok("granted");
} catch (e: any) {
return err(String((e && e.message) || e));
}
},
},
};
const realtime = {
async publish(channel: string, payload: string): Promise<boolean> {
try {
const headers: Record<string, string> = { "Content-Type": "application/json" };
if (__aeAuthToken) headers["Authorization"] = `Bearer ${__aeAuthToken}`;
const res = await fetch(`${AETHER_API_URL}/_aether/ws/publish`, {
method: "POST",
headers,
body: JSON.stringify({ channel: String(channel), payload: String(payload) }),
});
return res.ok;
} catch (_) {
return false;
}
},
async presence(channel: string): Promise<number> {
try {
const res = await fetch(`${AETHER_API_URL}/_aether/ws/stats?channel=${encodeURIComponent(String(channel))}`);
if (!res.ok) return 0;
const data: any = await res.json();
return Number((data && data.channels && data.channels[String(channel)]) || 0);
} catch (_) {
return 0;
}
},
};
function __ae_tokenStyle(opts: { width?: any; radius?: any; tone?: any; hide_on?: any; grow?: any }, theme: any, isCompact: boolean): any {
const s: any = {};
if (opts.hide_on === "mobile" && isCompact) return { display: "none" };
if (opts.hide_on === "desktop" && !isCompact) return { display: "none" };
if (opts.grow) s.flex = 1;
if (opts.width === "full") s.width = "100%";
else if (opts.width === "sm") { s.width = "100%"; s.maxWidth = 360; s.alignSelf = "center"; }
else if (opts.width === "md") { s.width = "100%"; s.maxWidth = 560; s.alignSelf = "center"; }
else if (opts.width === "lg") { s.width = "100%"; s.maxWidth = 840; s.alignSelf = "center"; }
if (opts.radius === "none") s.borderRadius = 0;
else if (opts.radius === "sm") s.borderRadius = 8;
else if (opts.radius === "md") s.borderRadius = 14;
else if (opts.radius === "lg") s.borderRadius = 20;
else if (opts.radius === "full") s.borderRadius = 999;
if (opts.tone === "muted") s.backgroundColor = theme.surface2;
else if (opts.tone === "accent") { s.backgroundColor = theme.badges.accent.bg; s.borderColor = theme.accent; }
else if (opts.tone === "success") { s.backgroundColor = theme.badges.success.bg; s.borderColor = theme.badges.success.fg; }
else if (opts.tone === "warning") { s.backgroundColor = theme.badges.warning.bg; s.borderColor = theme.badges.warning.fg; }
else if (opts.tone === "danger") { s.backgroundColor = theme.badges.danger.bg; s.borderColor = theme.danger; }
return s;
}
function __ae_matchRoute(routes: any[], pathname: string) {
const clean = (p: string) => String(p || "/").replace(/\/+$/, "") || "/";
const actual = clean(pathname);
const actualSegs = actual === "/" ? [] : actual.slice(1).split("/");
for (const r of routes) {
const pat = clean(r.path);
const patSegs = pat === "/" ? [] : pat.slice(1).split("/");
if (patSegs.length !== actualSegs.length) continue;
const params: Record<string, string> = {};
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
if (ok) return { route: r, params };
}
const fallback = routes.find((r) => clean(r.path) === "/") || routes[0];
return fallback ? { route: fallback, params: {} } : null;
}
async function __ae_rpc(service: string, method: string, args: any[], expectResult = false) {
const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
const timer = controller ? setTimeout(() => controller.abort(), 10000) : null;
try {
const headers: Record<string, string> = { "Content-Type": "application/json" };
if (__aeAuthToken) headers["Authorization"] = `Bearer ${__aeAuthToken}`;
const res = await fetch(`${AETHER_API_URL}/_aether/rpc/${service}/${method}`, {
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
function AetherSelect({ value, options, onChange, label, disabled, theme, triggerRef }: any) {
const [open, setOpen] = useState(false);
return (
<View>
<Pressable
ref={triggerRef}
accessibilityRole="button"
accessibilityLabel={label || "Seleccionar"}
accessibilityState={{ disabled: Boolean(disabled) }}
disabled={Boolean(disabled)}
style={[styles.selectBtn, { backgroundColor: theme.surface, borderColor: theme.borderStrong }, disabled && styles.disabled]}
onPress={() => !disabled && setOpen(true)}
>
<Text style={[styles.selectText, { color: theme.text }]}>{String(value)}</Text>
</Pressable>
<Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
<Pressable style={styles.modalBackdrop} onPress={() => setOpen(false)}>
<View style={[styles.modalSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
{label ? <Text style={[styles.modalTitle, { color: theme.text }]}>{label}</Text> : null}
{(options || []).map((opt: any) => {
const selected = String(opt) === String(value);
return (
<Pressable
key={String(opt)}
style={[styles.modalOption, selected && { backgroundColor: theme.accentSoft }]}
onPress={() => { onChange(String(opt)); setOpen(false); }}
>
<Text style={[styles.modalOptionText, { color: selected ? theme.accent : theme.text }]}>{String(opt)}</Text>
</Pressable>
);
})}
</View>
</Pressable>
</Modal>
</View>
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
function playground_preset(name) {
{
const __m_42503 = name;
if (__m_42503 === "WebSocket Chat") {
return "service Chat {\n  @post \"/api/chat\"\n  fn send(room: String, msg: String) -> Result<Bool, String> uses [net] {\n    ok(realtime.publish(room, msg))\n  }\n}\n\nview Lobby() uses [ui, net] {\n  state feed: List<String> = []\n  on_channel \"lobby\" (msg: String) { feed.push(msg) }\n  render { Page(title: \"Chat\") { for m in feed { Text(m) } } }\n}\nroute \"/\" -> Lobby";
}
else if (__m_42503 === "AI Extract") {
return "model Ticket {\n  id: String\n  title: String\n  severity: Int where severity >= 1 && severity <= 5\n  urgent: Bool = false\n}\n\nservice TriageAI {\n  @post \"/api/triage\"\n  @rate_limit 30\n  fn triage(raw: String) -> Result<Ticket, String> uses [ai] {\n    ai.extract(\"Ticket\", raw, system: \"Classify incident severity 1-5\", model: \"gpt-4o-mini\")\n  }\n}\n\ntest \"deterministic offline AI extraction\" {\n  ai.mock(\"outage\", r#\"{\"id\":\"t1\",\"title\":\"DB Failover\",\"severity\":5}\"#)\n  let t = TriageAI.triage(\"Production DB outage!\").unwrap()\n  assert t.severity == 5\n  assert ai.cosine([1.0, 0.0], [1.0, 0.0]) == 1.0\n}";
}
else if (__m_42503 === "FK + Optimistic") {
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
function all_cli_commands() {
return [CliCommand({ id: "c1", cmd: "aether spec", speed: "<1 ms", summary: "Prints the ~1,000-token canonical v0.9 AI-agent quick reference" }), CliCommand({ id: "c2", cmd: "aether context <file> [--json]", speed: "~1 ms", summary: "Single-call ~400-token project snapshot (files, errors, models, APIs, views)" }), CliCommand({ id: "c3", cmd: "aether check <file> [--json]", speed: "~1 ms", summary: "Static type, effect, FK, route, cron & UI check with suggested_fixes" }), CliCommand({ id: "c4", cmd: "aether fix <file> [--json]", speed: "~2 ms", summary: "Deterministically applies compiler auto-fixes across all imported modules" }), CliCommand({ id: "c5", cmd: "aether fmt <file> [--write|--check]", speed: "<1 ms", summary: "Canonical 2-space comment-preserving formatter" }), CliCommand({ id: "c6", cmd: "aether outline <file> [--json]", speed: "~1 ms", summary: "Token-compact semantic graph of symbols, routes & effects" }), CliCommand({ id: "c7", cmd: "aether openapi <file> [--out]", speed: "~1 ms", summary: "Generates OpenAPI 3.1.0 JSON schema for REST & RPC endpoints" }), CliCommand({ id: "c8", cmd: "aether test <file> [--json]", speed: "~1 ms", summary: "Runs inline tests with isolated :memory: SQLite, auth, env, fs & net.mock" }), CliCommand({ id: "c9", cmd: "aether build <file> --target all --out dist [--minify]", speed: "8-15 ms", summary: "Compiles tree-shaken & minified Backend + Web + Mobile bundles" }), CliCommand({ id: "c10", cmd: "aether dev <file> [--port 3000]", speed: "<50 ms", summary: "Live watcher + .env reload + SSE HMR + browser error overlay" }), CliCommand({ id: "c11", cmd: "aether new <name> [--template ...]", speed: "<10 ms", summary: "Scaffolds fullstack, api, or minimal project with aether.json" }), CliCommand({ id: "c12", cmd: "aether doctor [--json]", speed: "~20 ms", summary: "Verifies local Bun, Node, SQLite & Expo toolchain readiness" }), CliCommand({ id: "c13", cmd: "aether lsp", speed: "<2 ms", summary: "Zero-dep stdio LSP (diagnostics, hover, goto, completion, format)" }), CliCommand({ id: "c14", cmd: "aether mcp", speed: "<2 ms", summary: "Zero-dep stdio Model Context Protocol server (15 AI-agent tools)" }), CliCommand({ id: "c15", cmd: "aether add <pkg> --path|--git", speed: "<50 ms", summary: "Adds capability-sandboxed package to aether.json & SHA-256 aether.lock" }), CliCommand({ id: "c16", cmd: "aether install [dir]", speed: "<50 ms", summary: "Deterministically restores all path & git dependencies from aether.json" }), CliCommand({ id: "c17", cmd: "aether pkg audit|pack [dir]", speed: "~5 ms", summary: "Audits dependency permissions (E0309) or packs deterministic .tar.gz" }), CliCommand({ id: "c18", cmd: "aether migrate <file> [--dialect sqlite|postgres]", speed: "~1 ms", summary: "Generates topologically ordered SQLite or PostgreSQL DDL + SHA-256 hash" }), CliCommand({ id: "c19", cmd: "aether bench <file> [--iterations N]", speed: "~10 ms", summary: "Benchmarks compiler KLOC/s, 4-target emit, bundle sizes & AI context ratio" }), CliCommand({ id: "c20", cmd: "aether deploy <file> [--out deploy]", speed: "~15 ms", summary: "Generates Dockerfile, docker-compose, fly.toml, render.yaml, wrangler & SQL" }), CliCommand({ id: "c21", cmd: "aether sdk <file> [--lang ts|python]", speed: "<1 ms", summary: "Generates zero-dep typed TypeScript or Python client SDK from .ae services" })];
}
function all_mcp_tools() {
return [McpToolEntry({ id: "m1", name: "aether_spec", version: "v0.6+", summary: "Returns the canonical ~1,000-token v0.9 language quick reference" }), McpToolEntry({ id: "m2", name: "aether_context", version: "v0.9 NEW", summary: "Single-call ~400-token multi-file project snapshot (files, errors, models, routes, views)" }), McpToolEntry({ id: "m3", name: "aether_check", version: "v0.6+", summary: "Static diagnostics JSON with exact file/line spans & machine-applicable suggested_fixes" }), McpToolEntry({ id: "m4", name: "aether_fix", version: "v0.6+", summary: "Deterministically applies safe auto-fixes across all imported .ae modules" }), McpToolEntry({ id: "m5", name: "aether_outline", version: "v0.6+", summary: "Token-compact JSON symbol graph of models, services, views & effects" }), McpToolEntry({ id: "m6", name: "aether_symbol", version: "v0.6+", summary: "Reads exact signature & source slice of one symbol without reading whole files" }), McpToolEntry({ id: "m7", name: "aether_test", version: "v0.6+", summary: "Runs inline test blocks in isolated :memory: SQLite + mocked net/env/fs" }), McpToolEntry({ id: "m8", name: "aether_build", version: "v0.6+", summary: "Compiles Backend, Web & Mobile targets (supports minify: true)" }), McpToolEntry({ id: "m9", name: "aether_fmt", version: "v0.6+", summary: "Formats .ae files canonically (2-space indent, comment-preserving)" }), McpToolEntry({ id: "m10", name: "aether_openapi", version: "v0.8+", summary: "Generates full OpenAPI 3.1.0 JSON schema from .ae services" }), McpToolEntry({ id: "m11", name: "aether_pkg_audit", version: "v0.10 NEW", summary: "Audits dependency capability permissions, actual effects, SHA-256 & E0309 violations" }), McpToolEntry({ id: "m12", name: "aether_migrate", version: "v0.10+", summary: "Generates deterministic SQLite DDL migration + schema fingerprint from .ae models" }), McpToolEntry({ id: "m13", name: "aether_bench", version: "v1.1+", summary: "Benchmarks compiler pipeline latency (KLOC/s), 4-target bundle bytes & AI-context ratio" }), McpToolEntry({ id: "m14", name: "aether_deploy", version: "v1.2+", summary: "Generates Dockerfile, docker-compose, fly.toml, render.yaml, wrangler.toml & minified 4-target dist" }), McpToolEntry({ id: "m15", name: "aether_sdk", version: "v1.3 NEW", summary: "Generates zero-dependency typed TypeScript or Python client SDK directly from .ae services" })];
}
function all_error_codes() {
return [ErrorCodeEntry({ id: "e1", range: "E0001-E0039", category: "Syntax & Anti-Habits", details: "Auto-fixable const/var/===/function/def/async/await/::/null, string interpolation (E0020), extern syntax (E0021)" }), ErrorCodeEntry({ id: "e2", range: "E0040-E0046", category: "Modules, Packages & FFI", details: "Import cycle (E0040), missing file (E0041), unknown export (E0042), missing .mjs FFI (E0043), alias shadow (E0045), undeclared package (E0046)" }), ErrorCodeEntry({ id: "e3", range: "E0100-E0119", category: "Types & Schema", details: "Duplicate decl/route (E0100), arity/job params (E0102), gradual type/field/immutability (E0110-E0115), missing id: String (E0116)" }), ErrorCodeEntry({ id: "e4", range: "E0120", category: "Exhaustiveness", details: "Non-exhaustive match on enum, Option, Result, Bool or literals (functions & render)" }), ErrorCodeEntry({ id: "e5", range: "E0130-E0137", category: "UI & Layout Tokens", details: "Unknown UI tag/prop with did-you-mean autofix, route param mismatch (E0132), invalid layout token (E0137)" }), ErrorCodeEntry({ id: "e6", range: "E0138-E0142", category: "REST, Cron, FKs & Policies", details: "Reserved /_aether/ route (E0138), invalid @cron/@every (E0139), @ref FK checks (E0140-E0141), @cache/@rate_limit (E0142)" }), ErrorCodeEntry({ id: "e7", range: "E0201", category: "Effects", details: "Undeclared capability in uses [...] — always provides a deterministic autofix" }), ErrorCodeEntry({ id: "e8", range: "E0301-E0310", category: "Realm, Async & Sandbox", details: "Server in view (E0301), client in service (E0302), async in pure/render/tx (E0304-E0306), extern realm (E0308), package capability violation (E0309), optimistic outside view (E0310)" }), ErrorCodeEntry({ id: "e9", range: "E0401-E0406", category: "Control Flow", details: "? / .ok_or() propagation rules (E0401-E0404), break/continue outside loop (E0406)" })];
}
function all_releases() {
return [ReleaseEntry({ id: "r1300", version: "v1.3.0", title: "Queues/@worker, Email, AES-256-GCM Crypto, SVG Charts & TS/Python SDKs", tone: "success", summary: "Durable queue.enqueue/drain + @worker/@retries (/_aether/queues), email.send + /_aether/mailbox, universal crypto.* + AES-256-GCM encrypt/decrypt, http.cookie, SVG Chart (#34), Accordion (#35), aether sdk --lang ts|python & 15 MCP tools." }), ReleaseEntry({ id: "r1200", version: "v1.2.0", title: "Streaming AI, Cloud DB Sync, Uploads & One-Command Deploy", tone: "success", summary: "Live ai.stream over WebSockets, db.search, PostgreSQL migrations (--dialect postgres), zero-dep Turso/LibSQL HTTP cloud sync, /_aether/upload + FileUpload (#33), aether deploy, 14 MCP tools & apps/ai-studio.ae." }), ReleaseEntry({ id: "r1100", version: "v1.1.0", title: "Native AI Stdlib, Prometheus Metrics, SSR/SEO & Bench", tone: "success", summary: "Server-only uses [ai] (ai.complete, typed ai.extract with where validation, ai.embed, pure ai.cosine, test ai.mock), /_aether/metrics + Server-Timing + X-Request-Id, SEO/SSR Web HTML shell, aether bench & 13th MCP tool." }), ReleaseEntry({ id: "r1000", version: "v1.0.0", title: "Full-Stack GA: Optimistic UI, WebSockets, Edge & Playground", tone: "success", summary: "Declarative optimistic { ... } rollback (E0310), zero-dep RFC 6455 WebSockets & presence (on_channel + realtime.*), Web-Standard --target edge, Live Playground in docs.ae, .vsix & install.sh." }), ReleaseEntry({ id: "r100", version: "v0.10.0", title: "Capability-Sandboxed Packages & SQL Migrations", tone: "success", summary: "aether new --template package, aether add/install/pkg audit|pack, SHA-256 aether.lock, compile-time E0309 sandboxing, db.children/db.parent, aether migrate & 12 MCP tools." }), ReleaseEntry({ id: "r91", version: "v0.9.1", title: "Dogfooded Docs, CodeBlock & ui.copy", tone: "success", summary: "Added native syntax-highlighted CodeBlock primitive (#32), ui.copy(), docs theme, subpath-safe assets, and rebuilt aether-docs in pure Aether (.ae)." }), ReleaseEntry({ id: "r90", version: "v0.9.0", title: "AI-Agent Context Engine", tone: "success", summary: "Single-call ~400-token aether context [--json], 10th native MCP tool aether_context, and llms.txt." }), ReleaseEntry({ id: "r81", version: "v0.8.1", title: "Ultra-Optimization Engine", tone: "accent", summary: "Routed-view dedup, cross-target reachability tree-shaking, zero-dep --minify (JS/CSS), automatic Gzip + ETag 304 (-88.3% wire Web JS)." }), ReleaseEntry({ id: "r80", version: "v0.8.0", title: "Production API Engine", tone: "accent", summary: "Auto OpenAPI 3.1.0 (/_aether/openapi.json & /_aether/docs), @rate_limit, DB-invalidated @cache, security headers, AETHER_LOG=json & aether doctor." }), ReleaseEntry({ id: "r70", version: "v0.7.x", title: "REST, Cron, FKs & Stdlib", tone: "neutral", summary: "@get-@delete REST/Webhooks, @every/@cron jobs, @ref FKs (restrict/cascade/set_null), db.exists/patch/delete_where, universal log/rand/time, ..=, webhook HMAC & http.header." }), ReleaseEntry({ id: "r60", version: "v0.6.x", title: "Live SSE, MCP & Mobile Parity", tone: "neutral", summary: "Transaction-safe on_live SSE, @index/@unique rich SQL queries, aether mcp, aether fmt, raw strings, maps, while, scrypt, fs, Expo device.* & Tabs/Avatar/Table." }), ReleaseEntry({ id: "r50", version: "v0.5.0", title: "Relational SQLite, LSP & HMR", tone: "neutral", summary: "Per-model SQLite tables + ACID db.transaction, env/net/json/extern fn, zero-dep aether lsp + VS Code extension, aether dev HMR & aether new." }), ReleaseEntry({ id: "r40", version: "v0.4.0", title: "Modules, Router & Auth", tone: "neutral", summary: "Multi-file import, match/if let in render, stateful components + Slot(), SPA/Mobile Router, SQLite WAL & HMAC-SHA256 Bearer Auth." })];
}
function ui_catalog_rows(category) {
{
const __m_57236 = category;
if (__m_57236 === "Layout (8)") {
return [["Page", "title, theme (focus|store|dark|docs)", "Root container & theme switcher"], ["Column / Row", "gap, padding, align, justify, width, grow, radius, tone, hide_on", "Flex stack primitives with responsive tokens"], ["Grid / Split", "columns, gap, width, hide_on", "Responsive grid & sticky sidebar/main split"], ["Card", "padding, variant (elevated|sidebar|list|item), radius, tone", "Themed surface container"], ["Divider / Slot", "key", "Horizontal divider & component children slot"]];
}
else if (__m_57236 === "Controls (7)") {
return [["Input", "value: bind s, kind (text|password|email|number|search|tel|url|date), on_submit", "Two-way bound input with keyboard shortcuts"], ["Textarea", "value: bind s, rows, max_length, placeholder, label", "Multi-line bound text editor"], ["Select", "value: bind s, options, label, on_cancel", "Native dropdown (Web) / modal picker (Mobile)"], ["Button", "label, variant (primary|secondary|ghost|danger|nav), active, on_click", "Accessible button with pressed/disabled states"], ["Checkbox", "checked: bind b, label, on_change", "Boolean toggle (Checkbox on Web, Switch on Mobile)"], ["Tabs", "items: List<String>, active: String, on_change: (t) => ...", "ARIA tablist compiled to Web & React Native"], ["FileUpload", "label, accept, on_upload: (url) => ... (v1.2 NEW)", "Uploads directly to POST /_aether/upload on Web & Mobile"]];
}
else if (true) {
return [["CodeBlock", "code, lang, title, copyable", "XSS-safe syntax-highlighted code block + Copy"], ["Chart", "kind (bar|line|area), title, labels, values, tone (v1.3 NEW)", "Zero-dep responsive SVG chart on Web & native bars on Mobile"], ["Accordion", "title, open { ... } (v1.3 NEW)", "Accessible collapsible section on Web (<details>) & Mobile"], ["Table", "columns: List<String>, rows: List<List<String>>, empty_text", "Structured responsive data table"], ["Avatar / Badge / Stat", "name, src, size, tone, label, value", "Visual indicators, initials avatars & KPI cards"], ["ProgressBar / Spinner", "value, max, label, size", "Progress meters & loading indicators"], ["Banner / EmptyState / Modal / Splash", "title, subtitle, open, on_close, tone", "Feedback banners, empty views & dialogs"], ["Link / Image / Price / SpecRow", "to, label, variant, src, cents", "Sanitized router/external links & commerce display"]];
}
else { throw new Error("Non-exhaustive match"); }
}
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
const DocsApi = {
async list_sections(...args: any[]) { return __ae_rpc("DocsApi", "list_sections", args, true); },
async get_section(...args: any[]) { return __ae_rpc("DocsApi", "get_section", args, true); },
async search(...args: any[]) { return __ae_rpc("DocsApi", "search", args, true); },
async spec(...args: any[]) { return __ae_rpc("DocsApi", "spec", args, true); },
async benchmarks(...args: any[]) { return __ae_rpc("DocsApi", "benchmarks", args, true); },
async errors(...args: any[]) { return __ae_rpc("DocsApi", "errors", args, true); },
async playground(...args: any[]) { return __ae_rpc("DocsApi", "playground", args, true); },
};
function __view_SectionHighlights(__p: any) {
const { __env, children, items } = __p;
const { theme, isCompact, focusRefs, ui } = __env;
return (
<View>
<View style={[styles.col, { gap: 12, padding: 0 }]}>
{(items).map((item, __i: number) => (
<View key={item.id ?? __i}>
<View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, padding: ("default") === "list" ? 0 : 14 }, ("default") === "elevated" && styles.cardElevated, ("default") === "item" && styles.cardItem, __ae_tokenStyle({ radius: "md" }, theme, isCompact)]}>
<Text style={[styles.text, { color: (false) ? theme.muted : theme.text }, (false) && styles.strike]}>{`✦ ${item}`}</Text>
</View>
</View>
))}
</View>
</View>
);
}
function __view_BenchmarkPanel(__p: any) {
const { __env, children } = __p;
const { theme, isCompact, focusRefs, ui } = __env;
return (
<View>
<View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, padding: ("default") === "list" ? 0 : 20 }, ("default") === "elevated" && styles.cardElevated, ("default") === "item" && styles.cardItem, __ae_tokenStyle({ radius: "lg" }, theme, isCompact)]}>
<View style={[styles.col, { gap: 14, padding: 0 }]}>
<View style={[isCompact && ("wrap") === "stack" ? styles.col : styles.row, { gap: 8, alignItems: ("center" === "start" ? "flex-start" : "center" === "end" ? "flex-end" : "center" === "stretch" ? "stretch" : "center"), justifyContent: ("between" === "between" ? "space-between" : "between" === "end" ? "flex-end" : "between" === "center" ? "center" : "flex-start"), flexWrap: ("wrap") === "keep" ? "nowrap" : "wrap" }]}>
<View style={[styles.col, { gap: 2, padding: 0 }]}>
<Text style={[styles.subheading, { color: theme.muted }]}>{"ULTRA-OPTIMIZATION BENCHMARKS (apps/shop.ae · 1,680L / 4 MODULES)"}</Text>
<Text style={[styles.text, { color: (true) ? theme.muted : theme.text }, (false) && styles.strike]}>{"Deduplicated routed views + reachability tree-shaking + --minify + automatic Gzip/ETag 304"}</Text>
</View>
<View style={[styles.badge, { backgroundColor: (theme.badges["success"] || theme.badges.neutral).bg }]}><Text style={[styles.badgeText, { color: (theme.badges["success"] || theme.badges.neutral).fg }]}>{"v0.8.1 + v0.9.1"}</Text></View>
</View>
{(all_benchmarks()).map((b, __i: number) => (
<View key={b.id ?? __i}>
{(() => { const __pm = Number(100) || 0; const __pct = __pm <= 0 ? 0 : Math.min(100, Math.max(0, Math.round((Number(b.savings_pct) / __pm) * 100))); return (<View accessibilityRole="progressbar" accessibilityLabel={String(`${b.asset}  (${b.before_label} -> ${b.after_label} · ${b.wire_label})`)} accessibilityValue={{ min: 0, max: 100, now: __pct }} style={styles.col}><View style={[styles.row, { justifyContent: "space-between" }]}><Text style={[styles.text, { color: theme.text, fontWeight: "600" }]}>{`${b.asset}  (${b.before_label} -> ${b.after_label} · ${b.wire_label})`}</Text><Text style={[styles.text, { color: theme.text, fontWeight: "700", flex: 0 }]}>{`${__pct} %`}</Text></View><View style={[styles.progressTrack, { backgroundColor: theme.surface2 }]}><View style={[styles.progressFill, { backgroundColor: theme.accent, width: `${__pct}%` }]} /></View></View>); })()}
</View>
))}
</View>
</View>
</View>
);
}
const __Views: Record<string, any> = {
SectionHighlights: __view_SectionHighlights,
BenchmarkPanel: __view_BenchmarkPanel,
};
export default function DocsPortal() {
const { width } = useWindowDimensions();
const isCompact = width < 640;
const theme = DARK_THEME;
const stateRef = useRef<any>(null);
if (stateRef.current === null) {
const state: any = {};
state.active_slug = "overview";
state.search_query = "";
state.ui_cat = "Display (18)";
state.err_filter = "";
state.spec_copies = 0;
state.play_mode = "Check";
state.play_code = playground_preset("Task REST");
state.play_output = "// Click '▶ Run Aether Compiler' to run the real v1.3.0 Rust binary live!";
state.play_running = false;
stateRef.current = state;
}
const state = stateRef.current;
const [snap, __ae_setSnap] = useState<any>(() => ({ ...stateRef.current }));
const __ae_sync = () => __ae_setSnap({ ...stateRef.current });
const __ae_snapshotState = () => Object.fromEntries(Object.entries(state).map(([k, v]) => [k, Array.isArray(v) ? v.slice() : v]));
const __ae_restoreState = (s: any) => { Object.assign(state, s); __ae_sync(); };
const focusRefs = useRef<Record<string, any>>({});
const [toastMsg, setToastMsg] = useState<string>("");
const toastTimerRef = useRef<any>(null);
useEffect(() => { __ae_hydrateStorage().then((c) => { if (c) __ae_sync(); }); }, []);
const __showToast = (msg: string) => {
setToastMsg(String(msg || ""));
if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
toastTimerRef.current = setTimeout(() => setToastMsg(""), 2600);
};
const ui = {
toast(msg: string) { __showToast(msg); },
copy(text: string) { __showToast("Copied"); },
celebrate() { device.haptics.impact("medium"); },
pulse(_controlId: string) { device.haptics.impact("light"); },
burst(_controlId: string, label?: string) { device.haptics.impact("light"); if (label) __showToast(label); },
set_token(token: string) { __ae_persistToken(token); },
clear_token() { __ae_persistToken(""); },
get_token() { return __aeAuthToken; },
navigate(path: string) { __showToast(`-> ${path}`); },
back() {},
focus(controlId: string) {
setTimeout(() => {
const el = focusRefs.current[String(controlId)];
if (!el) return;
if (typeof el.focus === "function") { el.focus(); return; }
const tag = findNodeHandle(el);
if (tag && AccessibilityInfo && typeof AccessibilityInfo.setAccessibilityFocus === "function") {
AccessibilityInfo.setAccessibilityFocus(tag);
}
}, 0);
},
};
const __env = { theme, isCompact, focusRefs, ui };
const derived_sections = () => (all_sections());
const derived_search_hits = () => (search_sections(state.search_query));
const derived_current = () => (__ae_unwrap_or(find_section(state.active_slug), all_sections()[0]));
const derived_cur_idx = () => (section_index(state.active_slug));
const derived_filtered_errs = () => (filter_errors(state.err_filter));
async function go(slug) {
state.active_slug = slug; __ae_sync();
state.search_query = ""; __ae_sync();
}
async function go_prev() {
const idx = section_index(state.active_slug);
if ((idx > 0)) {
state.active_slug = all_sections()[(idx - 1)].slug; __ae_sync();
}
}
async function go_next() {
const all = all_sections();
const idx = section_index(state.active_slug);
if (((idx + 1) < __ae_len(all))) {
state.active_slug = all[(idx + 1)].slug; __ae_sync();
}
}
async function copy_ai_spec() {
ui.copy(ai_spec_v09());
state.spec_copies = (state.spec_copies + 1); __ae_sync();
ui.toast("Copied v1.3.0 AI Spec to clipboard!");
return ui.celebrate();
}
async function clear_search() {
state.search_query = ""; __ae_sync();
}
async function set_ui_cat(tab) {
state.ui_cat = tab; __ae_sync();
}
async function set_play_mode(tab) {
state.play_mode = tab; __ae_sync();
}
async function load_preset(name) {
state.play_code = playground_preset(name); __ae_sync();
return ui.toast(`Loaded preset: ${name}`);
}
async function run_play() {
state.play_running = true; __ae_sync();
const mode_lc = String(state.play_mode).toLowerCase();
{
const __m_3059 = (await DocsApi.playground(mode_lc, state.play_code));
if (__m_3059 && __m_3059._tag === "Ok") {
const res_text = __m_3059.value;
state.play_output = res_text; __ae_sync();
ui.toast(`aether ${mode_lc} finished!`);
}
else if (__m_3059 && __m_3059._tag === "Err") {
const err_msg = __m_3059.error;
state.play_output = `Playground requires the live Aether server (\`PORT=3125 bun dist/server/server.mjs\`).
  Detail: ${err_msg}`; __ae_sync();
ui.toast("Run local server for live playground");
}
else { throw new Error("Non-exhaustive match"); }
}
state.play_running = false; __ae_sync();
}
return (
<SafeAreaView style={[styles.page, { backgroundColor: theme.bg }]}>
<ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
<View style={styles.col}>
<View style={[styles.col, { gap: 28, padding: 0 }]}>
<View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, padding: ("sidebar") === "list" ? 0 : 18 }, ("sidebar") === "elevated" && styles.cardElevated, ("sidebar") === "item" && styles.cardItem]}>
<View style={[styles.col, { gap: 14, padding: 0 }]}>
<View style={[isCompact && ("wrap") === "stack" ? styles.col : styles.row, { gap: 8, alignItems: ("center" === "start" ? "flex-start" : "center" === "end" ? "flex-end" : "center" === "stretch" ? "stretch" : "center"), justifyContent: ("between" === "between" ? "space-between" : "between" === "end" ? "flex-end" : "between" === "center" ? "center" : "flex-start"), flexWrap: ("wrap") === "keep" ? "nowrap" : "wrap" }]}>
<View style={[isCompact && ("wrap") === "stack" ? styles.col : styles.row, { gap: 8, alignItems: ("center" === "start" ? "flex-start" : "center" === "end" ? "flex-end" : "center" === "stretch" ? "stretch" : "center"), justifyContent: ("start" === "between" ? "space-between" : "start" === "end" ? "flex-end" : "start" === "center" ? "center" : "flex-start"), flexWrap: ("wrap") === "keep" ? "nowrap" : "wrap" }]}>
{(() => { const __avName = String("AE" || "").trim(); const __avSrc = String("" || "").trim(); const __avParts = __avName ? __avName.split(/\s+/).filter(Boolean) : []; const __avInit = __avParts.length >= 2 ? (__avParts[0][0] + __avParts[__avParts.length - 1][0]).toUpperCase() : (__avName.slice(0, 2).toUpperCase() || "?"); const __avPx = ("sm") === "lg" ? 56 : ("sm") === "sm" ? 30 : 40; const __avTone = (theme.badges["accent"] || theme.badges.accent); return __avSrc ? (<Image source={{ uri: __avSrc }} accessibilityLabel={__avName || "Avatar"} style={[styles.avatar, { width: __avPx, height: __avPx, borderRadius: __avPx / 2, borderColor: theme.border }]} />) : (<View accessibilityLabel={__avName || "Avatar"} style={[styles.avatar, { width: __avPx, height: __avPx, borderRadius: __avPx / 2, backgroundColor: __avTone.bg, borderColor: theme.border }]}><Text style={[styles.avatarText, { color: __avTone.fg, fontSize: __avPx * 0.36 }]}>{__avInit}</Text></View>); })()}
<View style={[styles.col, { gap: 0, padding: 0 }]}>
<Text style={[styles.text, { color: (false) ? theme.muted : theme.text }, (false) && styles.strike]}>{"Aether Docs"}</Text>
<Text style={[styles.subheading, { color: theme.muted }]}>{"v1.3.0"}</Text>
</View>
</View>
<View style={[styles.badge, { backgroundColor: (theme.badges["success"] || theme.badges.neutral).bg }]}><Text style={[styles.badgeText, { color: (theme.badges["success"] || theme.badges.neutral).fg }]}>{"Built in .ae"}</Text></View>
</View>
<TextInput ref={(el) => { if ("docs-search") focusRefs.current[String("docs-search")] = el; }} style={[styles.input, (true) && { flex: 1 }, { backgroundColor: theme.surface, borderColor: theme.borderStrong, color: theme.text }, (false) && styles.disabled]} value={String(snap.search_query)} onChangeText={(v: string) => { state.search_query = v; __ae_sync(); }} placeholder={"Search @ref, MCP, E0301..."} placeholderTextColor={theme.muted} accessibilityLabel={"Search Aether documentation"} secureTextEntry={("search") === "password"} keyboardType={("search") === "email" ? "email-address" : ("search") === "number" ? "numeric" : ("search") === "tel" ? "phone-pad" : ("search") === "url" ? "url" : "default"} autoCapitalize={(("search") === "email" || ("search") === "password" || ("search") === "url") ? "none" : "sentences"} editable={!Boolean(false)} onSubmitEditing={undefined} />
<View style={[styles.divider, { backgroundColor: theme.border }]} />
<View style={[styles.col, { gap: 4, padding: 0 }]}>
{(derived_sections()).map((sec, __i: number) => (
<View key={sec.id ?? __i}>
<Pressable key={String(sec.slug)} ref={(el) => { if (null) focusRefs.current[String(null)] = el; }} accessibilityRole="button" accessibilityState={{ selected: Boolean((__ae_eq(snap.active_slug, sec.slug) && __ae_is_empty(snap.search_query.trim()))), disabled: Boolean(false) }} disabled={Boolean(false)} style={[styles.btn, (((__ae_eq(snap.active_slug, sec.slug) && __ae_is_empty(snap.search_query.trim()))) || ("nav") === "primary") ? { backgroundColor: theme.accent } : ("nav") === "secondary" ? { backgroundColor: theme.surface, borderColor: theme.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && styles.disabled]} onPress={async () => {
return (await go(sec.slug));
}}><Text style={[styles.btnText, { color: (((__ae_eq(snap.active_slug, sec.slug) && __ae_is_empty(snap.search_query.trim()))) || ("nav") === "primary") ? "#FFFFFF" : ("nav") === "danger" ? theme.danger : theme.text }]}>{`${sec.num}  ${sec.title}`}</Text></Pressable>
</View>
))}
</View>
<View style={[styles.divider, { backgroundColor: theme.border }]} />
<View style={[styles.col, { gap: 8, padding: 0 }]}>
<Pressable ref={(el) => { if (null) focusRefs.current[String(null)] = el; }} accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[styles.btn, ((false) || ("primary") === "primary") ? { backgroundColor: theme.accent } : ("primary") === "secondary" ? { backgroundColor: theme.surface, borderColor: theme.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && styles.disabled]} onPress={copy_ai_spec}><Text style={[styles.btnText, { color: ((false) || ("primary") === "primary") ? "#FFFFFF" : ("primary") === "danger" ? theme.danger : theme.text }]}>{"⚡ Copy AI Spec (v1.3.0)"}</Text></Pressable>
<View style={[isCompact && ("wrap") === "stack" ? styles.col : styles.row, { gap: 8, alignItems: ("center" === "start" ? "flex-start" : "center" === "end" ? "flex-end" : "center" === "stretch" ? "stretch" : "center"), justifyContent: ("start" === "between" ? "space-between" : "start" === "end" ? "flex-end" : "start" === "center" ? "center" : "flex-start"), flexWrap: ("wrap") === "keep" ? "nowrap" : "wrap" }]}>
<Pressable accessibilityRole="link" style={("button") === "button" ? [styles.linkBtn, { backgroundColor: theme.surface, borderColor: theme.borderStrong }] : styles.link} onPress={() => { const __t = String("./llms.txt" || "/"); if (__t.startsWith("/")) ui.navigate(__t); else if (/^https?:\/\//i.test(__t)) Linking.openURL(__t); }}>
<Text style={[styles.linkText, { color: ("button") === "muted" ? theme.muted : theme.accent }]}>{String("llms.txt")}</Text>
</Pressable>
<Pressable accessibilityRole="link" style={("button") === "button" ? [styles.linkBtn, { backgroundColor: theme.surface, borderColor: theme.borderStrong }] : styles.link} onPress={() => { const __t = String("https://github.com/bujosa/aether" || "/"); if (__t.startsWith("/")) ui.navigate(__t); else if (/^https?:\/\//i.test(__t)) Linking.openURL(__t); }}>
<Text style={[styles.linkText, { color: ("button") === "muted" ? theme.muted : theme.accent }]}>{String("Compiler")}</Text>
</Pressable>
<Pressable accessibilityRole="link" style={("button") === "button" ? [styles.linkBtn, { backgroundColor: theme.surface, borderColor: theme.borderStrong }] : styles.link} onPress={() => { const __t = String("https://github.com/bujosa/aether-todo" || "/"); if (__t.startsWith("/")) ui.navigate(__t); else if (/^https?:\/\//i.test(__t)) Linking.openURL(__t); }}>
<Text style={[styles.linkText, { color: ("button") === "muted" ? theme.muted : theme.accent }]}>{String("Todo App")}</Text>
</Pressable>
</View>
{(snap.spec_copies > 0) ? (
<>
<Text style={[styles.subheading, { color: theme.muted }]}>{`Spec copied ${snap.spec_copies}x this session`}</Text>
</>
) : null}
</View>
</View>
</View>
<View style={[styles.col, { gap: 20, padding: 0 }]}>
{(!__ae_is_empty(snap.search_query.trim())) ? (
<>
<View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, padding: ("default") === "list" ? 0 : 18 }, ("default") === "elevated" && styles.cardElevated, ("default") === "item" && styles.cardItem, __ae_tokenStyle({ radius: "lg", tone: "accent" }, theme, isCompact)]}>
<View style={[styles.col, { gap: 12, padding: 0 }]}>
<View style={[isCompact && ("wrap") === "stack" ? styles.col : styles.row, { gap: 8, alignItems: ("center" === "start" ? "flex-start" : "center" === "end" ? "flex-end" : "center" === "stretch" ? "stretch" : "center"), justifyContent: ("between" === "between" ? "space-between" : "between" === "end" ? "flex-end" : "between" === "center" ? "center" : "flex-start"), flexWrap: ("wrap") === "keep" ? "nowrap" : "wrap" }]}>
<Text style={[styles.subheading, { color: theme.muted }]}>{`INSTANT SEARCH RESULTS FOR "${snap.search_query}" (${__ae_len(derived_search_hits())})`}</Text>
<Pressable ref={(el) => { if (null) focusRefs.current[String(null)] = el; }} accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[styles.btn, ((false) || ("ghost") === "primary") ? { backgroundColor: theme.accent } : ("ghost") === "secondary" ? { backgroundColor: theme.surface, borderColor: theme.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && styles.disabled]} onPress={clear_search}><Text style={[styles.btnText, { color: ((false) || ("ghost") === "primary") ? "#FFFFFF" : ("ghost") === "danger" ? theme.danger : theme.text }]}>{"Clear"}</Text></Pressable>
</View>
{__ae_is_empty(derived_search_hits()) ? (
<>
<View style={[styles.empty, { backgroundColor: theme.surface, borderColor: theme.border }]}>
<Text style={[styles.text, { color: theme.text, fontWeight: "700", flex: 0 }]}>{"No matching sections"}</Text>
<Text style={[styles.subheading, { color: theme.muted }]}>{"Try searching: openapi, @ref, @cache, CodeBlock, aether_context, E0301, or SQLite."}</Text>
</View>
</>
) : (
<>
<View style={[styles.col, { gap: 10, padding: 0 }]}>
{(derived_search_hits()).map((hit, __i: number) => (
<View key={hit.id ?? __i}>
<View key={String(hit.id)} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, padding: ("default") === "list" ? 0 : 14 }, ("default") === "elevated" && styles.cardElevated, ("default") === "item" && styles.cardItem, __ae_tokenStyle({ radius: "md" }, theme, isCompact)]}>
<View style={[styles.col, { gap: 8, padding: 0 }]}>
<View style={[isCompact && ("wrap") === "stack" ? styles.col : styles.row, { gap: 8, alignItems: ("center" === "start" ? "flex-start" : "center" === "end" ? "flex-end" : "center" === "stretch" ? "stretch" : "center"), justifyContent: ("between" === "between" ? "space-between" : "between" === "end" ? "flex-end" : "between" === "center" ? "center" : "flex-start"), flexWrap: ("wrap") === "keep" ? "nowrap" : "wrap" }]}>
<View style={[styles.badge, { backgroundColor: (theme.badges["accent"] || theme.badges.neutral).bg }]}><Text style={[styles.badgeText, { color: (theme.badges["accent"] || theme.badges.neutral).fg }]}>{`${hit.num} · ${hit.title}`}</Text></View>
<Pressable ref={(el) => { if (null) focusRefs.current[String(null)] = el; }} accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[styles.btn, ((false) || ("secondary") === "primary") ? { backgroundColor: theme.accent } : ("secondary") === "secondary" ? { backgroundColor: theme.surface, borderColor: theme.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && styles.disabled]} onPress={async () => {
return (await go(hit.slug));
}}><Text style={[styles.btnText, { color: ((false) || ("secondary") === "primary") ? "#FFFFFF" : ("secondary") === "danger" ? theme.danger : theme.text }]}>{"Open ->"}</Text></Pressable>
</View>
<Text style={[styles.text, { color: (true) ? theme.muted : theme.text }, (false) && styles.strike]}>{hit.lead}</Text>
</View>
</View>
</View>
))}
</View>
</>
)}
</View>
</View>
</>
) : null}
<View style={[styles.col, { gap: 10, padding: 0 }]}>
<View style={[isCompact && ("wrap") === "stack" ? styles.col : styles.row, { gap: 8, alignItems: ("center" === "start" ? "flex-start" : "center" === "end" ? "flex-end" : "center" === "stretch" ? "stretch" : "center"), justifyContent: ("start" === "between" ? "space-between" : "start" === "end" ? "flex-end" : "start" === "center" ? "center" : "flex-start"), flexWrap: ("wrap") === "keep" ? "nowrap" : "wrap" }]}>
<View style={[styles.badge, { backgroundColor: (theme.badges["success"] || theme.badges.neutral).bg }]}><Text style={[styles.badgeText, { color: (theme.badges["success"] || theme.badges.neutral).fg }]}>{derived_current().eyebrow}</Text></View>
<View style={[styles.badge, { backgroundColor: (theme.badges["accent"] || theme.badges.neutral).bg }]}><Text style={[styles.badgeText, { color: (theme.badges["accent"] || theme.badges.neutral).fg }]}>{"0 Rust crates · 0 npm"}</Text></View>
</View>
<Text style={[styles.heading, { color: theme.text, fontSize: isCompact ? 26 : 32 }]}>{derived_current().title}</Text>
<Text style={[styles.subheading, { color: theme.muted }]}>{derived_current().lead}</Text>
</View>
{__ae_eq(snap.active_slug, "overview") ? (
<>
<View style={[styles.col, { gap: 12, padding: 0 }]}>
<View style={[styles.stat, { backgroundColor: theme.surface, borderColor: theme.border }]}><View style={[styles.row, { gap: 6 }]}><View style={[styles.dot, { backgroundColor: (theme.badges["success"] || theme.badges.neutral).fg }]} /><Text style={[styles.statLabel, { color: theme.muted }]}>{"Web JS Wire"}</Text></View><Text style={[styles.statValue, { color: theme.text }]}>{"-88.2%"}</Text></View>
<View style={[styles.stat, { backgroundColor: theme.surface, borderColor: theme.border }]}><View style={[styles.row, { gap: 6 }]}><View style={[styles.dot, { backgroundColor: (theme.badges["accent"] || theme.badges.neutral).fg }]} /><Text style={[styles.statLabel, { color: theme.muted }]}>{"Check / Context"}</Text></View><Text style={[styles.statValue, { color: theme.text }]}>{"~1 ms"}</Text></View>
<View style={[styles.stat, { backgroundColor: theme.surface, borderColor: theme.border }]}><View style={[styles.row, { gap: 6 }]}><View style={[styles.dot, { backgroundColor: (theme.badges["accent"] || theme.badges.neutral).fg }]} /><Text style={[styles.statLabel, { color: theme.muted }]}>{"Native MCP Tools"}</Text></View><Text style={[styles.statValue, { color: theme.text }]}>{"15 Tools"}</Text></View>
<View style={[styles.stat, { backgroundColor: theme.surface, borderColor: theme.border }]}><View style={[styles.row, { gap: 6 }]}><View style={[styles.dot, { backgroundColor: (theme.badges["success"] || theme.badges.neutral).fg }]} /><Text style={[styles.statLabel, { color: theme.muted }]}>{"Bun + Node 24 Tests"}</Text></View><Text style={[styles.statValue, { color: theme.text }]}>{"109 / 109"}</Text></View>
</View>
<__Views.BenchmarkPanel __env={__env} />
</>
) : null}
<View style={[styles.banner, { backgroundColor: ("info") === "error" ? theme.badges.danger.bg : theme.badges.accent.bg, borderColor: theme.border }]}>
<Text accessibilityLiveRegion="polite" style={[styles.bannerText, { color: ("info") === "error" ? theme.badges.danger.fg : theme.badges.accent.fg }]}>{derived_current().callout}</Text>
</View>
{(() => { const __cbCode = String(derived_current().snippet_code); const __cbTitle = String(derived_current().snippet_title) || String(derived_current().snippet_lang); return (<View style={styles.codeBlock}><View style={styles.codeBlockHead}><Text style={styles.codeBlockTitle}>{__cbTitle}</Text>{Boolean(true) ? (<Pressable onPress={() => ui.copy(__cbCode)} style={styles.codeBlockCopy}><Text style={styles.codeBlockCopyText}>Copy</Text></Pressable>) : null}</View><ScrollView horizontal showsHorizontalScrollIndicator={false}><Text selectable style={styles.codeBlockText}>{__cbCode}</Text></ScrollView></View>); })()}
<__Views.SectionHighlights __env={__env} items={derived_current().highlights} />
{__ae_eq(snap.active_slug, "ui") ? (
<>
<View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, padding: ("default") === "list" ? 0 : 18 }, ("default") === "elevated" && styles.cardElevated, ("default") === "item" && styles.cardItem, __ae_tokenStyle({ radius: "lg" }, theme, isCompact)]}>
<View style={[styles.col, { gap: 14, padding: 0 }]}>
<View style={[isCompact && ("wrap") === "stack" ? styles.col : styles.row, { gap: 8, alignItems: ("center" === "start" ? "flex-start" : "center" === "end" ? "flex-end" : "center" === "stretch" ? "stretch" : "center"), justifyContent: ("between" === "between" ? "space-between" : "between" === "end" ? "flex-end" : "between" === "center" ? "center" : "flex-start"), flexWrap: ("wrap") === "keep" ? "nowrap" : "wrap" }]}>
<Text style={[styles.subheading, { color: theme.muted }]}>{"INTERACTIVE 35-PRIMITIVE CATALOG (WEB DOM + EXPO MOBILE)"}</Text>
<View accessibilityRole="tablist" style={[styles.tabs, { backgroundColor: theme.surface2, borderColor: theme.border }]}>
{((["Layout (8)", "Display (20)", "Controls (7)"]) || []).map((__t: any) => { const __tv = String(__t); const __sel = __tv === String(snap.ui_cat); return (<Pressable key={__tv} accessibilityRole="tab" accessibilityState={{ selected: __sel }} onPress={() => (set_ui_cat)(__tv)} style={[styles.tab, __sel && { backgroundColor: theme.surface }]}><Text style={[styles.tabText, { color: __sel ? theme.text : theme.muted }]}>{__tv}</Text></Pressable>); })}
</View>
</View>
{(() => { const __cols = Array.isArray(["Primitive(s)", "Key Props", "Cross-Platform Behavior"]) ? ["Primitive(s)", "Key Props", "Cross-Platform Behavior"] : []; const __rows = Array.isArray(ui_catalog_rows(snap.ui_cat)) ? ui_catalog_rows(snap.ui_cat) : []; return (<View style={[styles.tableWrap, { backgroundColor: theme.surface, borderColor: theme.border }]}><View style={[styles.tableHeader, { backgroundColor: theme.surface2, borderColor: theme.border }]}>{__cols.map((__c: any, __ci: number) => (<Text key={__ci} style={[styles.tableHeadCell, { color: theme.muted }]}>{String(__c)}</Text>))}</View>{__rows.length ? __rows.map((__r: any, __ri: number) => (<View key={__ri} style={[styles.tableRow, { borderColor: theme.border }]}>{(Array.isArray(__r) ? __r : []).map((__cell: any, __ci: number) => (<Text key={__ci} style={[styles.tableCell, { color: theme.text }]}>{String(__cell ?? "")}</Text>))}</View>)) : (<Text style={[styles.tableEmpty, { color: theme.muted }]}>{String("Sin registros")}</Text>)}</View>); })()}
</View>
</View>
</>
) : null}
{__ae_eq(snap.active_slug, "agents") ? (
<>
<View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, padding: ("default") === "list" ? 0 : 18 }, ("default") === "elevated" && styles.cardElevated, ("default") === "item" && styles.cardItem, __ae_tokenStyle({ radius: "lg" }, theme, isCompact)]}>
<View style={[styles.col, { gap: 14, padding: 0 }]}>
<Text style={[styles.subheading, { color: theme.muted }]}>{"15 NATIVE ZERO-DEP MCP TOOLS (`aether mcp`)"}</Text>
{(() => { const __cols = Array.isArray(["MCP Tool", "Added", "Capability"]) ? ["MCP Tool", "Added", "Capability"] : []; const __rows = Array.isArray(all_mcp_tools().map((t) => ([t.name, t.version, t.summary]))) ? all_mcp_tools().map((t) => ([t.name, t.version, t.summary])) : []; return (<View style={[styles.tableWrap, { backgroundColor: theme.surface, borderColor: theme.border }]}><View style={[styles.tableHeader, { backgroundColor: theme.surface2, borderColor: theme.border }]}>{__cols.map((__c: any, __ci: number) => (<Text key={__ci} style={[styles.tableHeadCell, { color: theme.muted }]}>{String(__c)}</Text>))}</View>{__rows.length ? __rows.map((__r: any, __ri: number) => (<View key={__ri} style={[styles.tableRow, { borderColor: theme.border }]}>{(Array.isArray(__r) ? __r : []).map((__cell: any, __ci: number) => (<Text key={__ci} style={[styles.tableCell, { color: theme.text }]}>{String(__cell ?? "")}</Text>))}</View>)) : (<Text style={[styles.tableEmpty, { color: theme.muted }]}>{String("Sin registros")}</Text>)}</View>); })()}
</View>
</View>
</>
) : null}
{__ae_eq(snap.active_slug, "cli") ? (
<>
<View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, padding: ("default") === "list" ? 0 : 18 }, ("default") === "elevated" && styles.cardElevated, ("default") === "item" && styles.cardItem, __ae_tokenStyle({ radius: "lg" }, theme, isCompact)]}>
<View style={[styles.col, { gap: 14, padding: 0 }]}>
<Text style={[styles.subheading, { color: theme.muted }]}>{"ALL 21 CLI COMMANDS (2.2 MB STRIPPED RUST BINARY)"}</Text>
{(() => { const __cols = Array.isArray(["Command", "Speed", "Description"]) ? ["Command", "Speed", "Description"] : []; const __rows = Array.isArray(all_cli_commands().map((c) => ([c.cmd, c.speed, c.summary]))) ? all_cli_commands().map((c) => ([c.cmd, c.speed, c.summary])) : []; return (<View style={[styles.tableWrap, { backgroundColor: theme.surface, borderColor: theme.border }]}><View style={[styles.tableHeader, { backgroundColor: theme.surface2, borderColor: theme.border }]}>{__cols.map((__c: any, __ci: number) => (<Text key={__ci} style={[styles.tableHeadCell, { color: theme.muted }]}>{String(__c)}</Text>))}</View>{__rows.length ? __rows.map((__r: any, __ri: number) => (<View key={__ri} style={[styles.tableRow, { borderColor: theme.border }]}>{(Array.isArray(__r) ? __r : []).map((__cell: any, __ci: number) => (<Text key={__ci} style={[styles.tableCell, { color: theme.text }]}>{String(__cell ?? "")}</Text>))}</View>)) : (<Text style={[styles.tableEmpty, { color: theme.muted }]}>{String("Sin registros")}</Text>)}</View>); })()}
</View>
</View>
<View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, padding: ("default") === "list" ? 0 : 18 }, ("default") === "elevated" && styles.cardElevated, ("default") === "item" && styles.cardItem, __ae_tokenStyle({ radius: "lg" }, theme, isCompact)]}>
<View style={[styles.col, { gap: 14, padding: 0 }]}>
<View style={[isCompact && ("wrap") === "stack" ? styles.col : styles.row, { gap: 8, alignItems: ("center" === "start" ? "flex-start" : "center" === "end" ? "flex-end" : "center" === "stretch" ? "stretch" : "center"), justifyContent: ("between" === "between" ? "space-between" : "between" === "end" ? "flex-end" : "between" === "center" ? "center" : "flex-start"), flexWrap: ("wrap") === "keep" ? "nowrap" : "wrap" }]}>
<Text style={[styles.subheading, { color: theme.muted }]}>{"DIAGNOSTIC ERROR CODE CATALOG (E0001-E0406)"}</Text>
<TextInput ref={(el) => { if (null) focusRefs.current[String(null)] = el; }} style={[styles.input, (false) && { flex: 1 }, { backgroundColor: theme.surface, borderColor: theme.borderStrong, color: theme.text }, (false) && styles.disabled]} value={String(snap.err_filter)} onChangeText={(v: string) => { state.err_filter = v; __ae_sync(); }} placeholder={"Filter error code (e.g. E0301, FK, match)..."} placeholderTextColor={theme.muted} accessibilityLabel={undefined} secureTextEntry={("search") === "password"} keyboardType={("search") === "email" ? "email-address" : ("search") === "number" ? "numeric" : ("search") === "tel" ? "phone-pad" : ("search") === "url" ? "url" : "default"} autoCapitalize={(("search") === "email" || ("search") === "password" || ("search") === "url") ? "none" : "sentences"} editable={!Boolean(false)} onSubmitEditing={undefined} />
</View>
{(() => { const __cols = Array.isArray(["Code Range", "Category", "Compile-Time Checks"]) ? ["Code Range", "Category", "Compile-Time Checks"] : []; const __rows = Array.isArray(derived_filtered_errs().map((e) => ([e.range, e.category, e.details]))) ? derived_filtered_errs().map((e) => ([e.range, e.category, e.details])) : []; return (<View style={[styles.tableWrap, { backgroundColor: theme.surface, borderColor: theme.border }]}><View style={[styles.tableHeader, { backgroundColor: theme.surface2, borderColor: theme.border }]}>{__cols.map((__c: any, __ci: number) => (<Text key={__ci} style={[styles.tableHeadCell, { color: theme.muted }]}>{String(__c)}</Text>))}</View>{__rows.length ? __rows.map((__r: any, __ri: number) => (<View key={__ri} style={[styles.tableRow, { borderColor: theme.border }]}>{(Array.isArray(__r) ? __r : []).map((__cell: any, __ci: number) => (<Text key={__ci} style={[styles.tableCell, { color: theme.text }]}>{String(__cell ?? "")}</Text>))}</View>)) : (<Text style={[styles.tableEmpty, { color: theme.muted }]}>{String("No error codes matched your filter.")}</Text>)}</View>); })()}
</View>
</View>
</>
) : null}
{__ae_eq(snap.active_slug, "releases") ? (
<>
<View style={[styles.col, { gap: 12, padding: 0 }]}>
{(all_releases()).map((rel, __i: number) => (
<View key={rel.id ?? __i}>
<View key={String(rel.id)} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, padding: ("default") === "list" ? 0 : 16 }, ("default") === "elevated" && styles.cardElevated, ("default") === "item" && styles.cardItem, __ae_tokenStyle({ radius: "md" }, theme, isCompact)]}>
<View style={[styles.col, { gap: 8, padding: 0 }]}>
<View style={[isCompact && ("wrap") === "stack" ? styles.col : styles.row, { gap: 8, alignItems: ("center" === "start" ? "flex-start" : "center" === "end" ? "flex-end" : "center" === "stretch" ? "stretch" : "center"), justifyContent: ("start" === "between" ? "space-between" : "start" === "end" ? "flex-end" : "start" === "center" ? "center" : "flex-start"), flexWrap: ("wrap") === "keep" ? "nowrap" : "wrap" }]}>
<View style={[styles.badge, { backgroundColor: (theme.badges[rel.tone] || theme.badges.neutral).bg }]}><Text style={[styles.badgeText, { color: (theme.badges[rel.tone] || theme.badges.neutral).fg }]}>{rel.version}</Text></View>
<Text style={[styles.text, { color: (false) ? theme.muted : theme.text }, (false) && styles.strike]}>{rel.title}</Text>
</View>
<Text style={[styles.text, { color: (true) ? theme.muted : theme.text }, (false) && styles.strike]}>{rel.summary}</Text>
</View>
</View>
</View>
))}
</View>
</>
) : null}
{__ae_eq(snap.active_slug, "playground") ? (
<>
<View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, padding: ("default") === "list" ? 0 : 20 }, ("default") === "elevated" && styles.cardElevated, ("default") === "item" && styles.cardItem, __ae_tokenStyle({ radius: "lg" }, theme, isCompact)]}>
<View style={[styles.col, { gap: 14, padding: 0 }]}>
<View style={[isCompact && ("wrap") === "stack" ? styles.col : styles.row, { gap: 8, alignItems: ("center" === "start" ? "flex-start" : "center" === "end" ? "flex-end" : "center" === "stretch" ? "stretch" : "center"), justifyContent: ("between" === "between" ? "space-between" : "between" === "end" ? "flex-end" : "between" === "center" ? "center" : "flex-start"), flexWrap: ("wrap") === "keep" ? "nowrap" : "wrap" }]}>
<View style={[styles.col, { gap: 2, padding: 0 }]}>
<Text style={[styles.subheading, { color: theme.muted }]}>{"INTERACTIVE AETHER v1.3.0 COMPILER PLAYGROUND"}</Text>
<Text style={[styles.text, { color: (true) ? theme.muted : theme.text }, (false) && styles.strike]}>{"Edit real .ae code below and invoke `aether check`, `context`, `migrate`, `openapi`, or `bench` live!"}</Text>
</View>
<View accessibilityRole="tablist" style={[styles.tabs, { backgroundColor: theme.surface2, borderColor: theme.border }]}>
{((["Check", "Context", "Migrate", "OpenAPI", "Bench"]) || []).map((__t: any) => { const __tv = String(__t); const __sel = __tv === String(snap.play_mode); return (<Pressable key={__tv} accessibilityRole="tab" accessibilityState={{ selected: __sel }} onPress={() => (set_play_mode)(__tv)} style={[styles.tab, __sel && { backgroundColor: theme.surface }]}><Text style={[styles.tabText, { color: __sel ? theme.text : theme.muted }]}>{__tv}</Text></Pressable>); })}
</View>
</View>
<View style={[isCompact && ("wrap") === "stack" ? styles.col : styles.row, { gap: 8, alignItems: ("center" === "start" ? "flex-start" : "center" === "end" ? "flex-end" : "center" === "stretch" ? "stretch" : "center"), justifyContent: ("start" === "between" ? "space-between" : "start" === "end" ? "flex-end" : "start" === "center" ? "center" : "flex-start"), flexWrap: ("wrap") === "keep" ? "nowrap" : "wrap" }]}>
<Text style={[styles.subheading, { color: theme.muted }]}>{"Presets:"}</Text>
<Pressable ref={(el) => { if (null) focusRefs.current[String(null)] = el; }} accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[styles.btn, ((false) || ("secondary") === "primary") ? { backgroundColor: theme.accent } : ("secondary") === "secondary" ? { backgroundColor: theme.surface, borderColor: theme.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && styles.disabled]} onPress={async () => {
return (await load_preset("Task REST"));
}}><Text style={[styles.btnText, { color: ((false) || ("secondary") === "primary") ? "#FFFFFF" : ("secondary") === "danger" ? theme.danger : theme.text }]}>{"Task REST"}</Text></Pressable>
<Pressable ref={(el) => { if (null) focusRefs.current[String(null)] = el; }} accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[styles.btn, ((false) || ("secondary") === "primary") ? { backgroundColor: theme.accent } : ("secondary") === "secondary" ? { backgroundColor: theme.surface, borderColor: theme.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && styles.disabled]} onPress={async () => {
return (await load_preset("AI Extract"));
}}><Text style={[styles.btnText, { color: ((false) || ("secondary") === "primary") ? "#FFFFFF" : ("secondary") === "danger" ? theme.danger : theme.text }]}>{"AI Extract"}</Text></Pressable>
<Pressable ref={(el) => { if (null) focusRefs.current[String(null)] = el; }} accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[styles.btn, ((false) || ("secondary") === "primary") ? { backgroundColor: theme.accent } : ("secondary") === "secondary" ? { backgroundColor: theme.surface, borderColor: theme.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && styles.disabled]} onPress={async () => {
return (await load_preset("WebSocket Chat"));
}}><Text style={[styles.btnText, { color: ((false) || ("secondary") === "primary") ? "#FFFFFF" : ("secondary") === "danger" ? theme.danger : theme.text }]}>{"WebSocket Chat"}</Text></Pressable>
<Pressable ref={(el) => { if (null) focusRefs.current[String(null)] = el; }} accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[styles.btn, ((false) || ("secondary") === "primary") ? { backgroundColor: theme.accent } : ("secondary") === "secondary" ? { backgroundColor: theme.surface, borderColor: theme.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && styles.disabled]} onPress={async () => {
return (await load_preset("FK + Optimistic"));
}}><Text style={[styles.btnText, { color: ((false) || ("secondary") === "primary") ? "#FFFFFF" : ("secondary") === "danger" ? theme.danger : theme.text }]}>{"FK + Optimistic"}</Text></Pressable>
</View>
<TextInput multiline numberOfLines={Number(12) || 3} maxLength={16000} textAlignVertical="top" ref={(el) => { if (null) focusRefs.current[String(null)] = el; }} style={[styles.textarea, { backgroundColor: theme.surface, borderColor: theme.borderStrong, color: theme.text }, (false) && styles.disabled]} value={String(snap.play_code)} onChangeText={(v: string) => { state.play_code = v; __ae_sync(); }} placeholder={"Write Aether (.ae) code here..."} placeholderTextColor={theme.muted} accessibilityLabel={"Aether playground editor"} editable={!Boolean(false)} onSubmitEditing={undefined} />
<View style={[isCompact && ("wrap") === "stack" ? styles.col : styles.row, { gap: 8, alignItems: ("center" === "start" ? "flex-start" : "center" === "end" ? "flex-end" : "center" === "stretch" ? "stretch" : "center"), justifyContent: ("between" === "between" ? "space-between" : "between" === "end" ? "flex-end" : "between" === "center" ? "center" : "flex-start"), flexWrap: ("wrap") === "keep" ? "nowrap" : "wrap" }]}>
<Pressable ref={(el) => { if (null) focusRefs.current[String(null)] = el; }} accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(snap.play_running) }} disabled={Boolean(snap.play_running)} style={[styles.btn, ((false) || ("primary") === "primary") ? { backgroundColor: theme.accent } : ("primary") === "secondary" ? { backgroundColor: theme.surface, borderColor: theme.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (snap.play_running) && styles.disabled]} onPress={run_play}><Text style={[styles.btnText, { color: ((false) || ("primary") === "primary") ? "#FFFFFF" : ("primary") === "danger" ? theme.danger : theme.text }]}>{`▶ Run \`aether ${String(snap.play_mode).toLowerCase()}\``}</Text></Pressable>
{snap.play_running ? (
<>
<View style={styles.spinnerRow} accessibilityRole="progressbar"><ActivityIndicator size={("sm") === "lg" ? "large" : "small"} color={theme.accent} />{String("Running Rust compiler...") ? <Text style={[styles.subheading, { color: theme.muted }]}>{String("Running Rust compiler...")}</Text> : null}</View>
</>
) : (
<>
<View style={[styles.badge, { backgroundColor: (theme.badges["accent"] || theme.badges.neutral).bg }]}><Text style={[styles.badgeText, { color: (theme.badges["accent"] || theme.badges.neutral).fg }]}>{"Sandboxed · 16 KB · 3s timeout"}</Text></View>
</>
)}
</View>
{(() => { const __cbCode = String(snap.play_output); const __cbTitle = String(`Compiler Output (aether ${String(snap.play_mode).toLowerCase()})`) || String("sh"); return (<View style={styles.codeBlock}><View style={styles.codeBlockHead}><Text style={styles.codeBlockTitle}>{__cbTitle}</Text>{Boolean(true) ? (<Pressable onPress={() => ui.copy(__cbCode)} style={styles.codeBlockCopy}><Text style={styles.codeBlockCopyText}>Copy</Text></Pressable>) : null}</View><ScrollView horizontal showsHorizontalScrollIndicator={false}><Text selectable style={styles.codeBlockText}>{__cbCode}</Text></ScrollView></View>); })()}
</View>
</View>
</>
) : null}
<View style={[styles.divider, { backgroundColor: theme.border }]} />
<View style={[isCompact && ("wrap") === "stack" ? styles.col : styles.row, { gap: 8, alignItems: ("center" === "start" ? "flex-start" : "center" === "end" ? "flex-end" : "center" === "stretch" ? "stretch" : "center"), justifyContent: ("between" === "between" ? "space-between" : "between" === "end" ? "flex-end" : "between" === "center" ? "center" : "flex-start"), flexWrap: ("wrap") === "keep" ? "nowrap" : "wrap" }]}>
{(derived_cur_idx() > 0) ? (
<>
<Pressable ref={(el) => { if (null) focusRefs.current[String(null)] = el; }} accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[styles.btn, ((false) || ("secondary") === "primary") ? { backgroundColor: theme.accent } : ("secondary") === "secondary" ? { backgroundColor: theme.surface, borderColor: theme.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && styles.disabled]} onPress={go_prev}><Text style={[styles.btnText, { color: ((false) || ("secondary") === "primary") ? "#FFFFFF" : ("secondary") === "danger" ? theme.danger : theme.text }]}>{`<- ${derived_sections()[(derived_cur_idx() - 1)].title}`}</Text></Pressable>
</>
) : (
<>
<Text style={[styles.subheading, { color: theme.muted }]}>{"Aether (.ae) v1.3.0 · Compiled with 0 external dependencies"}</Text>
</>
)}
{((derived_cur_idx() + 1) < __ae_len(derived_sections())) ? (
<>
<Pressable ref={(el) => { if (null) focusRefs.current[String(null)] = el; }} accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[styles.btn, ((false) || ("primary") === "primary") ? { backgroundColor: theme.accent } : ("primary") === "secondary" ? { backgroundColor: theme.surface, borderColor: theme.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && styles.disabled]} onPress={go_next}><Text style={[styles.btnText, { color: ((false) || ("primary") === "primary") ? "#FFFFFF" : ("primary") === "danger" ? theme.danger : theme.text }]}>{`${derived_sections()[(derived_cur_idx() + 1)].title} ->`}</Text></Pressable>
</>
) : (
<>
<Pressable ref={(el) => { if (null) focusRefs.current[String(null)] = el; }} accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[styles.btn, ((false) || ("primary") === "primary") ? { backgroundColor: theme.accent } : ("primary") === "secondary" ? { backgroundColor: theme.surface, borderColor: theme.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && styles.disabled]} onPress={async () => {
return (await go("overview"));
}}><Text style={[styles.btnText, { color: ((false) || ("primary") === "primary") ? "#FFFFFF" : ("primary") === "danger" ? theme.danger : theme.text }]}>{"Back to Overview ->"}</Text></Pressable>
</>
)}
</View>
</View>
</View>
</View>
</ScrollView>
{toastMsg ? (<Pressable accessibilityRole="alert" onPress={() => setToastMsg("")} style={[styles.toastBanner, { backgroundColor: theme.text }]}><Text style={[styles.toastText, { color: theme.bg }]}>{toastMsg}</Text></Pressable>) : null}
</SafeAreaView>
);
}
const FOCUS_THEME = {
bg: "#F5F6F1",
surface: "#FFFFFF",
surface2: "#EEF1EB",
border: "#DDE3DB",
borderStrong: "#C5CEC4",
text: "#172721",
muted: "#53645B",
accent: "#14634C",
accentSoft: "#E3F1EC",
danger: "#8B302B",
badges: {
neutral: { bg: "#EEF1EB", fg: "#53645B" },
accent: { bg: "#E3F1EC", fg: "#14634C" },
success: { bg: "#E3F1EC", fg: "#14634C" },
warning: { bg: "#FFF1D2", fg: "#6E4A0D" },
danger: { bg: "#FBE9E6", fg: "#8B302B" },
},
};
const DARK_THEME = {
bg: "#0b0f19",
surface: "#131a2a",
surface2: "#1e293b",
border: "#23304d",
borderStrong: "#334155",
text: "#eef2ff",
muted: "#94a3b8",
accent: "#6366f1",
accentSoft: "rgba(99,102,241,0.2)",
danger: "#f43f5e",
badges: {
neutral: { bg: "rgba(148,163,184,0.18)", fg: "#cbd5e1" },
accent: { bg: "rgba(99,102,241,0.2)", fg: "#a5b4fc" },
success: { bg: "rgba(16,185,129,0.2)", fg: "#6ee7b7" },
warning: { bg: "rgba(245,158,11,0.2)", fg: "#fcd34d" },
danger: { bg: "rgba(244,63,94,0.2)", fg: "#fda4af" },
},
};
const styles = StyleSheet.create({
page: { flex: 1 },
scroll: { padding: 20, gap: 14 },
col: { flexDirection: "column", gap: 12 },
row: { flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" },
card: { borderWidth: 1, borderRadius: 12, padding: 14 },
cardElevated: { shadowColor: "#172721", shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
cardItem: { borderWidth: 0, borderBottomWidth: 1, borderRadius: 0 },
dot: { width: 8, height: 8, borderRadius: 999 },
heading: { fontSize: 28, fontWeight: "700" },
subheading: { fontSize: 13 },
text: { fontSize: 16, flex: 1 },
strike: { textDecorationLine: "line-through" },
badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
badgeText: { fontSize: 13, fontWeight: "600" },
stat: { flex: 1, borderWidth: 1, borderRadius: 12, padding: 12 },
statValue: { fontSize: 22, fontWeight: "700" },
statLabel: { fontSize: 13 },
progressTrack: { height: 8, borderRadius: 999, overflow: "hidden", width: "100%" },
progressFill: { height: 8, borderRadius: 999 },
empty: { padding: 24, alignItems: "center", borderWidth: 1, borderRadius: 12, gap: 6 },
divider: { height: 1, width: "100%" },
input: { minHeight: 44, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
selectBtn: { minHeight: 44, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, justifyContent: "center" },
selectText: { fontSize: 14, fontWeight: "500" },
btn: { minHeight: 44, borderRadius: 10, paddingHorizontal: 14, justifyContent: "center", alignItems: "center" },
btnText: { fontWeight: "600", fontSize: 14 },
image: { width: "100%", borderRadius: 10 },
price: { fontWeight: "700" },
disabled: { opacity: 0.5 },
banner: { borderWidth: 1, borderRadius: 12, padding: 12, gap: 8 },
bannerText: { fontSize: 14, fontWeight: "500" },
modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", padding: 24 },
modalSheet: { borderWidth: 1, borderRadius: 14, padding: 16, gap: 8 },
modalTitle: { fontSize: 15, fontWeight: "700", marginBottom: 4 },
modalOption: { minHeight: 44, borderRadius: 10, paddingHorizontal: 12, justifyContent: "center" },
modalOptionText: { fontSize: 15, fontWeight: "500" },
modalCloseBtn: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
specRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 8, borderBottomWidth: 1, gap: 10 },
specLabel: { fontSize: 12, fontWeight: "600", textTransform: "uppercase" },
specValue: { fontSize: 14, fontWeight: "600", flexShrink: 1, textAlign: "right" },
splashOverlay: { flex: 1, backgroundColor: "#0D1915", justifyContent: "center", alignItems: "center", padding: 28, gap: 12 },
splashMark: { fontSize: 36, color: "#6EE7B7" },
splashBadge: { fontSize: 11, fontWeight: "700", letterSpacing: 1.5, color: "#A7F3D0", textTransform: "uppercase" },
splashTitle: { fontSize: 32, fontWeight: "700", color: "#F8FAF7", textAlign: "center" },
splashSub: { fontSize: 15, color: "rgba(245,246,241,0.75)", textAlign: "center" },
link: { paddingVertical: 4 },
linkBtn: { minHeight: 40, borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, justifyContent: "center", alignItems: "center" },
linkText: { fontSize: 14, fontWeight: "600" },
textarea: { minHeight: 88, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
spinnerRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6 },
toastBanner: { position: "absolute", left: 20, right: 20, bottom: 24, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
toastText: { fontSize: 14, fontWeight: "600", textAlign: "center" },
tabs: { flexDirection: "row", flexWrap: "wrap", gap: 4, padding: 4, borderRadius: 12, borderWidth: 1 },
tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 9 },
tabText: { fontSize: 14, fontWeight: "600" },
avatar: { alignItems: "center", justifyContent: "center", borderWidth: 1, overflow: "hidden" },
avatarText: { fontWeight: "700" },
tableWrap: { borderWidth: 1, borderRadius: 12, overflow: "hidden", width: "100%" },
tableHeader: { flexDirection: "row", borderBottomWidth: 1, paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
tableHeadCell: { flex: 1, fontSize: 11, fontWeight: "700", textTransform: "uppercase" },
tableRow: { flexDirection: "row", borderBottomWidth: 1, paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
tableCell: { flex: 1, fontSize: 14 },
tableEmpty: { padding: 20, textAlign: "center", fontSize: 14 },
codeBlock: { backgroundColor: "#060912", borderRadius: 12, borderWidth: 1, borderColor: "#1E293B", overflow: "hidden", width: "100%" },
codeBlockHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingVertical: 8, backgroundColor: "#0F172A", borderBottomWidth: 1, borderBottomColor: "#1E293B" },
codeBlockTitle: { fontSize: 12, fontWeight: "600", color: "#94A3B8" },
codeBlockCopy: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: "rgba(99,102,241,0.2)" },
codeBlockCopyText: { fontSize: 11, fontWeight: "700", color: "#C7D2FE" },
codeBlockText: { padding: 14, fontFamily: "Menlo", fontSize: 12.5, lineHeight: 20, color: "#E2E8F0" },
fileUpload: { paddingVertical: 11, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1.5, borderStyle: "dashed", borderColor: "#6366F1", backgroundColor: "rgba(99,102,241,0.12)", alignItems: "center" },
fileUploadText: { fontSize: 13.5, fontWeight: "700", color: "#6366F1" },
chartBox: { borderRadius: 12, borderWidth: 1, padding: 14, gap: 10, width: "100%" },
chartTitle: { fontSize: 13.5, fontWeight: "700" },
chartBars: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-around", height: 120, gap: 8 },
chartCol: { flex: 1, alignItems: "center", gap: 4 },
chartBar: { width: "68%", borderRadius: 5 },
chartVal: { fontSize: 10 },
chartLbl: { fontSize: 10.5 },
accordion: { borderRadius: 10, borderWidth: 1, padding: 12, gap: 8, width: "100%" },
accordionTitle: { fontSize: 14, fontWeight: "700" },
accordionBody: { gap: 8 },
});
