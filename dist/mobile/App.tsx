import React, { useState, useRef, useEffect } from "react";
import { StatusBar as NativeStatusBar, Platform, Keyboard, ScrollView, View, Text, TextInput, Pressable, Switch, Modal, Image, ActivityIndicator, Linking, Vibration, StyleSheet, useWindowDimensions, AccessibilityInfo, findNodeHandle } from "react-native";
import { SafeAreaProvider, SafeAreaView, initialWindowMetrics } from "react-native-safe-area-context";
import { ok, err, some, None, none, Ok, Err, Some, __ae_to_string,
__ae_routeTable, __ae_matchRoute, __ae_is_ok, __ae_is_err, __ae_is_some, __ae_is_none, __ae_unwrap, __ae_unwrap_or,
__ae_is_empty, __ae_first, __ae_last, __ae_map_get, __ae_map_has, __ae_try, __ae_ok_or,
__ae_eq, __ae_assert_eq, __ae_includes, __ae_len, len, uid, now, print, floor, ceil, round, min, max, abs,
__ae_range, __ae_find, __ae_reduce, __ae_sum, __ae_unique, __ae_parse_int, __ae_parse_float,
__ae_map_set, __ae_map_remove, time, log, rand, math, physics, __ae_fail, __ae_own, __ae_dec_any,
__ae_dec_void, __ae_dec_string, __ae_dec_int, __ae_dec_float, __ae_dec_bool, __ae_dec_list,
__ae_dec_option, __ae_dec_result, __ae_dec_map, __ae_dec_enum, __ae_dec_object, __ae_errmsg,
__ae_json_decode, __ae_extern_value, net, ai, email, __ae_crypto, __ae_text } from "./aether-runtime.js";
const __ae_localAPI = __DEV__ && Platform.OS === "android"
? "http://10.0.2.2:3000" : "http://localhost:3000";
const AETHER_API_URL = (process.env.EXPO_PUBLIC_ORKALIO_API_URL?.trim()
|| process.env.EXPO_PUBLIC_AETHER_API_URL?.trim() || __ae_localAPI).replace(/\/+$/, "");
const __AE_NET_ERR = "No se pudo conectar. Inténtalo de nuevo.";
let __aeAuthToken = "";
import { WebView as __ae_FilmSurface } from "react-native-webview";
import { AppState as __ae_FilmState } from "react-native";
type __ae_Film = {
width?: number;
height?: number;
background?: string;
alt?: string;
fps?: number;
duration?: number;
paused?: boolean;
time?: number;
draw: (frame_ms: number, seconds: number, progress: number) => unknown[];
};
const __ae_filmSource = { html: "<!DOCTYPE html><html><head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'\">\n<style>body{margin:0;background:#07132a}canvas{display:block;width:100%;height:100vh}</style>\n</head><body><canvas></canvas><script>\n// Canvas uses logical coordinates. The clock and drawing code are identical\n// in the browser, the Expo WebView and the offline video encoder.\nfunction __ae_filmInt(n, fallback, lo, hi) {\n  return Math.min(hi, Math.max(lo, Number.isFinite(n) ? Math.round(n) : fallback));\n}\n\nfunction __ae_filmOptions(o) {\n  const duration = __ae_filmInt(o.duration, 10000, 16, 120000);\n  return {\n    width: __ae_filmInt(o.width, 960, 1, 4096),\n    height: __ae_filmInt(o.height, 540, 1, 4096),\n    duration,\n    fps: __ae_filmInt(o.fps, 30, 1, 60),\n    paused: !!o.paused,\n    time: o.time == null ? null : __ae_filmInt(o.time, 0, 0, duration),\n    background: __ae_inkColor(o.background, \"#07132A\"),\n  };\n}\nfunction __ae_inkColor(value, fallback) {\n  return /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;\n}\nfunction __ae_filmTime(o, index) {\n  const ms = o.time == null ? (index * 1000) / o.fps : o.time;\n  return [Math.floor(ms), ms / 1000, ms / o.duration];\n}\n// Presets have no natural period. At the end of a cycle, blend into the\n// run-up to t=0. Both clocks advance, including falling snow and rain.\n// Absolute samples keep seeking and offline rendering independent of history.\nfunction __ae_filmLoop(draw, ctx, w, h, seconds, duration, layer, opaque) {\n  if (!(duration > 0) || layer.speed === 0) {\n    draw(ctx, w, h, seconds, layer);\n    return;\n  }\n  const period = duration / 1000;\n  const t = seconds % period;\n  const blend = Math.min(1.25, period / 4);\n  const f = Math.max(0, 1 - (period - t) / blend);\n  const mix = f * f * (3 - 2 * f);\n  draw(ctx, w, h, t, layer, opaque ? 1 : 1 - mix);\n  if (mix > 0) draw(ctx, w, h, t - period, layer, mix);\n}\n\nfunction __ae_filmPaint(ctx, o, seconds, layers) {\n  const w = o.width,\n    h = o.height;\n  ctx.setTransform(ctx.canvas.width / w, 0, 0, ctx.canvas.height / h, 0, 0);\n  ctx.fillStyle = o.background;\n  ctx.fillRect(0, 0, w, h);\n  for (const p of layers) {\n    if (p.op === \"Shader\") {\n      if (p.field) __ae_filmField(ctx, w, h, p);\n      else __ae_filmLoop(__ae_filmShader, ctx, w, h, seconds, o.duration, p, true);\n      continue;\n    }\n    if (p.op === \"Particles\") {\n      __ae_filmLoop(__ae_filmParticles, ctx, w, h, seconds, o.duration, p, false);\n      continue;\n    }\n    const x = p.x ?? 0,\n      y = p.y ?? 0;\n    let top = 0,\n      bottom = h,\n      path;\n    if (p.op === \"Shape\") {\n      // Dynamic paths may be incomplete while editing. Ignore only that layer.\n      try {\n        path = new Path2D(p.path);\n      } catch {\n        continue;\n      }\n    } else {\n      path = new Path2D();\n      if (p.op === \"Circle\") {\n        const radius = Math.max(0, p.radius);\n        if (!Number.isFinite(radius + x + y) || !radius) continue;\n        path.arc(x, y, radius, 0, Math.PI * 2);\n        top = y - radius;\n        bottom = y + radius;\n      } else if (p.op === \"Rect\") {\n        if (!Number.isFinite(x + y + p.width + p.height) || p.width <= 0 || p.height <= 0) continue;\n        path.rect(x, y, p.width, p.height);\n        top = y;\n        bottom = y + p.height;\n      } else if (p.op === \"Line\") {\n        if (!Number.isFinite(p.x1 + p.x2 + p.y1 + p.y2)) continue;\n        path.moveTo(p.x1, p.y1);\n        path.lineTo(p.x2, p.y2);\n      } else continue;\n    }\n    ctx.globalAlpha = __ae_filmInt(p.opacity, 100, 0, 100) / 100;\n    if (p.op !== \"Line\" && p.fill !== \"none\") {\n      const start = __ae_inkColor(p.fill, \"#FFFFFF\");\n      const end = __ae_inkColor(p.end, null);\n      if (end) {\n        const grad = ctx.createLinearGradient(0, top, 0, bottom);\n        grad.addColorStop(0, start);\n        grad.addColorStop(1, end);\n        ctx.fillStyle = grad;\n      } else ctx.fillStyle = start;\n      ctx.fill(path);\n    }\n    const stroke = __ae_inkColor(p.stroke, p.op === \"Line\" && p.stroke !== \"none\" ? \"#FFFFFF\" : null);\n    const weight = __ae_filmInt(p.weight, 1, 0, 1000);\n    if (stroke && weight > 0) {\n      ctx.lineWidth = weight;\n      ctx.lineCap = \"round\";\n      ctx.lineJoin = \"round\";\n      ctx.strokeStyle = stroke;\n      ctx.stroke(path);\n    }\n    ctx.globalAlpha = 1;\n  }\n}\n\n// A field interpolates two colors at normalized pixel centers, top-left origin.\n// Only opcodes from the compiler have GLSL translations. Values use uniforms.\nconst __ae_fields = new WeakMap();\nfunction __ae_fieldGLSL(ops) {\n  const stack = [];\n  let p = 0;\n  if (ops.length > 64) throw Error(\"Invalid field expression\");\n  for (const op of ops) {\n    if (op === \"u\" || op === \"v\") stack.push(op);\n    else if (op === \"i\") stack.push(\"3.14159265359\");\n    else if (op === \"p\") {\n      stack.push(\"params[\" + Math.floor(p / 4) + \"].\" + \"xyzw\"[p % 4]);\n      p++;\n    } else if (op === \"l\") {\n      if (stack.length < 3) throw Error(\"Invalid field expression\");\n      const fraction = stack.pop(),\n        end = stack.pop(),\n        start = stack.pop();\n      stack.push(\"mix(\" + start + \",\" + end + \",\" + fraction + \")\");\n    } else if (\"~scra\".includes(op)) {\n      if (stack.length < 1) throw Error(\"Invalid field expression\");\n      const a = stack.pop();\n      stack.push(\n        op === \"~\"\n          ? \"(-\" + a + \")\"\n          : op === \"a\"\n            ? \"abs(\" + a + \")\"\n            : op === \"r\"\n              ? \"sqrt(max(0., \" + a + \"))\"\n              : (op === \"s\" ? \"sin\" : \"cos\") + \"(\" + a + \")\",\n      );\n    } else {\n      if (stack.length < 2) throw Error(\"Invalid field expression\");\n      const b = stack.pop(),\n        a = stack.pop();\n      if (\"+-*\".includes(op)) stack.push(\"(\" + a + op + b + \")\");\n      else if (op === \"t\") stack.push(\"angleOf(\" + a + \",\" + b + \")\");\n      else if (op === \"/\") stack.push(\"divide(\" + a + \",\" + b + \")\");\n      else if (op === \"m\" || op === \"M\") stack.push((op === \"m\" ? \"min\" : \"max\") + \"(\" + a + \",\" + b + \")\");\n      else throw Error(\"Unknown field operation\");\n    }\n  }\n  if (stack.length !== 1 || p > 24) throw Error(\"Invalid field expression\");\n  return stack[0];\n}\n\nfunction __ae_fieldProgram(gl, ops) {\n  const expr = __ae_fieldGLSL(ops);\n  const program = gl.createProgram();\n  const compile = (kind, source) => {\n    const shader = gl.createShader(kind);\n    gl.shaderSource(shader, source);\n    gl.compileShader(shader);\n    const compiled = gl.getShaderParameter(shader, gl.COMPILE_STATUS);\n    if (compiled) gl.attachShader(program, shader);\n    gl.deleteShader(shader);\n    return compiled;\n  };\n  const vertex = compile(\n    gl.VERTEX_SHADER,\n    `#version 300 es\n  void main(){\n    vec2 p = gl_VertexID==0 ? vec2(-1.,-1.) : gl_VertexID==1 ? vec2(3.,-1.) : vec2(-1.,3.);\n    gl_Position=vec4(p,0.,1.);\n  }`,\n  );\n  const fragment = compile(\n    gl.FRAGMENT_SHADER,\n    `#version 300 es\n  precision highp float;\n  uniform vec2 dims;\n  uniform vec3 lowColor, highColor;\n  uniform vec4 params[6];\n  out vec4 result;\n  float angleOf(float y,float x){return x==0. ? sign(y)*1.57079632679 : atan(y,x);}\n  float divide(float a,float b){return abs(b)<0.000001 ? 0. : a/b;}\n  void main(){\n    float u=gl_FragCoord.x/dims.x;\n    float v=1.-gl_FragCoord.y/dims.y;\n    float value=${expr};\n    result=vec4(mix(lowColor,highColor,clamp(value,0.,1.)),1.);\n  }`,\n  );\n  gl.linkProgram(program);\n  if (!vertex || !fragment || !gl.getProgramParameter(program, gl.LINK_STATUS)) {\n    gl.deleteProgram(program);\n    return null;\n  }\n  const uniform = (name) => gl.getUniformLocation(program, name);\n  return {\n    program,\n    dims: uniform(\"dims\"),\n    low: uniform(\"lowColor\"),\n    high: uniform(\"highColor\"),\n    params: uniform(\"params[0]\"),\n  };\n}\n\nfunction __ae_fieldCpu(state, w, h, field, low, high) {\n  // A bounded software surface keeps video export and non-WebGL hosts usable.\n  const scale = Math.min(1, 480 / w, 360 / h);\n  const width = Math.max(1, Math.round(w * scale)),\n    height = Math.max(1, Math.round(h * scale));\n  if (!state.bitmap || state.bitmap.width !== width || state.bitmap.height !== height) {\n    state.bitmap = __ae_filmSurface(width, height);\n    state.cpu = state.bitmap.getContext(\"2d\");\n    state.image = state.cpu.createImageData(width, height);\n    // Interpret an instruction once per scanline. Reuse registers for the\n    // whole frame instead of dispatching an opcode for each individual pixel.\n    state.rows = Array.from({ length: 64 }, () => new Float32Array(width));\n    state.u = Float32Array.from({ length: width }, (_, x) => (x + 0.5) / width);\n  }\n  const { data } = state.image,\n    { rows } = state,\n    { ops, values } = field;\n  let pixel = 0;\n  for (let y = 0; y < height; y++) {\n    let n = 0,\n      p = 0;\n    for (const op of ops) {\n      const a = rows[n - 1],\n        b = rows[n - 2];\n      switch (op) {\n        case \"p\":\n          rows[n++].fill(values[p++]);\n          break;\n        case \"u\":\n          rows[n++].set(state.u);\n          break;\n        case \"v\":\n          rows[n++].fill((y + 0.5) / height);\n          break;\n        case \"i\":\n          rows[n++].fill(Math.PI);\n          break;\n        case \"a\":\n          for (let x = 0; x < width; x++) a[x] = Math.abs(a[x]);\n          break;\n        case \"~\":\n          for (let x = 0; x < width; x++) a[x] = -a[x];\n          break;\n        case \"s\":\n          for (let x = 0; x < width; x++) a[x] = Math.sin(a[x]);\n          break;\n        case \"c\":\n          for (let x = 0; x < width; x++) a[x] = Math.cos(a[x]);\n          break;\n        case \"r\":\n          for (let x = 0; x < width; x++) a[x] = Math.sqrt(Math.max(0, a[x]));\n          break;\n        case \"+\":\n          for (let x = 0; x < width; x++) b[x] += a[x];\n          n--;\n          break;\n        case \"-\":\n          for (let x = 0; x < width; x++) b[x] -= a[x];\n          n--;\n          break;\n        case \"*\":\n          for (let x = 0; x < width; x++) b[x] *= a[x];\n          n--;\n          break;\n        case \"/\":\n          for (let x = 0; x < width; x++) b[x] = Math.abs(a[x]) < 1e-6 ? 0 : b[x] / a[x];\n          n--;\n          break;\n        case \"t\":\n          for (let x = 0; x < width; x++) b[x] = a[x] === 0 && b[x] === 0 ? 0 : Math.atan2(b[x], a[x]);\n          n--;\n          break;\n        case \"l\": {\n          const start = rows[n - 3];\n          for (let x = 0; x < width; x++) start[x] = a[x] === 1 ? b[x] : start[x] + (b[x] - start[x]) * a[x];\n          n -= 2;\n          break;\n        }\n        case \"m\":\n          for (let x = 0; x < width; x++) b[x] = Math.min(b[x], a[x]);\n          n--;\n          break;\n        case \"M\":\n          for (let x = 0; x < width; x++) b[x] = Math.max(b[x], a[x]);\n          n--;\n          break;\n      }\n    }\n    for (let x = 0; x < width; x++) {\n      const t = Math.min(1, Math.max(0, rows[0][x]));\n      for (let c = 0; c < 3; c++) data[pixel++] = low[c] + (high[c] - low[c]) * t;\n      data[pixel++] = 255;\n    }\n  }\n  state.cpu.putImageData(state.image, 0, 0);\n  return state.bitmap;\n}\nfunction __ae_filmField(ctx, w, h, layer) {\n  const rgb = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));\n  const low = rgb(__ae_inkColor(layer.color, \"#07132A\")),\n    high = rgb(__ae_inkColor(layer.accent, \"#49F2C7\"));\n  const { ops, values } = layer.field;\n  let state = __ae_fields.get(ctx);\n  if (!state) {\n    state = { programs: new Map(), values: new Float32Array(24) };\n    __ae_fields.set(ctx, state);\n    if (typeof WebGL2RenderingContext !== \"undefined\") {\n      const surface = __ae_filmSurface(w, h);\n      state.gl = surface.getContext(\"webgl2\", { alpha: false, antialias: false });\n      surface.addEventListener(\"webglcontextlost\", (event) => event.preventDefault());\n      surface.addEventListener(\"webglcontextrestored\", () => state.programs.clear());\n    }\n  }\n  const { gl, programs } = state;\n  if (gl && !gl.isContextLost()) {\n    if (gl.canvas.width !== w) gl.canvas.width = w;\n    if (gl.canvas.height !== h) gl.canvas.height = h;\n    if (!programs.has(ops)) {\n      if (programs.size >= 8) {\n        const key = programs.keys().next().value;\n        const old = programs.get(key);\n        if (old) gl.deleteProgram(old.program);\n        programs.delete(key);\n      }\n      programs.set(ops, __ae_fieldProgram(gl, ops));\n    }\n    const f = programs.get(ops);\n    if (f) {\n      gl.viewport(0, 0, w, h);\n      gl.useProgram(f.program);\n      gl.uniform2f(f.dims, w, h);\n      gl.uniform3f(f.low, low[0] / 255, low[1] / 255, low[2] / 255);\n      gl.uniform3f(f.high, high[0] / 255, high[1] / 255, high[2] / 255);\n      if (f.params !== null) {\n        state.values.set(values);\n        gl.uniform4fv(f.params, state.values, 0, 4 * Math.ceil(values.length / 4));\n      }\n      gl.drawArrays(gl.TRIANGLES, 0, 3);\n      ctx.drawImage(gl.canvas, 0, 0, w, h);\n      return;\n    }\n  }\n  ctx.drawImage(__ae_fieldCpu(state, w, h, layer.field, low, high), 0, 0, w, h);\n}\nfunction __ae_filmSurface(width, height) {\n  const c = document.createElement(\"canvas\");\n  c.width = width;\n  c.height = height;\n  return c;\n}\n\nfunction __ae_filmPlayer(canvas, request) {\n  const context = canvas.getContext(\"2d\", { alpha: false });\n  const reduce = matchMedia(\"(prefers-reduced-motion: reduce)\");\n  let settings,\n    frame,\n    previous,\n    sampled = -1,\n    elapsed = 0,\n    pending = false;\n  let visible = true,\n    disposed = false,\n    generation = 0;\n  function stopped() {\n    return settings.paused || settings.time != null || reduce.matches;\n  }\n  function refresh(keepClock = false) {\n    sampled = -1;\n    pending = false;\n    generation++;\n    // A reactive update may arrive on every display frame. Reuse the\n    // scheduled tick in that case, so changing colors never freezes time.\n    if (keepClock === true && frame !== undefined) return;\n    cancelAnimationFrame(frame);\n    previous = undefined;\n    frame = undefined;\n    if (!disposed && settings && visible && !document.hidden) frame = requestAnimationFrame(tick);\n  }\n  // A WebView can be slower than the display. Keep at most one outstanding\n  // drawing request, and never apply a late reply after pause, seek or resize.\n  function present(id, seconds, layers) {\n    if (disposed || id !== generation || !pending) return;\n    pending = false;\n    __ae_filmPaint(context, settings, seconds, layers);\n  }\n  function tick(now) {\n    frame = undefined;\n    if (disposed || !visible || document.hidden) return;\n    if (previous !== undefined && !stopped()) elapsed += now - previous;\n    previous = now;\n    elapsed = elapsed % settings.duration;\n    const index = Math.floor((elapsed * settings.fps) / 1000);\n    if (!pending && index !== sampled) {\n      sampled = index;\n      pending = true;\n      const time = __ae_filmTime(settings, index);\n      const id = ++generation;\n      const layers = request(id, time);\n      if (layers) present(id, time[1], layers);\n    }\n    if (!stopped()) frame = requestAnimationFrame(tick);\n  }\n  const observer =\n    typeof IntersectionObserver !== \"undefined\" &&\n    new IntersectionObserver((entries) => {\n      visible = entries[entries.length - 1].isIntersecting;\n      refresh();\n    });\n  if (observer) observer.observe(canvas);\n  document.addEventListener(\"visibilitychange\", refresh);\n  reduce.addEventListener(\"change\", refresh);\n  return {\n    present,\n    update(config) {\n      const playing = settings && !stopped() && visible && !document.hidden;\n      settings = __ae_filmOptions(config);\n      if (settings.time != null) elapsed = settings.time;\n      if (canvas.width !== settings.width) canvas.width = settings.width;\n      if (canvas.height !== settings.height) canvas.height = settings.height;\n      refresh(playing && !stopped());\n    },\n    dispose() {\n      disposed = true;\n      cancelAnimationFrame(frame);\n      document.removeEventListener(\"visibilitychange\", refresh);\n      reduce.removeEventListener(\"change\", refresh);\n      if (observer) observer.disconnect();\n    },\n  };\n}\n\nconst film=__ae_filmPlayer(document.querySelector(\"canvas\"),(id,time)=>{\n  window.ReactNativeWebView.postMessage(JSON.stringify({id,time}));\n});\nfunction receive(e) {\n  if(typeof e.data!==\"string\")return;\n  const data=JSON.parse(e.data);\n  if(data.options) film.update(data.options);\n  else if(Array.isArray(data.layers))film.present(data.id,data.seconds,data.layers);\n}\ndocument.addEventListener(\"message\",receive);\nwindow.addEventListener(\"message\",receive);\n</script></body></html>\n" };
function __ae_Canvas({ spec }: { spec: __ae_Film }) {
const ref = React.useRef<__ae_FilmSurface>(null);
const reduced = React.useSyncExternalStore(__ae_watchMotion, () => __ae_reduced);
const [active, setActive] = React.useState(__ae_FilmState.currentState === "active");
React.useEffect(() => {
const sub = __ae_FilmState.addEventListener("change", (s) => setActive(s === "active"));
return () => sub.remove();
}, []);
const dimension = (v: number | undefined, d: number) => Math.max(1, Math.min(4096, Math.round(v ?? d)));
const ratio = dimension(spec.width, 960) / dimension(spec.height, 540);
const config = JSON.stringify({
options: { ...spec, paused: !!spec.paused || reduced !== false || !active },
});
const refresh = () => ref.current?.postMessage(config);
React.useEffect(refresh, [spec, config]);
return (
<View
accessible
accessibilityRole="image"
accessibilityLabel={spec.alt || "Canvas"}
pointerEvents="none"
style={{ width: "100%", aspectRatio: ratio, overflow: "hidden", backgroundColor: spec.background || "#07132A" }}
>
<__ae_FilmSurface
ref={ref}
source={__ae_filmSource}
style={{ backgroundColor: "transparent" }}
originWhitelist={["*"]}
allowFileAccess={false}
domStorageEnabled={false}
onShouldStartLoadWithRequest={(req) =>
req.url === "about:blank" || req.url.startsWith("data:text/html")
}
scrollEnabled={false}
setSupportMultipleWindows={false}
onLoadEnd={refresh}
onMessage={(e) => {
const { id, time } = JSON.parse(e.nativeEvent.data);
if (!Array.isArray(time) || time.length !== 3 || !time.every(Number.isFinite)) return;
const layers = spec.draw(time[0], time[1], time[2]);
ref.current?.postMessage(JSON.stringify({ id, seconds: time[1], layers }));
}}
/>
</View>
);
}
const __ae_motionSubscribers = new Set<() => void>();
let __ae_reduced: boolean | null = null;
let __ae_motionListener: ReturnType<typeof AccessibilityInfo.addEventListener> | undefined;
function __ae_watchMotion(notify: () => void) {
__ae_motionSubscribers.add(notify);
if (__ae_motionSubscribers.size === 1) {
const update = (value: boolean) => {
__ae_reduced = value;
__ae_motionSubscribers.forEach(fn => fn());
};
const listener = AccessibilityInfo.addEventListener("reduceMotionChanged", update);
__ae_motionListener = listener;
AccessibilityInfo.isReduceMotionEnabled().then(value => {
if (listener === __ae_motionListener && __ae_reduced === null) update(value);
}).catch(() => {});
}
return () => {
__ae_motionSubscribers.delete(notify);
if (!__ae_motionSubscribers.size) {
__ae_motionListener?.remove();
__ae_motionListener = undefined;
__ae_reduced = null;
}
};
}
import { WebView as __ae_LandWindow } from "react-native-webview";
import { AppState as __ae_LandAppState } from "react-native";
type __ae_LandscapeProps = {
sky?: string;
terrain?: string;
seed?: number;
wind?: number;
intensity?: number;
speed?: number;
time?: number;
village?: boolean;
paused?: boolean;
alt?: string;
};
const __ae_landSource = { html: "<!doctype html><html lang=\"en\"><head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'\">\n<style>body{margin:0;background:#081731}canvas{display:block;width:100%;height:100vh}</style>\n</head><body><canvas></canvas><script>\n// A deterministic landscape. Coordinates in the public API are independent of\n// pixel density. The clock is external so offline recording and pause agree.\nfunction __ae_landOptions(input) {\n  const number = (value, fallback, max) =>\n    value == null || !Number.isFinite(+value) ? fallback : Math.min(max, Math.max(0, Math.round(+value)));\n  return {\n    sky: [\"dawn\", \"night\"].includes(input.sky) ? input.sky : \"aurora\",\n    terrain: [\"islands\", \"open\"].includes(input.terrain) ? input.terrain : \"fjord\",\n    seed: number(input.seed, 17, 65535),\n    wind: number(input.wind, 42, 100),\n    intensity: number(input.intensity, 78, 100),\n    speed: number(input.speed, 100, 300),\n    time: number(input.time, null, 20000),\n    village: input.village !== false,\n    paused: !!input.paused,\n  };\n}\n\nfunction __ae_landRandom(seed) {\n  let state = (seed + 1) * 7919;\n  return function random() {\n    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;\n    return state / 4294967296;\n  };\n}\n\nfunction __ae_landNoise(seed) {\n  const random = __ae_landRandom(seed);\n  const grid = Float32Array.from({ length: 65536 }, () => random() * 2 - 1);\n  // Smooth, periodically tiled noise for terrain erosion and moving water.\n  function noise(x, y) {\n    const i = Math.floor(x),\n      j = Math.floor(y);\n    let u = x - i,\n      v = y - j;\n    u *= u * (3 - 2 * u);\n    v *= v * (3 - 2 * v);\n    const a = i & 255,\n      b = (i + 1) & 255,\n      c = (j & 255) << 8,\n      d = ((j + 1) & 255) << 8;\n    return (\n      (grid[c + a] * (1 - u) + grid[c + b] * u) * (1 - v) + (grid[d + a] * (1 - u) + grid[d + b] * u) * v\n    );\n  }\n  function fractal(x, y, count) {\n    let sum = 0,\n      amplitude = 0.6;\n    for (let i = 0; i < count; ++i) {\n      sum += noise(x, y) * amplitude;\n      const x1 = x * 1.71 + y * 1.19;\n      y = y * 1.71 - x * 1.19;\n      x = x1;\n      amplitude *= 0.54;\n    }\n    return sum;\n  }\n  return { random, noise, fractal };\n}\n\nfunction __ae_landBackdrop(ctx, w, h, line, settings, field) {\n  const { random, noise, fractal } = field;\n  const dawn = settings.sky === \"dawn\",\n    night = settings.sky === \"night\";\n  const base = ctx.createImageData(w, line);\n  const px = base.data;\n  const edge = new Int32Array(w).fill(line);\n  const scale = w / 1440;\n  const clamp = (v) => Math.min(1, Math.max(0, v));\n  const lerp = (a, b, k) => a + (b - a) * k;\n  for (let y = 0; y < line; ++y) {\n    const v = y / line,\n      horizon = v * v,\n      air = horizon * horizon;\n    for (let x = 0; x < w; ++x) {\n      const u = x / w,\n        i = (y * w + x) * 4;\n      const mist = fractal(u * 7, v * 5, 5);\n      const dust = dawn ? 0 : fractal(u * 38, v * 19, 4) + 0.22 * noise(x * 0.21, y * 0.21);\n      const band = u - 0.78 + 0.36 * v + mist * 0.15;\n      const stars = 1 / (1 + 100 * band * band);\n      const veil = stars * Math.max(0, 0.45 + mist + dust * 0.65);\n      const light = Math.exp(-12 * (u - 0.54) ** 2) * air;\n      const grain = random() * 3 - 1.5;\n      if (dawn) {\n        const sun = Math.exp(-18 * ((u - 0.58) ** 2 + (v - 0.83) ** 2));\n        const cloud = clamp((fractal(u * 5 + v, v * 36, 6) + mist * 0.45 - 0.12) * 2.5) * v;\n        px[i] = 30 + 212 * v + 66 * sun - 35 * cloud + grain;\n        px[i + 1] = 46 + 70 * v + 107 * sun - 27 * cloud + grain;\n        px[i + 2] = 95 + 45 * v - 44 * air + 35 * sun - 6 * cloud + grain;\n      } else {\n        const haze = 6 * mist + 27 * veil + grain;\n        px[i] = 4 + 12 * v + (night ? 63 : 28) * air + 39 * light + haze * 0.86;\n        px[i + 1] = 9 + 38 * v + (night ? 31 : 66) * air + 16 * light + haze;\n        px[i + 2] = 27 + 69 * v + 12 * air + 17 * light + haze * 1.5;\n      }\n      px[i + 3] = 255;\n    }\n  }\n\n  // Render ridges front to back along the line of sight. Slope, exposure\n  // and altitude determine where snow accumulates on each crag.\n  if (settings.terrain !== \"open\") {\n    const islands = settings.terrain === \"islands\";\n    const profiles = [\n      [\n        0.18, 0.16, 0.11, 0.08, 0.09, 0.067, 0.13, 0.08, 0.105, 0.072, 0.063, 0.079, 0.05, 0.082, 0.12, 0.085,\n        0.15, 0.17, 0.14, 0.16, 0.17,\n      ],\n      [\n        0.1, 0.15, 0.21, 0.138, 0.106, 0.142, 0.097, 0.056, 0.08, 0.047, 0.028, 0.037, 0.045, 0.071, 0.108,\n        0.095, 0.162, 0.121, 0.229, 0.171, 0.145,\n      ],\n      [\n        0.212, 0.24, 0.184, 0.148, 0.078, 0.051, 0.067, 0.036, 0.008, 0, 0, 0, 0, 0.012, 0.04, 0.068, 0.111,\n        0.207, 0.135, 0.192, 0.218,\n      ],\n    ];\n    const prev = new Float32Array(w);\n    const drop = new Float32Array(w);\n    const section = new Float32Array(w);\n    const crest = new Float32Array(w);\n    for (let layer = 0; layer < 3; ++layer) {\n      const profile = profiles[layer];\n      const rise = islands ? 0.34 : 1;\n      const fog = [0.65, 0.34, 0.065][layer];\n      const depth = Math.ceil(h * (0.105 + layer * 0.025));\n      for (let x = 0; x < w; x++) {\n        const t = (x / w) * 20,\n          j = Math.floor(t);\n        const peak = lerp(profile[j], profile[j + 1], t - j);\n        const cut = fractal((x / w) * 42, 91 + layer * 12, 6);\n        crest[x] = Math.max(0, (peak + cut * 0.032 * clamp(peak * 20)) * h * rise);\n        drop[x] = 0;\n      }\n      prev.fill(0);\n      for (let z = 0; z <= depth; z++) {\n        const f = z / depth;\n        for (let x = 0; x < w; x++) {\n          const X = x / h,\n            Z = z / h;\n          const shift =\n            (1 - f) *\n            (0.014 * noise(X * 15, layer * 14 + Z * 18) +\n              0.09 * noise(X * 9, layer * 19) +\n              0.036 * Math.sin(X * 70));\n          const rim = crest[x];\n          const scar = fractal(X * 18 + shift * 10, layer * 27 + Z * 8, 6);\n          const height = Math.max(\n            0,\n            rim *\n              (f ** 0.84 + (scar * 0.35 + 0.055 * noise(X * 125 + shift * 47, Z * 70)) * Math.sin(f * 2.64)),\n          );\n          section[x] = height;\n          if (height <= drop[x]) continue;\n          const slopeX = (height - (x > 2 ? section[x - 3] : height)) / 3;\n          const slopeZ = height - prev[x];\n          const normal = 1 / Math.sqrt(1 + slopeX * slopeX + slopeZ * slopeZ * 0.36);\n          const face = clamp((0.55 + slopeX * 0.78 - slopeZ * 0.14) * normal);\n          const snow = islands\n            ? 0\n            : clamp(\n                (normal * 0.52 + (height / h) * 3.0 + scar * 0.44 + 0.16 * noise(X * 163, Z * 78) - 0.58) * 6,\n              );\n          const frost = (snow * 0.83 + 0.17) * (0.3 + face * 0.92) * clamp((height / h) * 18);\n          const k = Math.max(0, Math.round(line - height));\n          const end = line - Math.round(drop[x]);\n          drop[x] = height;\n          if (end <= k) continue;\n          edge[x] = Math.min(edge[x], k);\n          const haze = fog + (1 - fog) * 0.1 * (1 - f);\n          const light = dawn ? 1.2 : night ? 0.91 : 1;\n          const r = lerp(3 + frost * (dawn ? 219 : 94) * light, dawn ? 212 : 45, haze);\n          const g = lerp(11 + frost * (dawn ? 131 : 137) * light, dawn ? 114 : 89, haze);\n          const b = lerp(23 + frost * (dawn ? 117 : 171) * light, dawn ? 136 : 135, haze);\n          for (let y = k; y < end; y++) {\n            const i = (y * w + x) * 4;\n            const grit = (random() - 0.5) * (2 + frost * 15);\n            px[i] = r + grit;\n            px[i + 1] = g + grit;\n            px[i + 2] = b + grit;\n          }\n        }\n        prev.set(section);\n      }\n    }\n  }\n  ctx.putImageData(base, 0, 0);\n  ctx.save();\n  ctx.scale(scale, scale);\n  const sea = line / scale;\n  function halo(x, y, r, color) {\n    const g = ctx.createRadialGradient(x, y, 0, x, y, r);\n    g.addColorStop(0, color);\n    g.addColorStop(1, color.slice(0, 7) + \"00\");\n    ctx.fillStyle = g;\n    ctx.fillRect(x - r, y - r, r * 2, r * 2);\n  }\n  if (!dawn) {\n    // Keep stars and village lights fixed when changing sky or resolution.\n    const random = __ae_landRandom(settings.seed + 101);\n    ctx.globalCompositeOperation = \"lighter\";\n    for (let j = 0; j < 3200; j++) {\n      const x = random() * 1440,\n        y = random() * sea;\n      const value = random() ** 7,\n        size = 0.44 + value * 1.06;\n      if (y * scale >= edge[Math.floor(x * scale)] - 1) continue;\n      ctx.fillStyle = \"rgba(221,244,255,\" + (0.15 + value * 0.8) * (1 - (y / sea) * 0.72) + \")\";\n      ctx.fillRect(x, y, size, size);\n      if (value > 0.85) halo(x, y, size * 3.3, \"#9bcdff56\");\n    }\n    ctx.globalCompositeOperation = \"source-over\";\n  }\n  if (dawn || night) {\n    const x = 1440 * (dawn ? 0.58 : 0.67),\n      y = sea * (dawn ? 0.77 : 0.295),\n      r = dawn ? 23 : 28;\n    halo(x, y, 172, dawn ? \"#ffe9a9a6\" : \"#afcef54f\");\n    halo(x, y, 63, dawn ? \"#ffedbcbc\" : \"#b3daf982\");\n    ctx.beginPath();\n    ctx.arc(x, y, r, 0, Math.PI * 2);\n    ctx.fillStyle = dawn ? \"#fff9da\" : \"#ebf9ff\";\n    ctx.fill();\n  }\n  if (settings.terrain !== \"open\") {\n    const random = __ae_landRandom(settings.seed + 102);\n    const points = (color, ...p) => {\n      ctx.fillStyle = color;\n      ctx.beginPath();\n      for (let k = 0; k < p.length; k += 2) ctx.lineTo(p[k], p[k + 1]);\n      ctx.closePath();\n      ctx.fill();\n    };\n    const shore = (x) =>\n      Math.max(0, 22 * Math.exp(-((x - 226) ** 2) / 32500) + 10 * Math.exp(-((x - 38) ** 2) / 26000) - 1);\n    for (let x = 0; x < 560; x++) {\n      const dy = shore(x);\n      if (dy < 0.25) continue;\n      const ground = sea - dy + random() * 1.3;\n      ctx.fillStyle = \"#040d16\";\n      ctx.fillRect(x, ground, 1, sea - ground);\n      if (x % 2 === 0) {\n        const tree = (0.27 + random() ** 2) * Math.min(75, dy * 2.1) * (x > 145 ? 0.37 : 1);\n        const apex = ground - tree;\n        const rad = tree * 0.13;\n        ctx.fillRect(x, apex, 1, tree + 2);\n        for (let f = 0.1; f < 1; f += 0.1) {\n          const t = apex + tree * f,\n            r = rad * f * (0.5 + random());\n          points(\"#030b15\", x, t - tree * 0.18, x - r, t + 1, x, t, x + r, t + 2);\n        }\n        for (let col = Math.floor(x * scale); col < Math.ceil((x + 2) * scale); col++)\n          edge[col] = Math.min(edge[col], Math.floor(apex * scale));\n      }\n    }\n    if (settings.village) {\n      const lamps = [];\n      for (const [x, sz] of [\n        [422, 0.17],\n        [401, 0.25],\n        [352, 0.31],\n        [324, 0.46],\n        [293, 0.36],\n        [230, 0.93],\n        [182, 0.62],\n        [143, 0.24],\n        [121, 0.35],\n      ]) {\n        const y = sea - shore(x) * 0.37;\n        ctx.save();\n        ctx.translate(x, y);\n        ctx.scale(sz, sz);\n        points(\"#461e1c\", -19, 0, -19, -23, 0, -40, 19, -23, 19, 0);\n        points(\"#261c20\", 19, 0, 19, -23, 48, -23, 48, -2);\n        points(\"#152537\", 0, -40, 31, -40, 52, -21, 19, -21);\n        points(\"#7498ac\", -23, -21, 0, -43, 33, -43, 52, -22, 34, -28, 1, -38, -20, -20);\n        ctx.fillStyle = \"#a2b8bd\";\n        ctx.fillRect(24, -46, 4, 7);\n        ctx.fillStyle = \"#102030\";\n        ctx.fillRect(24, -46, 2, 7);\n        ctx.fillStyle = \"#1b12134f\";\n        for (let nb = -18; nb < 18; nb += 2.3) ctx.fillRect(nb, -21, 1.2, 20);\n        ctx.fillStyle = \"#6d95b0\";\n        ctx.fillRect(-20, -2, 39, 1.2);\n        ctx.fillStyle = \"#091225\";\n        ctx.fillRect(-3, -12, 7, 13);\n        ctx.fillRect(-21, 0, 73, 1.4);\n        for (const [a, b] of [\n          [-12, -15],\n          [7, -15],\n          [-2, -29],\n          [26, -15],\n          [38, -15],\n        ]) {\n          if (random() < 0.23 && sz < 0.8) continue;\n          ctx.fillStyle = \"#ffa646\";\n          ctx.fillRect(a - 1, b - 1, 5, 7);\n          ctx.fillStyle = \"#fff8b5\";\n          ctx.fillRect(a, b, 3, 5);\n          ctx.fillStyle = \"#ce7139\";\n          ctx.fillRect(a, b + 2, 3, 0.65);\n          lamps.push([x + (a + 1) * sz, (b + 2) * sz + y, sz]);\n        }\n        ctx.restore();\n      }\n      for (let j = 0; j < 63; j++) {\n        const x = 930 + random() * 484,\n          y = sea - 1 - random() ** 3 * 11;\n        lamps.push([x, y, 0.09 + random() * 0.19]);\n      }\n      ctx.globalCompositeOperation = \"lighter\";\n      for (const [x, y, k] of lamps) {\n        ctx.fillStyle = \"#ffbb66\";\n        ctx.fillRect(x, y, 1.2, 1);\n        halo(x, y, 5 * k + 1, \"#ffa135e1\");\n        halo(x, y, 19 * k, \"#ff690f4f\");\n      }\n    }\n  }\n  ctx.restore();\n  return { pixels: ctx.getImageData(0, 0, w, line).data, edge };\n}\n\n// Project folded sheets of light into a pair of reusable emission buffers.\n// A ray is green near the lower edge and violet at higher altitudes.\nfunction __ae_landAurora(w, h, line, field) {\n  const columns = w + Math.ceil(w * 0.45),\n    offset = Math.floor(w * 0.225);\n  const mint = new Float32Array(columns * line),\n    violet = new Float32Array(columns * line);\n  const { noise } = field;\n  const sin = Math.sin,\n    cos = Math.cos;\n  const green = new Float32Array(512),\n    purple = new Float32Array(512);\n  for (let j = 0; j < 512; j++) {\n    const t = j / 384 - 0.27;\n    green[j] = Math.exp(-Math.abs(t) * 7.4) * (t < 0 ? 0.14 + 0.86 * Math.exp(t * 32) : 1);\n    purple[j] = Math.max(0, t) * Math.exp(-((t - 0.12) ** 2) * 12) * 1.25;\n  }\n  function sheet(layer, phase) {\n    const step = 0.5 / w;\n    for (let s = -0.27; s <= 1.27; s += step) {\n      const bend = 18 * s + layer * 5 + 0.6 * cos(phase * 2 - 11 * s);\n      const fold = 0.63 * sin(bend * 1.75 + phase) + 0.26 * sin(bend * 3.2 - phase);\n      const ripple =\n        0.46 * noise(s * 19, layer * 41 + sin(phase)) + 0.18 * noise(s * 58, 13 + cos(phase * 2));\n      let x, base, size, glow;\n      if (layer === 0) {\n        x = s + 0.013 * sin(bend + 0.4 * sin(phase)) + 0.007 * fold;\n        base =\n          0.39 + 0.058 * sin(7.6 * s - 1.35 + 0.48 * sin(phase)) + 0.013 * sin(bend + 0.8) + 0.014 * fold;\n        size = 0.34 + 0.09 * cos(4 * s + phase);\n        glow = 0.29;\n      } else if (layer === 1) {\n        x = s + 0.024 * sin(bend + 1.1) + 0.017 * fold;\n        base =\n          0.19 +\n          0.115 * sin(4.35 * s + 0.7 + 0.45 * sin(phase - 0.8)) +\n          0.072 * sin(s * 13.1 - 2.3 + 0.76 * cos(phase)) +\n          0.035 * fold;\n        size = 0.72 + 0.22 * cos(s * 9 - phase);\n        glow = 1.28;\n      } else {\n        x = s + 0.027 * sin(bend + 0.8) + 0.01 * fold;\n        base = 0.125 + 0.14 * sin(5.2 * s - 1.8 + 0.34 * cos(phase)) + 0.028 * sin(bend + 0.6) + 0.021 * fold;\n        size = 0.69;\n        glow = 0.72;\n      }\n      const xi = x * w + offset,\n        col = Math.floor(xi),\n        fraction = xi - col;\n      if (col < 0 || col >= columns - 1) continue;\n      const curtain = 0.51 + 0.3 * cos(phase - 17 * s) + 0.18 * sin(42 * s + phase * 2) + ripple;\n      const threads =\n        0.91 +\n        0.46 * noise(180 * s + cos(phase), layer * 9 + sin(phase)) +\n        0.36 * noise(s * 541, 7 + sin(phase * 2));\n      const a = Math.max(0.025, curtain) * threads * glow * 0.5;\n      const b = (base + ripple * 0.022) * h,\n        length = size * h * (0.93 + ripple * 0.4);\n      const end = Math.min(line, Math.ceil(b + length * 0.27));\n      const rate = 384 / length;\n      let k = (b + 0.27 * length) * rate;\n      for (let i = col; i < end * columns; i += columns, k -= rate) {\n        if (k >= 512) continue;\n        const g = green[k | 0] * a,\n          v = purple[k | 0] * a;\n        mint[i] += g * (1 - fraction);\n        mint[i + 1] += g * fraction;\n        violet[i] += v * (1 - fraction);\n        violet[i + 1] += v * fraction;\n      }\n    }\n  }\n  // A soft core around each filament keeps the glow continuous when folds\n  // overlap. The same projection is used for both emission bands.\n  const soft = new Float32Array(columns * line);\n  const brightness = Float32Array.from({ length: 4096 }, (_, n) => 1 - Math.exp(-n / 270));\n  const tone = (n) => brightness[Math.min(4095, n | 0)];\n  return (rgba, backdrop, phase, gain) => {\n    mint.fill(0);\n    violet.fill(0);\n    sheet(0, phase);\n    sheet(1, phase);\n    sheet(2, phase);\n    const weight = Math.min(0.3, 24 / w);\n    for (let y = 0; y < line; y++) {\n      let g = 0;\n      const first = y * columns,\n        last = first + columns - 1;\n      for (let i = first; i <= last; i++) {\n        g += (mint[i] - g) * weight;\n        soft[i] = g;\n      }\n      for (let i = last; i >= first; i--) {\n        g += (soft[i] - g) * weight;\n        soft[i] = g;\n      }\n    }\n    const { pixels, edge } = backdrop;\n    for (let y = 0; y < line; y++) {\n      const v = y / h;\n      const tilt = 1.21 - v * 0.49,\n        delta = -w * (tilt - 1) * 0.19;\n      let src = offset + w * 0.5 * (1 - tilt) + delta;\n      for (let x = 0; x < w; x++, src += tilt) {\n        if (y >= edge[x]) continue;\n        const ix = Math.min(columns - 2, Math.max(0, src));\n        const l = ix | 0,\n          t = ix - l,\n          j = y * columns + l;\n        const m = mint[j] + (mint[j + 1] - mint[j]) * t;\n        const p = violet[j] + (violet[j + 1] - violet[j]) * t;\n        const blur = soft[j];\n        const em = tone(((m / (1 + 1.3 * m)) * 0.63 + blur * 0.91) * gain);\n        const upper = tone((p / (1 + p)) * gain * 0.83);\n        const i = (y * w + x) * 4;\n        rgba[i] = pixels[i] + em * em * 99 + upper * 150;\n        rgba[i + 1] = pixels[i + 1] + em * 241 + upper * 7;\n        rgba[i + 2] = pixels[i + 2] + em * 120 + upper * 154;\n      }\n    }\n  };\n}\n\n// Coefficients of short and long crossing swells in perspective. Store two\n// quadratures per band so advancing time needs no per-pixel trigonometry.\nfunction __ae_landWater(w, h, line, field) {\n  const { noise, random } = field;\n  const slopes = new Float32Array(w * (h - line) * 6);\n  const fog = new Float32Array(h - line);\n  for (let y = line; y < h; y++) {\n    const v = (y - line) / (h - line),\n      zoom = 1 / (0.11 + 0.89 * v);\n    fog[y - line] = Math.exp(-v * 12);\n    for (let x = 0; x < w; x++) {\n      const u = (x - w * 0.5) / w;\n      const p = u * zoom,\n        d = zoom * 10;\n      const i = ((y - line) * w + x) * 6;\n      const drift = noise(p * 6, d) * 0.55;\n      for (let k = 0; k < 3; k++) {\n        const size = k === 0 ? 1.1 : k === 1 ? 3.25 : 8.5;\n        const X = p * size * 7.5,\n          Z = d * size * 3.5 + drift * size + p * (k === 1 ? 1 : -1) * size * 4;\n        const phase = Z * 1.7 + 2.9 * noise(X * 0.52, Z * 0.16);\n        const amplitude = 0.43 + 0.42 * noise(X * 0.72, Z * 0.31);\n        slopes[i + k * 2] = Math.sin(phase) * amplitude + 0.45 * noise(X, Z);\n        slopes[i + k * 2 + 1] = Math.cos(phase) * amplitude + 0.45 * noise(X + 90, Z - 18);\n      }\n      slopes[i + 5] += (random() - 0.5) * 0.26;\n    }\n  }\n  return (rgba, phase, wind) => {\n    const a = Math.cos(phase * 3),\n      b = Math.sin(phase * 3);\n    const c = Math.cos(phase * 7),\n      d = Math.sin(phase * 7);\n    const e = Math.cos(phase * 13),\n      f = Math.sin(phase * 13);\n    const strength = wind * 0.01;\n    for (let y = line; y < h; y++) {\n      const v = (y - line) / (h - line);\n      const height = Math.min(line - 1, y - line);\n      const amp = (0.002 + v * 0.14 + Math.sqrt(v) * 0.078) * strength * h;\n      const water = 0.81 - 0.24 * v;\n      const mist = fog[y - line];\n      const dark = 1 - 0.35 * v;\n      let i = y * w * 4;\n      for (let x = 0; x < w; x++, i += 4) {\n        const j = ((y - line) * w + x) * 6;\n        const swell = slopes[j] * a + slopes[j + 1] * b;\n        const chop = slopes[j + 2] * c + slopes[j + 3] * d;\n        const ripple = slopes[j + 4] * e + slopes[j + 5] * f;\n        const slope = swell + chop * 0.73 + ripple * 0.36;\n        const x1 = Math.min(w - 1, Math.max(0, x + amp * 0.18 * (chop - swell * 0.56 + ripple * 0.4))) | 0;\n        const y1 = Math.min(line - 1, Math.abs(height + amp * slope)) | 0;\n        const sample = ((line - 1 - y1) * w + x1) * 4;\n        const ratio = water * (1 + 0.48 * strength * slope);\n        const light = (1.7 + 4 * mist + strength * (chop * 3 + ripple * 6)) * dark;\n        rgba[i] = rgba[sample] * ratio * 0.9 + light;\n        rgba[i + 1] = rgba[sample + 1] * ratio + light * 1.3 + 3;\n        rgba[i + 2] = rgba[sample + 2] * ratio + light * 1.55 + 6;\n        rgba[i + 3] = 255;\n      }\n    }\n  };\n}\n\nfunction __ae_landRenderer(ctx, w, h, input) {\n  const settings = __ae_landOptions(input);\n  const line = Math.round(h * 0.602);\n  const field = __ae_landNoise(settings.seed);\n  const backdrop = __ae_landBackdrop(ctx, w, h, line, settings, field);\n  const image = ctx.createImageData(w, h),\n    rgba = image.data;\n  rgba.set(backdrop.pixels);\n  const sky = settings.sky === \"aurora\" ? __ae_landAurora(w, h, line, field) : null;\n  const ocean = __ae_landWater(w, h, line, field);\n  return (seconds, wind = settings.wind, intensity = settings.intensity) => {\n    const phase = ((seconds % 20) * Math.PI) / 10;\n    if (sky) sky(rgba, backdrop, phase, intensity * 6.3);\n    ocean(rgba, phase, wind);\n    ctx.putImageData(image, 0, 0);\n  };\n}\n// The browser and the Expo WebView share one clock, render loop and lifecycle.\nfunction __ae_landPlayer(canvas, initial) {\n  const context = canvas.getContext(\"2d\", { alpha: false });\n  const reduce = matchMedia(\"(prefers-reduced-motion: reduce)\");\n  let settings = __ae_landOptions(initial);\n  let render,\n    identity,\n    frame = 0,\n    last,\n    due,\n    fade,\n    outgoing;\n  let visible = true,\n    disposed = false,\n    limit = 1280,\n    slow = 0,\n    seconds = 0;\n  const stopped = () => settings.paused || !settings.speed || reduce.matches || settings.time != null;\n  function update(input) {\n    settings = __ae_landOptions(input);\n    refresh();\n  }\n  function refresh() {\n    cancelAnimationFrame(frame);\n    last = due = undefined;\n    if (!disposed && visible && !document.hidden) frame = requestAnimationFrame(tick);\n  }\n  function tick(now) {\n    if (disposed || !visible || document.hidden) return;\n    if (now + 1 < due) {\n      frame = requestAnimationFrame(tick);\n      return;\n    }\n    // CSS may crop the 16:9 canvas to a portrait viewport.\n    const width = Math.max(canvas.clientWidth, (canvas.clientHeight * 16) / 9);\n    const w = Math.min(\n      limit,\n      Math.max(320, Math.round((width * Math.min(devicePixelRatio || 1, 2)) / 32) * 32),\n    );\n    const h = (w * 9) / 16;\n    const key = [w, settings.seed, settings.sky, settings.terrain, settings.village].join(\"/\");\n    if (key !== identity) {\n      if (render && canvas.width === w && !stopped()) {\n        outgoing = document.createElement(\"canvas\");\n        outgoing.width = w;\n        outgoing.height = h;\n        outgoing.getContext(\"2d\").drawImage(canvas, 0, 0);\n        fade = now;\n      } else outgoing = null;\n      canvas.width = w;\n      canvas.height = h;\n      render = __ae_landRenderer(context, w, h, settings);\n      identity = key;\n      slow = 0;\n    }\n    if (settings.time != null) seconds = settings.time / 1000;\n    else if (last !== undefined && !stopped()) {\n      seconds = (seconds + (Math.min(100, now - last) * settings.speed) / 100000) % 20;\n    }\n    last = now;\n    const start = performance.now();\n    render(seconds, settings.wind, settings.intensity);\n    if (outgoing && !stopped() && now - fade < 850) {\n      const t = (now - fade) / 850;\n      context.globalAlpha = 1 - t * t * (3 - 2 * t);\n      context.drawImage(outgoing, 0, 0);\n      context.globalAlpha = 1;\n    } else outgoing = null;\n    // Only step down after sustained overload. Reuse all large buffers between frames.\n    slow = performance.now() - start > 32 ? slow + 1 : Math.max(0, slow - 1);\n    if (slow >= 8 && w > 512) limit = Math.max(512, Math.floor((w * 0.75) / 32) * 32);\n    if (!stopped() && (settings.wind || (settings.sky === \"aurora\" && settings.intensity) || outgoing)) {\n      due = (due !== undefined && now - due < 32 ? due : now) + 1000 / 30;\n      frame = requestAnimationFrame(tick);\n    }\n  }\n  const viewport =\n    typeof IntersectionObserver !== \"undefined\" &&\n    new IntersectionObserver((entries) => {\n      visible = entries[entries.length - 1].isIntersecting;\n      refresh();\n    });\n  const resize = typeof ResizeObserver !== \"undefined\" && new ResizeObserver(refresh);\n  if (viewport) viewport.observe(canvas);\n  if (resize) resize.observe(canvas);\n  document.addEventListener(\"visibilitychange\", refresh);\n  reduce.addEventListener(\"change\", refresh);\n  refresh();\n  return {\n    update,\n    dispose() {\n      disposed = true;\n      cancelAnimationFrame(frame);\n      document.removeEventListener(\"visibilitychange\", refresh);\n      reduce.removeEventListener(\"change\", refresh);\n      if (viewport) viewport.disconnect();\n      if (resize) resize.disconnect();\n      render = outgoing = null;\n    },\n  };\n}\n\nlet player;\nfunction receive(event) {\n  const options=JSON.parse(event.data);\n  if(player)player.update(options);\n  else player=__ae_landPlayer(document.querySelector(\"canvas\"),options);\n}\nwindow.addEventListener(\"message\", receive);\ndocument.addEventListener(\"message\", receive);\n</script></body></html>\n" };
function __ae_Landscape({ alt, ...props }: __ae_LandscapeProps) {
const panel = React.useRef<__ae_LandWindow>(null);
const reduced = React.useSyncExternalStore(__ae_watchMotion, () => __ae_reduced);
const [active, setActive] = React.useState(__ae_LandAppState.currentState === "active");
React.useEffect(() => {
const subscription = __ae_LandAppState.addEventListener("change", (state) =>
setActive(state === "active"),
);
return () => subscription.remove();
}, []);
const message = JSON.stringify({ ...props, paused: !!props.paused || reduced !== false || !active });
const send = React.useCallback(() => panel.current?.postMessage(message), [message]);
React.useEffect(send, [send]);
return (
<View
accessible
accessibilityRole="image"
accessibilityLabel={alt || "Landscape"}
pointerEvents="none"
style={{ width: "100%", aspectRatio: 16 / 9, backgroundColor: "#081731", overflow: "hidden" }}
>
<__ae_LandWindow
ref={panel}
source={__ae_landSource}
originWhitelist={["*"]}
onShouldStartLoadWithRequest={(req) =>
req.url === "about:blank" || req.url.startsWith("data:text/html")
}
onLoadEnd={send}
scrollEnabled={false}
allowFileAccess={false}
domStorageEnabled={false}
setSupportMultipleWindows={false}
style={{ backgroundColor: "transparent" }}
/>
</View>
);
}
const __aeMemStorage = new Map<string, string>();
function __ae_buttonPress(action: React.ComponentProps<typeof Pressable>["onPress"]): React.ComponentProps<typeof Pressable>["onPress"] {
return event => {
Keyboard.dismiss();
action?.(event);
};
}
function __ae_tabItems(value: unknown): any[] {
return Array.isArray(value) ? value : [];
}
function __ae_mediaUri(value: unknown): string {
const src = String(value ?? "").trim();
return src.startsWith("/_aether/files/") ? AETHER_API_URL + src : src;
}
function __ae_avatarText(value: unknown): string {
return String(value ?? "").trim();
}
function __ae_optMod(name: string): any {
try {
const reg = (globalThis as any).__aetherNative;
if (reg && reg[name]) return reg[name];
let m;
switch (name) {
case "@react-native-async-storage/async-storage": m = require("@react-native-async-storage/async-storage"); break;
case "expo-clipboard": m = require("expo-clipboard"); break;
default: return null;
}
return m && m.default ? m.default : m;
} catch (_) {}
return null;
}
async function __ae_copy(text: string, notify: (message: string) => void): Promise<void> {
try {
const clipboard = __ae_optMod("expo-clipboard");
if (await clipboard?.setStringAsync(String(text ?? ""))) {
notify("Copiado");
return;
}
} catch (_) {}
notify("No se pudo copiar.");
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
const styles = theme.sheet ?? __ae_baseStyles;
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
function DocSection(input: Record<string, any> = {}) {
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
const input: Record<string, any> = {};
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
function BenchmarkItem(input: Record<string, any> = {}) {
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
const input: Record<string, any> = {};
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
function CliCommand(input: Record<string, any> = {}) {
const id = input.id;
const cmd = input.cmd;
const example = input.example;
const summary = input.summary;
return { id, cmd, example, summary };
}
function __ae_decode_CliCommand(v, p = "CliCommand") {
const o = __ae_dec_object(v, p, "CliCommand");
const input: Record<string, any> = {};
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
function ErrorCodeEntry(input: Record<string, any> = {}) {
const id = input.id;
const range = input.range;
const category = input.category;
const details = input.details;
return { id, range, category, details };
}
function __ae_decode_ErrorCodeEntry(v, p = "ErrorCodeEntry") {
const o = __ae_dec_object(v, p, "ErrorCodeEntry");
const input: Record<string, any> = {};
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
function McpToolEntry(input: Record<string, any> = {}) {
const id = input.id;
const name = input.name;
const summary = input.summary;
return { id, name, summary };
}
function __ae_decode_McpToolEntry(v, p = "McpToolEntry") {
const o = __ae_dec_object(v, p, "McpToolEntry");
const input: Record<string, any> = {};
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
function ReleaseEntry(input: Record<string, any> = {}) {
const id = input.id;
const version = input.version;
const title = input.title;
const tone = input.tone;
const summary = input.summary;
return { id, version, title, tone, summary };
}
function __ae_decode_ReleaseEntry(v, p = "ReleaseEntry") {
const o = __ae_dec_object(v, p, "ReleaseEntry");
const input: Record<string, any> = {};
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
function first_app_es() {
return DocSection({ id: "sec-overview", slug: "overview", num: "01", title: "Tu primera app", eyebrow: "PRIMEROS PASOS", lead: "Crea una app de notas con API, web y móvil. Su código vive en archivos .oki y se comparte entre las tres plataformas.", snippet_title: "1. Ejecuta en tu terminal", snippet_lang: "sh", snippet_code: "orkalio new notas --es\ncd notas\norkalio dev", callout: "Necesitas Orkalio y Bun o Node.js con SQLite. Comprueba tu instalación con orkalio doctor.", highlights: ["Abre http://localhost:3000 y crea una nota.", "En src/views.oki, cambia el texto del primer Heading a Mis notas y guarda."] });
}
function all_sections() {
return [DocSection({ id: "sec-overview", slug: "overview", num: "01", title: "Your first app", eyebrow: "GET STARTED", lead: "Build a notes app with a working API. Save a note, then change the screen and watch it update.", snippet_title: "1. Run in your terminal", snippet_lang: "sh", snippet_code: "orkalio new notes\ncd notes\norkalio dev", callout: "You need Orkalio and either Bun or Node.js. Check your setup with orkalio doctor.", highlights: ["Open http://localhost:3000 and create a note.", "In src/views.oki, change the heading to My notes and save."] }), DocSection({ id: "sec-store", slug: "store", num: "02", title: "Build an API", eyebrow: "WALKTHROUGH", lead: "Create a SQLite store, generate a product resource and request the list of products from a second terminal.", snippet_title: "1. Run in a fresh workspace", snippet_lang: "sh", snippet_code: "orkalio new api shop\ncd shop\norkalio generate crud Product --dry-run\norkalio generate crud Product\norkalio verify --minify\norkalio dev", callout: "Review the proposed source and import in the dry run. The next command writes the changes. Choose a new project folder.", highlights: ["2. Expect four passing tests. Inspect src/product.oki and its import in app.oki.", "3. Visit http://localhost:3000/_orkalio/docs. The sample routes are public. Add access control before sharing the API."] }), DocSection({ id: "sec-syntax", slug: "syntax", num: "03", title: "Language basics", eyebrow: "03 · CORE LANGUAGE", lead: "One canonical syntax built for local reasoning: immutable by default, zero function coloring (no async/await), no null/undefined, exhaustive match, raw strings, map literals, inclusive ranges, and a unified snake_case standard library.", snippet_title: "syntax.oki · Enums, pattern matching, ranges and maps", snippet_lang: "oki", snippet_code: "enum OrderStatus { Pending, Paid, Cancelled(String) }\n\nfn describe(s: OrderStatus) -> String {\n  match s {\n    OrderStatus.Pending => \"Waiting for payment\"\n    OrderStatus.Paid => \"Confirmed\"\n    OrderStatus.Cancelled(reason) => \"Cancelled: {reason}\"\n  }\n}\n\nfn summarize(nums: List<Int>) -> Map<String, Int> {\n  let raw_json = r#\"{\"ok\": true, \"mode\": \"raw\"}\"#\n  let mut acc = 0\n  for n in 1..=5 { acc += n }\n  let unique_sum = nums.unique().sum()\n  { \"range_sum\": acc, \"unique_sum\": unique_sum, \"len\": raw_json.len() }\n}\n\ntest \"describe an order\" {\n  assert describe(OrderStatus.Paid) == \"Confirmed\"\n}", callout: "Zero function coloring: never write `async` or `await`. The compiler computes transitive async graphs automatically and rejects async calls inside `derived`, `render`, and `db.transaction` (E0304-E0306).", highlights: ["let (immutable, E0115 on mutation) vs let mut — const/var/===/::/null auto-healed by orkalio fix", "Option<T> (some(x)/None) & Result<T, E> (ok(x)/err(e)) with exhaustive match (E0120), if let, ? and .ok_or()", "Raw strings r\"...\" / r#\"...\"#, map literals { \"k\": v } / {:}, ranges 0..n & 0..=n, while/break/continue", "Unified snake_case stdlib: .is_empty, .first, .last, .find (Option), .reduce, .flat_map, .sum, .unique, .parse_int, .unwrap_or"] }), DocSection({ id: "sec-models", slug: "models", num: "04", title: "Models & SQLite", eyebrow: "04 · RELATIONAL DATA LAYER", lead: "Every model compiles into its own typed SQLite WAL table with automatic schema evolution, declarative @index / @unique constraints, @ref Foreign Keys enforced on both SQLite and JSON fallback, rich parameterized queries, and ACID transactions.", snippet_title: "models.oki · @ref(Model, cascade|restrict|set_null), @unique, @index, db.patch & ACID tx", snippet_lang: "oki", snippet_code: "model Product {\n  id: String\n  @unique slug: String\n  @index category: String = \"General\"\n  price_cents: Int where price_cents > 0\n  stock: Int = 0\n}\n\nmodel Review {\n  id: String\n  @ref(Product, cascade) @index product_id: String\n  rating: Int where rating >= 1 && rating <= 5\n  comment: String = \"\"\n}\n\nservice Inventory {\n  fn buy(product_id: String, qty: Int) -> Result<Product, String> uses [db.read, db.write] {\n    db.transaction(() => {\n      let p = db.find(\"Product\", product_id).ok_or(\"Product not found\")?\n      if qty < 1 { return err(\"Quantity must be positive\") }\n      if p.stock < qty { return err(\"Out of stock\") }\n      let next = db.patch(\"Product\", product_id, stock: p.stock - qty).ok_or(\"Update failed\")?\n      ok(next)\n    })\n  }\n}", callout: "Relational integrity everywhere: `@ref(Target[, restrict|cascade|set_null])` emits `REFERENCES` with `PRAGMA foreign_keys = ON` in SQLite AND mirrors identical cascade/restrict/set_null rules in the JSON fallback store.", highlights: ["Queries: db.all, db.find (Option), db.exists (Bool), db.where / db.first / db.count", "Typed SQL filters: exact, _gt, _gte, _lt, _lte, _ne, _contains, _in + order_by, limit, offset", "Mutations: db.insert (strict), db.upsert, db.update, partial db.patch, db.delete, db.delete_where", "ACID db.transaction(() => { ... }): BEGIN IMMEDIATE + nested SAVEPOINTs, rolls back on Err or ?"] }), DocSection({ id: "sec-api", slug: "api", num: "05", title: "APIs & scheduled jobs", eyebrow: "05 · PRODUCTION API ENGINE", lead: "Use annotations to expose an HTTP endpoint, handle a webhook or schedule a task — with automatic OpenAPI 3.1.0, interactive /_aether/docs, @cache, @rate_limit, Gzip, and ETag 304.", snippet_title: "api.oki · GET /hello, a catalog and scheduled jobs", snippet_lang: "oki", snippet_code: "service Saludos {\n  @get \"/hello\"\n  fn saludar() -> String {\n    \"Hello, world!\"\n  }\n}\n\ntest \"devuelve el saludo\" {\n  assert Saludos.saludar() == \"Hello, world!\"\n}\n\nmodel Product {\n  id: String\n  @index category: String\n  price_cents: Int\n}\n\nservice Catalog {\n  @get \"/api/products\"\n  @cache 30\n  @rate_limit 120\n  fn list(category: String) -> Result<List<Product>, String> uses [db.read] {\n    ok(db.where(\"Product\", category: category, order_by: \"-price_cents\", limit: 50))\n  }\n\n  @every 60\n  fn heartbeat() uses [db.read, log] { log.info(\"Alive\") }\n\n  @cron \"0 9 * * *\"\n  fn daily_summary() uses [db.read, log] { log.info(\"Daily report sent\") }\n}", callout: "Every Orkalio server automatically serves pre-gzipped `GET /_aether/openapi.json` (ETag 304), zero-dep interactive `GET /_aether/docs`, `GET /_aether/health`, security headers (`nosniff`, `DENY`), and optional `AETHER_LOG=json`.", highlights: ["Save the sample as api.oki, run orkalio dev api.oki and open http://localhost:3000/hello. GET returns the greeting as a JSON string.", "@get, @post, @put, @patch, @delete with :params, query strings, raw body: String & decoded JSON models", "@cache N caches GET responses (X-Aether-Cache: HIT|MISS) and auto-invalidates on any DB write", "@rate_limit N enforces per-IP 60s sliding windows (429 + Retry-After + X-RateLimit-* headers)", "@every N and 5-field @cron \"m h dom mon dow\" validated at compile time (E0102, E0139, E0301)"] }), DocSection({ id: "sec-effects", slug: "effects", num: "06", title: "Effects & permissions", eyebrow: "06 · CAPABILITY SECURITY & INTEROP", lead: "Every side effect is explicit in `uses [...]`. The compiler enforces strict Server/Web/Mobile security boundaries at compile time and strips server-only code from client bundles automatically.", snippet_title: "interop.oki · Service permissions, accounts and external data", snippet_lang: "oki", snippet_code: "model User {\n  id: String\n  @unique email: String\n  pass_hash: String\n  role: String\n}\n\nmodel Rate {\n  id: String\n  amount: Float\n}\n\nservice Accounts {\n  fn register(email: String, pass: String) -> Result<String, String> uses [db.write, secrets] {\n    let hash = auth.hash_password(pass) // scryptSync + random salt\n    db.insert(\"User\", User(id: uid(), email: email, pass_hash: hash, role: \"user\"))\n    ok(auth.issue_token(email, \"user\"))\n  }\n\n  fn sync_rates() -> Result<Rate, String> uses [env, net, fs.write] {\n    let key = env.require(\"RATES_API_KEY\")?\n    let body = net.get(\"https://api.example.com/rate\", headers: { \"Authorization\": \"Bearer {key}\" })?\n    fs.write_text(\"rates.json\", body)? // strictly sandboxed in .aether-data/files/\n    json.decode(\"Rate\", body)\n  }\n}", callout: "Forgetting any capability triggers `E0201` with a deterministic autofix (`orkalio fix`). Server effects inside `view` raise `E0301`; client effects inside `service` raise `E0302`.", highlights: ["Server-only: db.read, db.write, fs.read, fs.write, env, secrets, auth.user (401), auth.admin (403)", "Client-only: ui, storage.local | Mobile-only: device.camera/gps/haptics/push/biometrics", "Universal: net (blocked & mockable via net.mock in tests), time, rand, log", "Server http.* helpers: http.header(name)->Option, http.method(), http.path(), http.ip()"] }), DocSection({ id: "sec-ui", slug: "ui", num: "07", title: "Web & mobile UI", eyebrow: "07 · REACTIVE WEB + EXPO MOBILE", lead: "Use orkalio help ui Button to check property names. Write UI once in `view` with 46 compile-time-checked primitives (including native syntax-highlighted `CodeBlock` and `ui.copy`), typed layout tokens, stateful components with `Slot()`, SPA/Mobile Router, real-time `on_live` SSE, and first-class React Native / Expo output.", snippet_title: "ui.oki · Theme docs, Slot(), on_live SSE, Tabs, Table, CodeBlock & Mobile device.*", snippet_lang: "oki", snippet_code: "model Order {\n  id: String\n}\n\nservice Orders {\n  fn list() -> Result<List<Order>, String> uses [db.read] {\n    ok(db.all(\"Order\"))\n  }\n}\n\nview DocsCard(title: String) uses [ui] {\n  render {\n    Card(padding: 18, radius: \"lg\") {\n      Column(gap: 10) {\n        Subheading(title)\n        Slot()\n      }\n    }\n  }\n}\n\nview OpsBoard() uses [ui, net, device.haptics] {\n  state tab: String = \"Overview\"\n  state orders: List<Order> = []\n  on_mount { reload() }\n  on_live [Order] { reload() } // Transaction-safe GET /_aether/events SSE\n\n  fn reload() uses [net] {\n    match Orders.list() { Ok(xs) => { orders = xs } Err(_) => {} }\n  }\n  fn copy_cmd() uses [ui, device.haptics] {\n    device.haptics.impact(\"medium\")\n    ui.copy(\"orkalio dev\")\n    ui.toast(\"Copied CLI command!\")\n  }\n\n  render {\n    Page(title: \"Operations\", theme: \"docs\") {\n      Column(gap: 16, width: \"lg\") {\n        Tabs(items: [\"Overview\", \"Orders\"], active: tab, on_change: (t) => { tab = t })\n        CodeBlock(title: \"terminal\", lang: \"sh\", code: \"orkalio dev\")\n        DocsCard(title: tab) {\n          Text(\"Orders: {orders.len()}\")\n        }\n        Button(label: \"Copy & Haptic Ping\", on_click: copy_cmd)\n      }\n    }\n  }\n}\nroute \"/\" -> OpsBoard", callout: "Every UI tag, prop, route param (`E0132`), and layout token (`width`, `grow`, `radius`, `tone`, `hide_on` -> `E0137`) is statically verified with did-you-mean autofixes. Mobile builds auto-generate `App.tsx`, `package.json`, and `app.json`.", highlights: ["Layout (8): Page (focus|store|dark|docs), Column, Row, Grid, Split, Card, Divider, Slot", "Display (20): Chart, Accordion, CodeBlock, Heading, Subheading, Text, Badge, Stat, ProgressBar, Banner, EmptyState, Image, Price, SpecRow, Link, Spinner, Avatar, Table, Splash, Modal", "Canvas (6) computes drawing layers per frame. Start with orkalio new animation moon and export a local page with orkalio verify.", "Motion (5) includes Motion, Scene, Shape, Solid and Landscape. Try examples/norte/app.oki.", "Controls (7): FileUpload, Input(kind:), Textarea, Select, Button, Checkbox, Tabs", "Client/Mobile runtime: ui.copy/toast/navigate/back/celebrate/pulse/burst, storage.*, device.*"] }), DocSection({ id: "sec-agents", slug: "agents", num: "08", title: "AI agents & MCP", eyebrow: "08 · AUTOMATION", lead: "Give an agent the language rules, a project summary and machine-readable feedback for each edit.", snippet_title: "From the project folder", snippet_lang: "sh", snippet_code: "orkalio help --json\norkalio spec\norkalio context --json\norkalio check --json\norkalio test --json", callout: "Use orkalio mcp for tools over stdio. The table below comes from the server’s tools/list response.", highlights: ["orkalio_context reports files, routes, services, views and diagnostics.", "Review the proposed changes before running orkalio fix. It edits source files.", "Use orkalio_schema to export a model and the types it references.", "Use orkalio_migrate with a previous entry to check an incremental migration."] }), DocSection({ id: "sec-cli", slug: "cli", num: "09", title: "Commands & errors", eyebrow: "09 · COMMAND LINE", lead: "Start in the folder with orkalio.json. Orkalio reads its entry file. Without a manifest it looks for app.oki. Pass a file explicitly to use a different one.", snippet_title: "Check, test and build your app", snippet_lang: "sh", snippet_code: "orkalio verify --minify\norkalio help generate", callout: "Try orkalio help --es for Spanish help, or add --help to any command for an example.", highlights: ["orkalio dev starts the app. Use orkalio dev --port 4000 if port 3000 is busy.", "orkalio build uses the project target. Without one it builds web, server and mobile. Use --target to override it.", "orkalio test prints each test by name. Add --json for automation.", "orkalio help ui Button lists the property names you can use on a button."] }), DocSection({ id: "sec-releases", slug: "releases", num: "10", title: "Release history", eyebrow: "10 · CHANGELOG", lead: "Review changes to the language, compiler and runtimes by release.", snippet_title: "Check your installed compiler", snippet_lang: "sh", snippet_code: "orkalio --version\norkalio doctor\norkalio help", callout: "This is the development reference. Check the help from your installed binary before using new options.", highlights: ["Use .oki for new projects. The compiler also recognizes .toco and .ae files.", "To measure your project on this machine, run orkalio bench in its folder."] }), DocSection({ id: "sec-packages", slug: "packages", num: "11", title: "Packages & migrations", eyebrow: "11 · SHARING CODE", lead: "Create a local package, add it to a notes app, then generate SQL from the app’s models.", snippet_title: "Run in an empty folder", snippet_lang: "sh", snippet_code: "orkalio new package utils\norkalio new notes\ncd notes\norkalio add utils --path ../utils\norkalio pkg audit\norkalio check\norkalio migrate --out migrations/", callout: "The package template exports slugify and clamp from src/lib.oki. Add import \"utils\" to app.oki to use both functions.", highlights: ["The default package declares no capabilities. E0309 flags a use outside its declared permissions.", "orkalio install restores dependencies from the manifest and orkalio.lock.", "orkalio pkg pack creates an archive. Run it inside the package folder.", "Use orkalio migrate --from old.oki --json for a change plan. Review any blockers before applying SQL."] }), DocSection({ id: "sec-playground", slug: "playground", num: "12", title: "Playground", eyebrow: "12 · INTERACTIVE COMPILER", lead: "Try a sample or paste your own Orkalio code. The compiler checks your source without running the app.", snippet_title: "v1_features.oki · optimistic { ... }, on_channel WebSockets, realtime.* & --target edge", snippet_lang: "oki", snippet_code: "service Chat {\n  @post \"/api/chat\"\n  fn send(room: String, text: String) -> Result<Bool, String> uses [net] {\n    ok(realtime.publish(room, text))\n  }\n}\n\nview LiveRoom() uses [ui, net] {\n  state msgs: List<String> = []\n  state draft: String = \"\"\n\n  on_channel \"lobby\" (msg: String) { msgs.push(msg) }\n\n  fn post() uses [ui, net] {\n    let text = draft\n    let res = optimistic {\n      msgs.push(text)\n      draft = \"\"\n      Chat.send(\"lobby\", text)\n    }\n    match res {\n      Ok(_) => {}\n      Err(e) => { ui.toast(e) } // Auto-rolled back `msgs` & `draft` on Err!\n    }\n  }\n\n  render {\n    Page(title: \"Live Room\", theme: \"docs\") {\n      Column(gap: 10) {\n        Input(value: bind draft, placeholder: \"Say hi...\", on_submit: post)\n        for m in msgs { Text(m) }\n      }\n    }\n  }\n}", callout: "Compile any Orkalio service to Cloudflare Workers / Deno Deploy / Vercel Edge with `orkalio build app.oki --target edge --out dist --minify` (0 `node:*` imports!), pack VS Code `.vsix` via `bash scripts/pack-vsix.sh`, or install globally via `bash install.sh`.", highlights: ["optimistic { ... } updates local state while waiting for a result and rolls back changes on Err.", "Bidirectional RFC 6455 WebSockets on Node 24 & native Bun.serve on Bun (/_aether/ws + realtime.* + on_channel)", "Web-Standard Edge Worker target (--target edge -> worker.mjs + wrangler.toml, 0 node:* imports)", "The playground invokes the compiler through an Orkalio extern function."] })];
}
function playground_preset(name) {
{
const __m_88412 = name;
if (__m_88412 === "WebSocket Chat") {
return "service Chat {\n  @post \"/api/chat\"\n  fn send(room: String, msg: String) -> Result<Bool, String> uses [net] {\n    ok(realtime.publish(room, msg))\n  }\n}\n\nview Lobby() uses [ui, net] {\n  state feed: List<String> = []\n  on_channel \"lobby\" (msg: String) { feed.push(msg) }\n  render { Page(title: \"Chat\") { for m in feed { Text(m) } } }\n}\nroute \"/\" -> Lobby";
}
else if (__m_88412 === "AI Extract") {
return "model Ticket {\n  id: String\n  title: String\n  severity: Int where severity >= 1 && severity <= 5\n  urgent: Bool = false\n}\n\nservice TriageAI {\n  @post \"/api/triage\"\n  @rate_limit 30\n  fn triage(raw: String) -> Result<Ticket, String> uses [ai] {\n    ai.extract(\"Ticket\", raw, system: \"Classify incident severity 1-5\", model: \"gpt-4o-mini\")\n  }\n}\n\ntest \"deterministic offline AI extraction\" {\n  ai.mock(\"outage\", r#\"{\"id\":\"t1\",\"title\":\"DB Failover\",\"severity\":5}\"#)\n  let t = TriageAI.triage(\"Production DB outage!\").unwrap()\n  assert t.severity == 5\n  assert ai.cosine([1.0, 0.0], [1.0, 0.0]) == 1.0\n}";
}
else if (__m_88412 === "FK + Optimistic") {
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
return "Genera esquemas SQL/MongoDB o compara dos versiones";
} else {
return "Generate SQL/MongoDB schemas or compare two versions";
} })() }), CliCommand({ id: "sdk", cmd: "orkalio sdk", example: "orkalio sdk --lang python --out sdk", summary: (() => { if (spanish) {
return "Genera un cliente tipado";
} else {
return "Generate a typed client";
} })() }), CliCommand({ id: "deploy", cmd: "orkalio deploy", example: "orkalio deploy --native --out deploy", summary: (() => { if (spanish) {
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
return [McpToolEntry({ id: "orkalio_spec", name: "orkalio_spec", summary: "Read the Orkalio language rules and the CLI and MCP workflow for agents. Pass section ('core', 'fullstack', 'service', 'ui', or 'full') or core: true for a smaller slice." }), McpToolEntry({ id: "orkalio_check", name: "orkalio_check", summary: "Check types, effects and server/client boundaries. Return diagnostics and suggested_fixes." }), McpToolEntry({ id: "orkalio_fix", name: "orkalio_fix", summary: "Automatically apply all deterministic compiler suggested_fixes in place across the project." }), McpToolEntry({ id: "orkalio_outline", name: "orkalio_outline", summary: "Return a compact multi-file semantic outline (models, enums, services, views, routes, functions, line ranges)." }), McpToolEntry({ id: "orkalio_test", name: "orkalio_test", summary: "Run inline tests with an isolated SQLite in-memory database." }), McpToolEntry({ id: "orkalio_build", name: "orkalio_build", summary: "Compile the project using its manifest target by default. Choose either dir or file." }), McpToolEntry({ id: "orkalio_verify", name: "orkalio_verify", summary: "Check and run tests before building. Libraries skip build unless target is explicit." }), McpToolEntry({ id: "orkalio_examples", name: "orkalio_examples", summary: "List the starter catalog or read a complete example with template. Does not create files." }), McpToolEntry({ id: "orkalio_ui", name: "orkalio_ui", summary: "List built-in UI components or inspect the accepted properties of a component." }), McpToolEntry({ id: "orkalio_new", name: "orkalio_new", summary: "Create a starter in an empty project folder. Set dry_run=true to preview." }), McpToolEntry({ id: "orkalio_generate", name: "orkalio_generate", summary: "Add one checked module and its import. CRUD creates public REST example routes. Set dry_run=true to preview." }), McpToolEntry({ id: "orkalio_plan", name: "orkalio_plan", summary: "Preview without writing. Provide a project name and optional template, or kind and a module name for an existing project." }), McpToolEntry({ id: "orkalio_symbol", name: "orkalio_symbol", summary: "Inspect a single symbol (Model, Enum, Service, Service.method, View, or fn) and return its exact file, line range, signature, and source snippet." }), McpToolEntry({ id: "orkalio_fmt", name: "orkalio_fmt", summary: "Format the source file (2-space indentation, comment-preserving, idempotent)." }), McpToolEntry({ id: "orkalio_schema", name: "orkalio_schema", summary: "Export JSON Schema for one Orkalio model or enum, including reachable types and supported where constraints." }), McpToolEntry({ id: "orkalio_openapi", name: "orkalio_openapi", summary: "Generate an OpenAPI 3.1.0 JSON specification from the project's models, enums, HTTP routes, and RPC endpoints." }), McpToolEntry({ id: "orkalio_context", name: "orkalio_context", summary: "Single-call ultra-compact project snapshot (files, packages, health/errors, models + FKs, services + REST/cache/rate_limit/cron, views + routes, tests) designed for instant AI-agent onboarding." }), McpToolEntry({ id: "orkalio_pkg_preview", name: "orkalio_pkg_preview", summary: "Preview the files, declared permissions and SHA-256 content digest of a package. Does not create an archive or publish anything." }), McpToolEntry({ id: "orkalio_pkg_audit", name: "orkalio_pkg_audit", summary: "Check dependency permissions, compilation, extern bindings and SHA-256 integrity. Set locked=true to compare installed direct dependencies with orkalio.lock." }), McpToolEntry({ id: "orkalio_migrate", name: "orkalio_migrate", summary: "Generate full SQLite or PostgreSQL DDL, or pass from to plan an additive migration. A blocked plan reports blockers and returns no SQL. Never executes SQL." }), McpToolEntry({ id: "orkalio_bench", name: "orkalio_bench", summary: "Benchmark Orkalio compiler pipeline latency (analyze + Server/Web/Mobile/Edge emit in microseconds, KLOC/s) and output bundle/AI-context sizes." }), McpToolEntry({ id: "orkalio_deploy", name: "orkalio_deploy", summary: "Generate a complete zero-dependency production deployment bundle (Dockerfile, docker-compose.yml, fly.toml, render.yaml, wrangler.toml, SQLite+PostgreSQL migrations, and minified builds). Set native=true for a ~10 MB single-binary Alpine C11 container." }), McpToolEntry({ id: "orkalio_sdk", name: "orkalio_sdk", summary: "Generate a zero-dependency typed TypeScript or Python client SDK directly from the project's models, enums, and services." })];
}
function all_error_codes() {
return [ErrorCodeEntry({ id: "e1", range: "E0001-E0039", category: "Syntax & Anti-Habits", details: "Auto-fixable const/var/===/function/def/async/await/::/null, string interpolation (E0020), extern syntax (E0021), reserved numeric namespace (E0036)" }), ErrorCodeEntry({ id: "e2", range: "E0040-E0046", category: "Modules, Packages & FFI", details: "Import cycle (E0040), missing file (E0041), unknown export (E0042), missing .mjs FFI (E0043), alias shadow (E0045), undeclared package (E0046)" }), ErrorCodeEntry({ id: "e3", range: "E0100-E0119", category: "Types & Schema", details: "Duplicate decl/route (E0100), arity/job params (E0102), gradual type/field/immutability (E0110-E0115), missing id: String (E0116)" }), ErrorCodeEntry({ id: "e4", range: "E0120", category: "Exhaustiveness", details: "Non-exhaustive match on enum, Option, Result, Bool or literals (functions & render)" }), ErrorCodeEntry({ id: "e5", range: "E0130-E0137", category: "UI & Layout Tokens", details: "Unknown UI tag/prop with did-you-mean autofix, route param mismatch (E0132), invalid layout token, SVG path or shader expression (E0137)" }), ErrorCodeEntry({ id: "e6", range: "E0138-E0142", category: "REST, Cron, FKs & Policies", details: "Reserved /_aether/ route (E0138), invalid @cron/@every/@retries (E0139), @ref FK checks (E0140-E0141), @cache/@rate_limit (E0142)" }), ErrorCodeEntry({ id: "workers", range: "E0143-E0144", category: "Workers", details: "Use a non-empty topic with zero arguments or one String (E0143). Keep one worker per topic (E0144)." }), ErrorCodeEntry({ id: "format-range", range: "E0145", category: "Number formatting", details: "Use 0 through 100 decimal places for toFixed or a base from 2 through 36 for toString. Check computed arguments before the call." }), ErrorCodeEntry({ id: "e7", range: "E0201", category: "Effects", details: "Undeclared capability in uses [...] — always provides a deterministic autofix" }), ErrorCodeEntry({ id: "e8", range: "E0301-E0310", category: "Realm, Async & Sandbox", details: "Server in view (E0301), client in service (E0302), async in pure/render/tx (E0304-E0306), extern realm (E0308), package capability violation (E0309), optimistic outside view (E0310)" }), ErrorCodeEntry({ id: "e9", range: "E0401-E0406", category: "Control Flow", details: "? / .ok_or() propagation rules (E0401-E0404), break/continue outside loop (E0406)" })];
}
function all_releases() {
return [ReleaseEntry({ id: "r1500", version: "v1.5.0", title: "Zero-Toolchain Direct Native, Multi-Core Reactor, Lock-Free SQLite & Auto-Native", tone: "success", summary: "Direct zero-toolchain ARM64 Mach-O & x86_64/ARM64 ELF64 machine-code emitter (--target bin, ~2.3ms compile, 16KB binary), smart --target auto, multi-core kqueue/epoll --target c reactor with lock-free mmap SQLite WAL + HMAC-SHA256 @auth/@rate_limit/@cache/metrics, Rust native HTTP, zero-dep WASM, Zig SIMD, and Segment Trie server routing." }), ReleaseEntry({ id: "r1300", version: "v1.3.0", title: "Queues/@worker, Email, AES-256-GCM Crypto, SVG Charts & TS/Python SDKs", tone: "success", summary: "queue.enqueue/drain + @worker/@retries (/_aether/queues), email.send + /_aether/mailbox, universal crypto.* + AES-256-GCM encrypt/decrypt, http.cookie, SVG Chart (#34), Accordion (#35), orkalio sdk --lang ts|python & 15 MCP tools." }), ReleaseEntry({ id: "r1200", version: "v1.2.0", title: "Streaming AI, Cloud DB Sync, Uploads & One-Command Deploy", tone: "success", summary: "Live ai.stream over WebSockets, db.search, PostgreSQL migrations (--dialect postgres), zero-dep Turso/LibSQL HTTP cloud sync, /_aether/upload + FileUpload (#33), orkalio deploy, 14 MCP tools & apps/ai-studio.ae." }), ReleaseEntry({ id: "r1100", version: "v1.1.0", title: "Native AI Stdlib, Prometheus Metrics, SSR/SEO & Bench", tone: "success", summary: "Server-only uses [ai] (ai.complete, typed ai.extract with where validation, ai.embed, pure ai.cosine, test ai.mock), /_aether/metrics + Server-Timing + X-Request-Id, SEO/SSR Web HTML shell, orkalio bench & 13th MCP tool." }), ReleaseEntry({ id: "r1000", version: "v1.0.0", title: "Full-Stack GA: Optimistic UI, WebSockets, Edge & Playground", tone: "success", summary: "Declarative optimistic { ... } rollback (E0310), zero-dep RFC 6455 WebSockets & presence (on_channel + realtime.*), Web-Standard --target edge, Live Playground in docs.ae, .vsix & install.sh." }), ReleaseEntry({ id: "r100", version: "v0.10.0", title: "Capability-Sandboxed Packages & SQL Migrations", tone: "success", summary: "orkalio new --template package, orkalio add/install/pkg audit|pack, SHA-256 orkalio.lock, compile-time E0309 sandboxing, db.children/db.parent, orkalio migrate & 12 MCP tools." }), ReleaseEntry({ id: "r91", version: "v0.9.1", title: "Dogfooded Docs, CodeBlock & ui.copy", tone: "success", summary: "Added native syntax-highlighted CodeBlock primitive (#32), ui.copy(), docs theme, subpath-safe assets, and rebuilt orkalio-docs in pure Orkalio (.oki)." }), ReleaseEntry({ id: "r90", version: "v0.9.0", title: "AI-Agent Context Engine", tone: "success", summary: "Single-call ~400-token orkalio context [--json], 10th native MCP tool orkalio_context, and llms.txt." }), ReleaseEntry({ id: "r81", version: "v0.8.1", title: "Ultra-Optimization Engine", tone: "accent", summary: "Routed-view dedup, cross-target reachability tree-shaking, zero-dep --minify (JS/CSS), automatic Gzip + ETag 304 (-88.3% wire Web JS)." }), ReleaseEntry({ id: "r80", version: "v0.8.0", title: "Production API Engine", tone: "accent", summary: "Auto OpenAPI 3.1.0 (/_aether/openapi.json & /_aether/docs), @rate_limit, DB-invalidated @cache, security headers, AETHER_LOG=json & orkalio doctor." }), ReleaseEntry({ id: "r70", version: "v0.7.x", title: "REST, Cron, FKs & Stdlib", tone: "neutral", summary: "@get-@delete REST/Webhooks, @every/@cron jobs, @ref FKs (restrict/cascade/set_null), db.exists/patch/delete_where, universal log/rand/time, ..=, webhook HMAC & http.header." }), ReleaseEntry({ id: "r60", version: "v0.6.x", title: "Live SSE, MCP & Mobile Parity", tone: "neutral", summary: "Transaction-safe on_live SSE, @index/@unique rich SQL queries, orkalio mcp, orkalio fmt, raw strings, maps, while, scrypt, fs, Expo device.* & Tabs/Avatar/Table." }), ReleaseEntry({ id: "r50", version: "v0.5.0", title: "Relational SQLite, LSP & HMR", tone: "neutral", summary: "Per-model SQLite tables + ACID db.transaction, env/net/json/extern fn, zero-dep orkalio lsp + VS Code extension, orkalio dev HMR & orkalio new." }), ReleaseEntry({ id: "r40", version: "v0.4.0", title: "Modules, Router & Auth", tone: "neutral", summary: "Multi-file import, match/if let in render, stateful components + Slot(), SPA/Mobile Router, SQLite WAL & HMAC-SHA256 Bearer Auth." })];
}
function ui_catalog_rows(category) {
{
const __m_111986 = category;
if (__m_111986 === "Layout (8)") {
return [["Page", "title, theme (focus|store|dark|docs|ocean)", "Root container & theme switcher"], ["Column / Row", "gap, padding, align, justify, width, grow, radius, tone, hide_on", "Flex stack primitives with responsive tokens"], ["Grid / Split", "columns, gap, width, hide_on", "Responsive grid & sticky sidebar/main split"], ["Card", "padding, variant (elevated|sidebar|list|item), radius, tone", "Themed surface container"], ["Divider / Slot", "key", "Horizontal divider & component children slot"]];
}
else if (__m_111986 === "Canvas (6)") {
return [["Canvas", "width, height, duration, fps, time, paused, background, alt, key, class", "Runs a drawing function at each frame. Clock values are seconds, progress, frame_ms."], ["Circle", "x, y, radius, fill, end, stroke, weight, opacity", "Draw a disk or ring around its center."], ["Rect", "x, y, width, height, fill, end, stroke, weight, opacity", "Draw from a top-left origin."], ["Line", "x1, y1, x2, y2, stroke, weight, opacity", "Draw a line with rounded caps."], ["Shader", "kind, field, color, accent, speed, intensity", "Choose aurora, plasma or ocean, or use field to mix two colors at each pixel."], ["Particles", "kind, seed, count, size, wind, gravity, speed, color, opacity", "Choose stars, snow, rain or sparks."]];
}
else if (__m_111986 === "Motion (5)") {
return [["Motion", "effect, duration, delay, amount, paused, key", "Animate a group. Use rise for an entrance or float for a loop. Times are in milliseconds."], ["Landscape", "sky, terrain, wind, intensity, seed, village, speed, time, paused, alt, class, key", "Animate a sky over water. Set time in milliseconds to pin a frame in a 20-second loop."], ["Solid", "kind, speed, particles, paused, alt, key", "Drag a crystal, cube or diamond to rotate it. Use speed in degrees per second."], ["Scene", "width, height, alt, key", "Stack vector layers in a responsive drawing area."], ["Shape", "path, fill, end, stroke, weight, opacity, key", "Draw an SVG path. Use #RRGGBB colors. Add end for a vertical gradient."]];
}
else if (__m_111986 === "Controls (7)") {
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
const __m_123383 = s.slug;
if (__m_123383 === "overview") {
return first_app_es();
}
else if (__m_123383 === "store") {
return ({ ...(s), title: "Crea una API", eyebrow: "GUÍA PRÁCTICA", lead: "Crea una tienda con SQLite. Añade los productos, comprueba las rutas y consulta la lista desde otra terminal.", snippet_title: "1. Abre una carpeta de trabajo y ejecuta", snippet_code: "orkalio new api tienda --es\ncd tienda\norkalio generate crud Product --dry-run\norkalio generate crud Product\norkalio verify --minify\norkalio dev", callout: "La primera generación con --dry-run muestra el módulo y la importación. La segunda los escribe. Usa un nombre de carpeta nuevo.", highlights: ["2. Verás cuatro pruebas correctas. Revisa src/product.oki y la importación en app.oki.", "3. Abre http://localhost:3000/_orkalio/docs. Las rutas de ejemplo son públicas. Añade permisos antes de exponer el servicio."] });
}
else if (__m_123383 === "syntax") {
return ({ ...(s), title: "Sintaxis y funciones", eyebrow: "LENGUAJE", lead: "Define un estado con enum. Usa match para cubrir todos los casos y comprueba el resultado con una prueba.", snippet_title: "syntax.oki · Estados, funciones y pruebas", callout: "Guarda el ejemplo como syntax.oki. Ejecuta orkalio test syntax.oki en la misma carpeta.", highlights: ["Guarda print(\"Hello, world!\") en hola.oki y ejecuta orkalio run hola.oki en la terminal.", "Las sentencias sueltas de un archivo se ejecutan en orden, sin fn main. Puedes escribir let, for, while, if y match junto a tus funciones.", "Las funciones genéricas infieren el tipo de cada llamada. Por ejemplo, fn identidad<T>(x: T) -> T { x } acepta texto o números.", "Caja<T> conserva el tipo de su contenido. Usa T: Number en funciones numéricas. Ejecuta orkalio run examples/cajas.oki.", "Crea un lote con orkalio new routines demo --es. Entra en demo y ejecuta orkalio run. Verás 20.", "Con spawn puedes enviar un mensaje por un canal tipado. Prueba orkalio run examples/canales.oki. Con parallel.select recibes un solo mensaje de varias fuentes.", "parallel.map(ids, tarea) ejecuta hasta ocho tareas a la vez y da treinta segundos al lote. Con parallel.map(ids, 2, 1000, tarea) eliges dos tareas y un segundo. parallel.settle conserva los errores de cada posición.", "Guarda una función asíncrona con let buscar = consultar y usa buscar(1). Con parallel.any, un error devuelto con ? termina solo esa tarea.", "let crea un valor inmutable. Usa let mut si quieres reasignarlo.", "Option representa un valor que puede faltar. Result permite devolver un valor o un error.", "Cuando una función puede fallar, decide si vas a propagar el error con ? o a tratarlo con match.", "Importa otros archivos con una ruta relativa, por ejemplo import \"./src/models\"."] });
}
else if (__m_123383 === "models") {
return ({ ...(s), title: "Modelos y SQLite", eyebrow: "DATOS", lead: "Product define existencias y precio. Review pertenece a un producto. Inventory.buy descuenta existencias dentro de una transacción.", snippet_title: "models.oki · Inventario y reseñas", callout: "Con @ref(Product, cascade), borrar un producto elimina también sus reseñas. Elige restrict si necesitas impedir ese borrado.", highlights: ["Usa @unique para evitar valores repetidos y @index para consultas frecuentes.", "db.find devuelve Option. Convierte la ausencia en un error explícito con ok_or.", "Para usar PostgreSQL compila con orkalio build --target postgres. Revisa dist/postgres/schema.sql antes de instalarlo.", "db.patch actualiza solo los campos indicados.", "Un error devuelto por la transacción revierte sus cambios."] });
}
else if (__m_123383 === "api") {
return ({ ...(s), title: "Tu primer endpoint HTTP", eyebrow: "SERVIDOR", lead: "Ejecuta orkalio new endpoint saludo --es y entra con cd saludo. El archivo app.oki ya incluye el ejemplo. Un endpoint combina un método HTTP y una ruta.", snippet_title: "app.oki · GET /hello", snippet_code: "service Saludos {\n  @get \"/hello\"\n  fn saludar() -> String {\n    \"Hello, world!\"\n  }\n}\n\ntest \"devuelve el saludo\" {\n  assert Saludos.saludar() == \"Hello, world!\"\n}", callout: "Ejecuta orkalio test y después orkalio dev. Abre http://localhost:3000/hello o usa curl -i http://localhost:3000/hello en otra terminal.", highlights: ["service Saludos agrupa las funciones del servidor. @get conecta /hello con la función que aparece debajo.", "fn saludar() no necesita argumentos. La flecha indica que devuelve texto. La última expresión es el resultado.", "test llama a la función y assert comprueba el saludo. La petición real debe responder 200 OK con una cadena JSON entre comillas.", "Para ver el contrato visita http://localhost:3000/_orkalio/docs. Para detener el servidor pulsa Ctrl+C.", "@cache 30 reutiliza la respuesta durante 30 segundos. @rate_limit 120 limita la frecuencia de las solicitudes.", "@every programa intervalos. @cron ejecuta tareas según un horario.", "La plantilla worker guarda las tareas en SQLite. Usa queue.retry(id) para reactivar una tarea agotada.", "Declara la autorización que corresponda antes de compartir una ruta de escritura."] });
}
else if (__m_123383 === "effects") {
return ({ ...(s), title: "Permisos y efectos", eyebrow: "LÍMITES", lead: "La firma de cada función declara sus efectos en uses. Mantén los datos sensibles en el servidor y llama al servicio desde la vista.", snippet_title: "interop.oki · Permisos de un servicio", callout: "Si falta un permiso, revisa el diagnóstico E0201 antes de ejecutar orkalio fix. Este comando modifica archivos.", highlights: ["Distingue entre lectura y escritura de datos con db.read y db.write.", "Usa net cuando una vista llama a un servicio.", "Las pruebas pueden simular la red y la respuesta de un modelo de IA.", "Los permisos del compilador no reemplazan los controles de acceso de tu aplicación."] });
}
else if (__m_123383 === "ui") {
return ({ ...(s), title: "Web y móvil", eyebrow: "INTERFAZ", lead: "Combina una vista de pedidos, estado local y una tarjeta reutilizable. Comprueba qué componentes admite cada pantalla.", snippet_title: "views.oki · Vista de pedidos", callout: "Consulta orkalio help ui Button --es para ver las propiedades de un botón. El editor también ofrece sugerencias.", highlights: ["Para compartir colores y tipografía entre web y móvil, declara un theme y selecciónalo en Page. Ejecuta orkalio dev examples/aurora.oki desde el kit.", "En web puedes importar un archivo CSS local y aplicar class a tus componentes. Mira examples/luna/app.oki y examples/luna/tema.css.", "Crea una web con orkalio new web portal y compílala con orkalio verify desde portal.", "Para móvil usa orkalio new mobile pulso --es. En pulso, ejecuta orkalio verify y entra en dist/mobile.", "En dist/mobile ejecuta npm install, npm run typecheck y npm start con Expo Go para SDK 52. La vibración depende del dispositivo.", "Con orkalio new notas --es, deja orkalio dev activo. Guarda una nota en la web y búscala en el móvil. Para cambiar de servidor define EXPO_PUBLIC_ORKALIO_API_URL antes de iniciar Expo.", "Agrupa trazados Shape en un Scene y envuélvelos en Motion. Prueba el ejemplo de la orca en examples/marea.oki.", "Crea una animación con orkalio new animation luna --es. Canvas recibe el tiempo de cada fotograma. Usa orkalio video --out luna.mp4 y añade --audio pista.mp3 para incluir sonido.", "En examples/ondas.oki prueba Shader(field: u) para mezclar dos colores de izquierda a derecha. Sustituye u por v para cambiar de eje.", "Abre Norte.html para cambiar el cielo y el oleaje. Prueba Landscape en examples/norte/app.oki y exporta tu pantalla con orkalio build --target html --minify.", "Solid permite arrastrar y girar figuras en tres dimensiones. Prueba examples/orbita.oki y consulta orkalio help ui Solid --es.", "FileUpload abre el selector de documentos. Al subir, on_upload recibe la ruta del servidor. Si falla, on_error recibe el mensaje.", "Edita los archivos .oki de origen. La compilación vuelve a generar dist/."] });
}
else if (__m_123383 === "agents") {
return ({ ...(s), title: "Agentes de IA y MCP", eyebrow: "AUTOMATIZACIÓN", lead: "Da al agente las reglas del lenguaje y un resumen del proyecto antes de pedirle un cambio.", snippet_title: "Consulta el proyecto desde la terminal", callout: "Tu cliente MCP inicia orkalio mcp por stdio en una carpeta de confianza. Descubre los esquemas con tools/list. La verificación ejecuta pruebas locales.", highlights: ["orkalio_context resume rutas, vistas, archivos y diagnósticos. Indica el archivo en file.", "Usa es: true en orkalio_examples, orkalio_plan y orkalio_new para ver las plantillas de notas y móvil en español.", "orkalio_plan permite revisar el proyecto o el módulo sin escribir.", "orkalio_new y orkalio_generate escriben los cambios. Revisa antes la carpeta de destino.", "En test --json cada prueba conserva sus mensajes en logs. Con verify --json, revisa tests_passed y los destinos de artifacts.", "Usa orkalio check o envía strict como booleano en orkalio_check para comprobar conversiones numéricas, colecciones y parámetros de eventos.", "orkalio_verify analiza, prueba y compila. Si falla una etapa, se detiene."] });
}
else if (__m_123383 === "cli") {
return ({ ...(s), title: "Comandos y errores", eyebrow: "REFERENCIA", lead: "Ejecuta los comandos en la carpeta con orkalio.json. Sin manifiesto, la CLI busca app.oki. Puedes elegir otro archivo de forma explícita.", snippet_title: "Verifica tu app y consulta la ayuda", callout: "Usa orkalio help --es y orkalio help new --es. Para herramientas automáticas, elige --json cuando aparezca en la ayuda.", highlights: ["Si el puerto está ocupado, prueba orkalio dev --port 4000.", "orkalio check revisa el código. orkalio test ejecuta las pruebas.", "orkalio build usa el destino del proyecto. El argumento --target tiene prioridad.", "Si falla un comando, empieza por el primer archivo y la primera línea del diagnóstico."] });
}
else if (__m_123383 === "releases") {
return ({ ...(s), title: "Historial y versiones", eyebrow: "VERSIONES", lead: "Esta guía corresponde a la edición local de Orkalio. Las notas históricas conservan los nombres de versiones anteriores.", snippet_title: "Identifica el compilador instalado", callout: "Comprueba las opciones con orkalio help. Las cifras de versiones anteriores describen ejemplos concretos.", highlights: ["Para proyectos nuevos usa archivos .oki y orkalio.json. Los proyectos .ae y .toco se pueden abrir sin renombrarlos.", "Ejecuta orkalio bench en tu proyecto para medir tu propia compilación."] });
}
else if (__m_123383 === "packages") {
return ({ ...(s), title: "Paquetes y migraciones", eyebrow: "REUTILIZACIÓN", lead: "Crea una biblioteca y agrégala a una aplicación vecina. Revisa sus permisos y genera el esquema SQL de la app.", snippet_title: "Ejecuta en una carpeta vacía", callout: "La biblioteca exporta slugify y clamp desde src/lib.oki. Añade import \"utils\" en app.oki para usar ambas funciones.", highlights: ["El kit incluye scripts/registro.mjs para firmar y descargar versiones exactas con una clave pública de confianza.", "Usa orkalio pkg pack desde la biblioteca para crear un archivo distribuible.", "Revisa orkalio.json y orkalio.lock. Ejecuta orkalio install para restaurar dependencias.", "E0309 indica el uso de una capacidad fuera de los permisos declarados.", "orkalio migrate genera SQL. Revisa el plan antes de aplicarlo a una base de datos."] });
}
else if (__m_123383 === "playground") {
return ({ ...(s), title: "Prueba el compilador", eyebrow: "LABORATORIO", lead: "Elige un ejemplo o pega tu propio código. Usa Check para revisarlo y Context para inspeccionar sus símbolos.", snippet_title: "chat.oki · Mensajes y actualizaciones optimistas", callout: "En el portal local usa orkalio dev desde la carpeta de documentación. La versión estática permite leer y copiar los ejemplos.", highlights: ["El editor acepta un archivo a la vez. Guarda un proyecto local si necesitas importar otros módulos.", "Check analiza el ejemplo sin ejecutar la aplicación. OpenAPI produce el contrato de sus servicios.", "No pegues datos privados ni credenciales en los ejemplos.", "Para ejecutar pruebas, guarda el código como demo.oki y ejecuta orkalio test demo.oki."] });
}
else if (true) {
return s;
}
else { throw new Error("Non-exhaustive match"); }
}
}
async function run_wasm_demo(kernel, arg) {
const __mod = await import("./extern/docs/wasm_runner.mjs");
if (typeof __mod.run_wasm_demo !== "function") throw new Error("extern module './docs/wasm_runner.mjs' does not export function 'run_wasm_demo'");
const __raw = await __mod.run_wasm_demo(kernel, arg);
return __ae_extern_value("value", __raw, "extern run_wasm_demo()", __ae_dec_string, __ae_dec_any);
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
const { __env: __parent, children, items } = __p;
const { isCompact, focusRefs, ui } = __parent;
const __ae_palette: __ae_Theme = __parent.theme;
const __ae_styles = __ae_palette.sheet ?? __ae_baseStyles;
const __env = { ...__parent, theme: __ae_palette };
const __content = (
<View>
<View style={[__ae_styles.col, { gap: 12, padding: 0 }]}>
{(items).map((item: any, __i: number) => (
<View key={item.id ?? __i}>
<View style={[__ae_styles.card, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border, padding: (("default" as string)) === "list" ? 0 : 14 }, (("default" as string)) === "elevated" && __ae_styles.cardElevated, (("default" as string)) === "item" && __ae_styles.cardItem, (("default" as string)) === "list" && __ae_styles.cardList, __ae_tokenStyle({ radius: "md" }, __ae_palette, isCompact)]}>
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{`✦ ${item}`}</Text>
</View>
</View>
))}
</View>
</View>
);
return __p.__screen ? <__ae_Screen theme={__ae_palette} {...__p.__screen}>{__content}</__ae_Screen> : __content;
}
function __view_MoonLesson(__p: any) {
const { __env: __parent, children, spanish } = __p;
const { isCompact, focusRefs, ui } = __parent;
const stateRef = useRef<any>(null);
if (stateRef.current === null) {
const state: any = {};
state.paused = false;
stateRef.current = state;
}
const state = stateRef.current;
const [snap, __ae_setSnap] = useState<any>(() => ({ ...stateRef.current }));
const __ae_sync = () => __ae_setSnap({ ...stateRef.current });
const __ae_snapshotState = () => Object.fromEntries(Object.entries(state).map(([k, v]) => [k, Array.isArray(v) ? v.slice() : v]));
const __ae_restoreState = (s: any) => { Object.assign(state, s); __ae_sync(); };
async function toggle() {
state.paused = (!state.paused); __ae_sync();
}
const __ae_palette: __ae_Theme = __parent.theme;
const __ae_styles = __ae_palette.sheet ?? __ae_baseStyles;
const __env = { ...__parent, theme: __ae_palette };
const __content = (
<View>
<View style={[__ae_styles.col, { gap: 12, padding: 0 }]}>
<__ae_Canvas spec={{ width: 800, height: 320, duration: 6000, fps: 30, paused: snap.paused, alt: (() => { if (spanish) {
return "Una luna sobre las montañas";
} else {
return "A moon above the mountains";
} })(),  draw: (frame_ms, seconds, progress) => {
const __ae_ink = [];
__ae_ink.push({ op: "Shader", field: {ops: "vpp*pp-*+", values: [0.8, progress, 1, progress]}, color: "#081238", accent: "#179BAD", });
for (const i of __ae_range(0, 60, false)) {
__ae_ink.push({ op: "Circle", x: ((i * 197) % 800), y: (((i * i) * 113) % 220), radius: 1, fill: "#AFDEFF", });
}
__ae_ink.push({ op: "Circle", x: 400, y: (244 - ((736 * progress) * (1 - progress))), radius: 54, fill: "#8BCBFF", opacity: 19, });
__ae_ink.push({ op: "Circle", x: 400, y: (244 - ((736 * progress) * (1 - progress))), radius: 36, fill: "#FFFCE3", end: "#B7FCFF", });
__ae_ink.push({ op: "Shape", path: "M0 230L146 127L224 211L268 191L406 300L544 160L650 232L758 131L800 159V320H0Z", fill: "#346087", end: "#0E2040", });
__ae_ink.push({ op: "Shape", path: "M0 204L140 269L205 225L331 273L425 291L540 246L586 255L692 200L800 252V320H0Z", fill: "#0D1C3A", });
return __ae_ink;
} }} />
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("primary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("primary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(toggle)}><Text style={[__ae_styles.btnText, { color: ((false) || (("primary" as string)) === "primary") ? __ae_palette.onAccent : (("primary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{(() => { if (snap.paused) {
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
} })()}</Text></Pressable>
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (spanish) {
return "Cada fotograma recibe progress, seconds y frame_ms. Duplica duration para que la luna tarde el doble.";
} else {
return "Each frame receives progress, seconds and frame_ms. Double duration to slow the moon to half speed.";
} })()}</Text>
{(() => { const __cbCode = String("view Moon() {\n  render {\n    Canvas(width: 800, height: 320, duration: 6000) {\n      Shader(field: v + 0.8 * progress * (1 - progress),\n        color: \"#081238\", accent: \"#179BAD\")\n      Circle(x: 400, y: 244 - 184 * 4 * progress * (1 - progress),\n        radius: 36, fill: \"#FFFCE3\", end: \"#B7FCFF\")\n    }\n  }\n}\nroute \"/\" -> Moon"); const __cbTitle = String("luna.oki") || String("oki"); return (<View style={__ae_styles.codeBlock}><View style={__ae_styles.codeBlockHead}><Text style={__ae_styles.codeBlockTitle}>{__cbTitle}</Text>{Boolean(true) ? (<Pressable onPress={() => ui.copy(__cbCode)} style={__ae_styles.codeBlockCopy}><Text style={__ae_styles.codeBlockCopyText}>Copy</Text></Pressable>) : null}</View><ScrollView horizontal showsHorizontalScrollIndicator={false}><Text selectable style={__ae_styles.codeBlockText}>{__cbCode}</Text></ScrollView></View>); })()}
{(() => { const __cbCode = String((() => { if (spanish) {
return "orkalio new animation luna --es\ncd luna\norkalio verify";
} else {
return "orkalio new animation moon\ncd moon\norkalio verify";
} })()); const __cbTitle = String("Terminal") || String("sh"); return (<View style={__ae_styles.codeBlock}><View style={__ae_styles.codeBlockHead}><Text style={__ae_styles.codeBlockTitle}>{__cbTitle}</Text>{Boolean(true) ? (<Pressable onPress={() => ui.copy(__cbCode)} style={__ae_styles.codeBlockCopy}><Text style={__ae_styles.codeBlockCopyText}>Copy</Text></Pressable>) : null}</View><ScrollView horizontal showsHorizontalScrollIndicator={false}><Text selectable style={__ae_styles.codeBlockText}>{__cbCode}</Text></ScrollView></View>); })()}
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (spanish) {
return "Abre dist/html/index.html. El ejemplo examples/pulso.oki del kit añade gravedad y colisiones. Para grabar tu proyecto usa orkalio help video --es.";
} else {
return "Open dist/html/index.html. The kit example examples/pulso.oki adds gravity and collisions. See orkalio help video for recording.";
} })()}</Text>
</View>
</View>
);
return __p.__screen ? <__ae_Screen theme={__ae_palette} {...__p.__screen}>{__content}</__ae_Screen> : __content;
}
function __view_NorthernLights(__p: any) {
const { __env: __parent, children, spanish } = __p;
const { isCompact, focusRefs, ui } = __parent;
const stateRef = useRef<any>(null);
if (stateRef.current === null) {
const state: any = {};
state.sky = "aurora";
state.stopped = false;
stateRef.current = state;
}
const state = stateRef.current;
const [snap, __ae_setSnap] = useState<any>(() => ({ ...stateRef.current }));
const __ae_sync = () => __ae_setSnap({ ...stateRef.current });
const __ae_snapshotState = () => Object.fromEntries(Object.entries(state).map(([k, v]) => [k, Array.isArray(v) ? v.slice() : v]));
const __ae_restoreState = (s: any) => { Object.assign(state, s); __ae_sync(); };
async function select_sky(name) {
state.sky = name; __ae_sync();
}
async function toggle_sky() {
state.stopped = (!state.stopped); __ae_sync();
}
const __ae_palette: __ae_Theme = __parent.theme;
const __ae_styles = __ae_palette.sheet ?? __ae_baseStyles;
const __env = { ...__parent, theme: __ae_palette };
const __content = (
<View>
<View style={[__ae_styles.col, { gap: 12, padding: 0 }]}>
<__ae_Landscape sky={snap.sky} terrain={"fjord"} wind={42} paused={snap.stopped} alt={(() => { if (spanish) {
return "Cielo sobre un fiordo nevado";
} else {
return "Sky over a snowy fjord";
} })()} />
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: 10, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("start" as string) === "between" ? "space-between" : ("start" as string) === "end" ? "flex-end" : ("start" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
<View accessibilityRole="tablist" style={[__ae_styles.tabs, { backgroundColor: __ae_palette.surface2, borderColor: __ae_palette.border }]}>
{__ae_tabItems(["aurora", "night", "dawn"]).map((__t: any) => { const __tv = String(__t); const __sel = __tv === String(snap.sky); return (<Pressable key={__tv} accessibilityRole="tab" accessibilityState={{ selected: __sel }} onPress={() => (select_sky)(__tv)} style={[__ae_styles.tab, __ae_palette === OCEAN_THEME && __ae_styles.oceanTab, __sel && { backgroundColor: __ae_palette.surface }]}><Text style={[__ae_styles.tabText, { color: __sel ? (__ae_palette === OCEAN_THEME ? __ae_palette.accent : __ae_palette.text) : __ae_palette.muted }]}>{__tv}</Text></Pressable>); })}
</View>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("primary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("primary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(toggle_sky)}><Text style={[__ae_styles.btnText, { color: ((false) || (("primary" as string)) === "primary") ? __ae_palette.onAccent : (("primary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{(() => { if (snap.stopped) {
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
} })()}</Text></Pressable>
</View>
{(() => { const __cbCode = String(`Landscape(sky: "${snap.sky}", terrain: "fjord", wind: 42, paused: ${snap.stopped})`); const __cbTitle = String("Landscape") || String("oki"); return (<View style={__ae_styles.codeBlock}><View style={__ae_styles.codeBlockHead}><Text style={__ae_styles.codeBlockTitle}>{__cbTitle}</Text>{Boolean(true) ? (<Pressable onPress={() => ui.copy(__cbCode)} style={__ae_styles.codeBlockCopy}><Text style={__ae_styles.codeBlockCopyText}>Copy</Text></Pressable>) : null}</View><ScrollView horizontal showsHorizontalScrollIndicator={false}><Text selectable style={__ae_styles.codeBlockText}>{__cbCode}</Text></ScrollView></View>); })()}
<Text style={[__ae_styles.text, { color: (true) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (spanish) {
return "Prueba wind: 8 para calmar el mar. Con time: 8000 puedes fijar el fotograma de los ocho segundos.";
} else {
return "Try wind: 8 for calmer water. Add time: 8000 to freeze the scene at eight seconds.";
} })()}</Text>
</View>
</View>
);
return __p.__screen ? <__ae_Screen theme={__ae_palette} {...__p.__screen}>{__content}</__ae_Screen> : __content;
}
function __view_StarterGuide(__p: any) {
const { __env: __parent, children, spanish } = __p;
const { isCompact, focusRefs, ui } = __parent;
const __ae_palette: __ae_Theme = __parent.theme;
const __ae_styles = __ae_palette.sheet ?? __ae_baseStyles;
const __env = { ...__parent, theme: __ae_palette };
const __content = (
<View>
<View style={[__ae_styles.col, { gap: 12, padding: 0 }]}>
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (spanish) {
return "Elige un comando y cambia demo por el nombre de tu carpeta. Con un solo nombre, orkalio new demo crea la app completa de notas.";
} else {
return "Choose one command and replace demo with your folder name. With a single name, orkalio new demo creates the full notes app.";
} })()}</Text>
{(() => { const __cols = Array.isArray((() => { if (spanish) {
return ["Proyecto", "Comando", "Primer archivo"];
} else {
return ["Project", "Command", "First file to edit"];
} })()) ? (() => { if (spanish) {
return ["Proyecto", "Comando", "Primer archivo"];
} else {
return ["Project", "Command", "First file to edit"];
} })() : []; const __rows = Array.isArray(starter_commands(spanish).map((c) => ([c.summary, c.example, c.cmd]))) ? starter_commands(spanish).map((c) => ([c.summary, c.example, c.cmd])) : []; return (<View style={[__ae_styles.tableWrap, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border }]}><View style={[__ae_styles.tableHeader, { backgroundColor: __ae_palette.surface2, borderColor: __ae_palette.border }]}>{__cols.map((__c: any, __ci: number) => (<Text key={__ci} style={[__ae_styles.tableHeadCell, { color: __ae_palette.muted }]}>{String(__c)}</Text>))}</View>{__rows.length ? __rows.map((__r: any, __ri: number) => (<View key={__ri} style={[__ae_styles.tableRow, { borderColor: __ae_palette.border }]}>{(Array.isArray(__r) ? __r : []).map((__cell: any, __ci: number) => (<Text key={__ci} style={[__ae_styles.tableCell, { color: __ae_palette.text }]}>{String(__cell ?? "")}</Text>))}</View>)) : (<Text style={[__ae_styles.tableEmpty, { color: __ae_palette.muted }]}>{String("Sin registros")}</Text>)}</View>); })()}
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (spanish) {
return "Usa --dry-run para ver los archivos antes de crear el proyecto.";
} else {
return "Use --dry-run to preview the files before creating a project.";
} })()}</Text>
{(() => { const __cbCode = String((() => { if (spanish) {
return "orkalio new --list --es\norkalio new api tienda --dry-run";
} else {
return "orkalio new --list\norkalio new api catalog --dry-run";
} })()); const __cbTitle = String("Terminal") || String("sh"); return (<View style={__ae_styles.codeBlock}><View style={__ae_styles.codeBlockHead}><Text style={__ae_styles.codeBlockTitle}>{__cbTitle}</Text>{Boolean(true) ? (<Pressable onPress={() => ui.copy(__cbCode)} style={__ae_styles.codeBlockCopy}><Text style={__ae_styles.codeBlockCopyText}>Copy</Text></Pressable>) : null}</View><ScrollView horizontal showsHorizontalScrollIndicator={false}><Text selectable style={__ae_styles.codeBlockText}>{__cbCode}</Text></ScrollView></View>); })()}
<Text style={[__ae_styles.text, { color: (true) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (spanish) {
return "Entra en la carpeta y usa orkalio run para la consola u orkalio dev para la web. Compila con orkalio build. Para bibliotecas usa orkalio pkg pack. La plantilla worker guarda las tareas en un archivo de SQLite.";
} else {
return "In the new folder, use orkalio run for console programs or orkalio dev for the web. Compile with orkalio build. Use orkalio pkg pack for libraries. The worker starter keeps jobs in a local SQLite file.";
} })()}</Text>
</View>
</View>
);
return __p.__screen ? <__ae_Screen theme={__ae_palette} {...__p.__screen}>{__content}</__ae_Screen> : __content;
}
function __view_BenchmarkPanel(__p: any) {
const { __env: __parent, children, spanish } = __p;
const { isCompact, focusRefs, ui } = __parent;
const __ae_palette: __ae_Theme = __parent.theme;
const __ae_styles = __ae_palette.sheet ?? __ae_baseStyles;
const __env = { ...__parent, theme: __ae_palette };
const __content = (
<View>
<View style={[__ae_styles.card, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border, padding: (("default" as string)) === "list" ? 0 : 20 }, (("default" as string)) === "elevated" && __ae_styles.cardElevated, (("default" as string)) === "item" && __ae_styles.cardItem, (("default" as string)) === "list" && __ae_styles.cardList, __ae_tokenStyle({ radius: "lg" }, __ae_palette, isCompact)]}>
<View style={[__ae_styles.col, { gap: 14, padding: 0 }]}>
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: __ae_palette.spacing ?? 8, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("between" as string) === "between" ? "space-between" : ("between" as string) === "end" ? "flex-end" : ("between" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
<View style={[__ae_styles.col, { gap: 2, padding: 0 }]}>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (spanish) {
return "Resultados históricos de apps/shop.ae";
} else {
return "Historical results for apps/shop.ae";
} })()}</Text>
<Text style={[__ae_styles.text, { color: (true) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (spanish) {
return "Estas cifras corresponden a versiones anteriores. Usa orkalio bench para medir la compilación de tu proyecto.";
} else {
return "These figures describe an earlier build. Run orkalio bench in your own project for current timings.";
} })()}</Text>
</View>
<View style={[__ae_styles.badge, { backgroundColor: (__ae_palette.badges[("success" as string)] || __ae_palette.badges.neutral).bg }]}><Text style={[__ae_styles.badgeText, { color: (__ae_palette.badges[("success" as string)] || __ae_palette.badges.neutral).fg }]}>{"v0.8.1 + v0.9.1"}</Text></View>
</View>
{(all_benchmarks()).map((b: any, __i: number) => (
<View key={b.id ?? __i}>
{(() => { const __pm = Number(100) || 0; const __pct = __pm <= 0 ? 0 : Math.min(100, Math.max(0, Math.round((Number(b.savings_pct) / __pm) * 100))); return (<View accessibilityRole="progressbar" accessibilityLabel={String(`${b.asset}  (${b.before_label} -> ${b.after_label} · ${b.wire_label})`)} accessibilityValue={{ min: 0, max: 100, now: __pct }} style={__ae_styles.col}><View style={[__ae_styles.row, { justifyContent: "space-between" }]}><Text style={[__ae_styles.text, { color: __ae_palette.text, fontWeight: "600" }]}>{`${b.asset}  (${b.before_label} -> ${b.after_label} · ${b.wire_label})`}</Text><Text style={[__ae_styles.text, { color: __ae_palette.text, fontWeight: "700", flex: 0 }]}>{`${__pct} %`}</Text></View><View style={[__ae_styles.progressTrack, { backgroundColor: __ae_palette.surface2 }]}><View style={[__ae_styles.progressFill, { backgroundColor: __ae_palette.accent, width: `${__pct}%` }]} /></View></View>); })()}
</View>
))}
</View>
</View>
</View>
);
return __p.__screen ? <__ae_Screen theme={__ae_palette} {...__p.__screen}>{__content}</__ae_Screen> : __content;
}
const __Views: Record<string, any> = {
SectionHighlights: __view_SectionHighlights,
MoonLesson: __view_MoonLesson,
NorthernLights: __view_NorthernLights,
StarterGuide: __view_StarterGuide,
BenchmarkPanel: __view_BenchmarkPanel,
};
export default function DocsPortal() {
const { width } = useWindowDimensions();
const isCompact = width < 640;
const stateRef = useRef<any>(null);
if (stateRef.current === null) {
const state: any = {};
state.menu_open = false;
state.spanish = false;
state.active_slug = "overview";
state.search_query = "";
state.ui_cat = "Display (20)";
state.err_filter = "";
state.spec_copies = 0;
state.play_mode = "Check";
state.play_code = playground_preset("Task REST");
state.play_output = "";
state.play_running = false;
state.wasm_kernel = "dotF64";
state.wasm_output = "";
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
copy(text: string) { void __ae_copy(text, __showToast); },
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
const derived_sections = () => ((() => { if (state.spanish) {
return all_sections().map((s) => (section_es(s)));
} else {
return all_sections();
} })());
const derived_search_hits = () => (search_in(derived_sections(), state.search_query, state.spanish));
const derived_current = () => (__ae_unwrap_or(__ae_find(derived_sections(), (s) => (__ae_eq(s.slug, state.active_slug))), derived_sections()[0]));
const derived_cur_idx = () => (section_index(state.active_slug));
const derived_filtered_errs = () => (filter_errors(state.err_filter));
async function go(slug) {
state.menu_open = false; __ae_sync();
state.active_slug = slug; __ae_sync();
state.search_query = ""; __ae_sync();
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
ui.copy("# Orkalio (.oki) v1.5.0-dev.12 — AI-Agent Quick Reference\n\nCompiles modular `.oki` files & capability-sandboxed packages into Backend (Node/Bun HTTP REST/Webhooks + Native AI/LLM `ai.*` & streaming + Local SQLite Job Queues `@worker`/`queue.*` + Email `email.*` + AES-256-GCM `crypto.*` + Turso/LibSQL Cloud Sync + Binary Uploads `/_aether/upload` + RFC 6455 WebSockets + Prometheus `/_aether/metrics` + OpenAPI 3.1 + Cache/RateLimit + Cron + Live SSE + SQLite FKs + Auth), Reactive Web (DOM + SSR/SEO + Optimistic UI + FileUpload + SVG Charts + Accordion), Mobile (Expo), Edge Workers (`--target edge`), Typed TS/Python SDKs (`orkalio sdk`), and Deploy Bundles (`orkalio deploy`).\n\n## Start here\nSave as `hello.oki` and run `orkalio run hello.oki`. Run its tests with `orkalio test hello.oki`.\n```orkalio\nmodel Item { name: String price: Float }\nenum Size { Small, Large(Int) }\nlet TAX = 0.21   // a fixed top-level value is visible in every function\n\nfn total(items: List<Item>) -> Float {\n  items.map((item) => item.price).sum() * (1 + TAX)\n}\n\nfn half(n: Int) -> Result<Int, String> {\n  if n % 2 != 0 { return err(\"{n} is odd\") }\n  ok(floor(n / 2))\n}\n\nlet cart = [Item(name: \"Tea\", price: 4.5), Item(name: \"Cup\", price: 9.0)]\nfor item in cart { print(\"{item.name}: {item.price}\") }\nprint(\"Total: {total(cart)}\")\n\nmatch cart.find((item) => item.name == \"Tea\") {\n  some(item) => print(\"Found {item.name}\")\n  none => print(\"Not found\")\n}\n\nlet mut count = 0\nwhile count < 3 { count += 1 }\nif count == 3 { print(\"three\") } else { print(\"other\") }\n\nmatch Size.Large(42) {\n  Size.Small => print(\"small\")\n  Size.Large(n) => print(\"large {n}\")\n}\nprint(half(10), half(3))   // ok(5) err(\"3 is odd\")\nlet five = half(10)?       // here '?' would stop the program with \"error: ...\" on a failure\nprint(five)\n\ntest \"total adds prices and tax\" {\n  assert total([Item(name: \"A\", price: 100.0), Item(name: \"B\", price: 100.0)]) == 242.0\n}\n```\n\n## Core Rules\n1. A file holds declarations (`fn`, `model`, `enum`, `service`, `view`, `test`...) and, for programs, statements at the top level that run in order. Write either top-level statements or `fn main() { ... }`, not both. A top-level `let` with a fixed value (number, text, list, map, model, enum value, or arithmetic on other such values) is a constant: every function, test and importing file can read it, in any order, and nothing can change it. A top-level value that changes (`let mut`) or is computed while running (`let started = time.now()`) is visible only to the top-level statements, so pass it to functions as an argument. So is a top-level `let` named like a built-in (`email`, `max`, `time`): rename it to share it. Another file is read with `import \"./config\"`, which makes its declarations and constants visible, or with `import \"./config\" as cfg` to write `cfg.LIMIT`.\n2. `let` (immutable) / `let mut` (mutable) — NEVER `const`/`var`. `fn` — NEVER `function`/`def`. Every parameter has a type: `fn add(a: Int, b: Int) -> Int { a + b }`. The last expression is the result. `return` exits early. Leave out `-> Type` when a function returns nothing. A `let` may state its type: `let total: Float = 0.0`. Changing a list or map in place (`.push`, `.set`, `.remove`) needs `let mut`.\n3. Equality `==`/`!=` (NEVER `===`). Logic `&&`, `||`, `!` (NEVER `and`/`or`/`not`). Compound ops `+=`, `-=`, `*=`, `/=` (NEVER `i++`). `/` always gives a Float, so use `floor(a / b)` for an Int. Loops: `for x in xs {}`, `for i in 0..n {}`, `while cond {}`, `break`, `continue`. Branches: `if a {} else if b {} else {}`.\n4. NO `null`/`undefined` — use `Option<T>` (`some(x)`/`none`) & `Result<T, E>` (`ok(x)`/`err(e)`). Unwrap safely via `match` (exhaustive `E0120`), `if let some(x) = opt`, `.unwrap_or(def)`, or `?` + `.ok_or(\"msg\")`. A `Result` must be used (`E0123`): handle it with `match`, pass it on with `?`, or drop it on purpose with `let _ = save(x)`. In a test write `save(x).unwrap()`. `?` passes a failure to the caller, so that function returns `Result` (or `Option`). In the starting point (top-level statements or `fn main`) `?` stops the program: it prints `error: <reason>` and exits with code 1, as a failed `unwrap()` or `assert` does.\n5. Strings interpolate `{expr}` and show the value as `print` does. A quote inside the braces is written `\\\"`: `\"{greet(\\\"Ana\\\")}\"`. Use raw strings `r\"...\"` or `r#\"{\"a\":1}\"#` for JSON/regex without escaping `{`. `print(a, b)` shows `ok(5)`, `some(\"x\")`, `none`, `[\"a\", \"b\"]`, and `{name: \"Tea\"}` for a model or a map. A whole Float prints without decimals (`9.0` shows `9`) and any other Float in full (`0.1 + 0.2` shows `0.30000000000000004`), so round for display with `price.toFixed(2)`.\n6. Data with named fields is a `model`, built with `Item(name: \"Tea\", price: 4.5)` and read with `item.name`. Maps `Map<T>` have string keys: `{ \"key\": val }` and empty `{:}` (index `m[\"k\"]`, `.get(k)->Option`, `.has(k)`, `.set(k, v)`, `.remove(k)->Bool`, `.keys()`, `.values()`). Ranges: `0..n` & `0..=n`. An `enum` variant carries no value or one (`Large(Int)`); for several, carry a model: `Rect(Size)` and `Shape.Rect(s) => s.width * s.height`.\n7. NO `async`/`await` — calls wait for their result automatically (`E0304`/`E0305` reject async inside `derived`/`render`/synchronous list callbacks).\n8. Effects: a function that touches the outside world lists what it uses, `fn load() -> List<Task> uses [db.read] { ... }`, and so does every function that calls it. The compiler names the missing effect (`E0201`). The starting point of a program (top-level statements or `fn main`) needs no `uses`.\n   - Server-only: `db.read`, `db.write`, `fs.read`, `fs.write`, `env`, `secrets`, `ai`, `auth.user`, `auth.admin`, `server.tasks`\n   - Client-only: `ui`, `storage.local` | Mobile-only: `device.camera|gps|haptics|push|biometrics` | Universal: `net`, `time`, `rand`, `log`\n9. Unified `snake_case` stdlib:\n   - `String`: `.len()`, `.is_empty()`, `.trim()`, `.to_lower()`, `.to_upper()`, `.contains(s)`, `.starts_with(s)`, `.ends_with(s)`, `.split(sep)`, `.chars()`, `.repeat(n)`, `.replace(a, b)`, `.slice(a, b)`, `.parse_int()->Option<Int>`, `.parse_float()->Option<Float>`\n   - `List<T>`: `.len()`, `.is_empty()`, `.first()->Option`, `.last()->Option`, `.find(f)->Option`, `.contains(x)`, `.push(x)`, `.filter(f)`, `.map(f)`, `.flat_map(f)`, `.flat()` (one level), `.concat(other)`, `.reduce(init, f)`, `.sum()`, `.unique()`, `.any(f)`, `.all(f)`, `.sorted()` (ascending numbers, strings or booleans), `.sorted((a, b) => a.price - b.price)` (a negative number puts `a` first), `.take(n)`, `.skip(n)`, `.reverse()`, `.join(sep)`\n   - `Int`/`Float`/`Bool`: `.to_string()` | `Option`/`Result`: `.is_some()`, `.is_none()`, `.is_ok()`, `.is_err()`, `.unwrap()`, `.unwrap_or(def)`, `.ok_or(msg)`\n   - Named synchronous functions and immutable aliases keep their signatures as list callbacks. `let f = double` then `xs.filter(even).map(f).reduce(0, add)`. Use one parameter for map/filter, two for reduce/sorted. Use `parallel.map` for bounded concurrent work or `for` to run sequentially.\n   - Numeric `.toFixed(digits)` accepts 0 through 100 decimal places and `.toString(radix)` accepts bases 2 through 36. Both arguments are optional. E0145 flags an out-of-range integer literal. Check computed values before calling.\n   - `match` and `if let` accept both `Some(n)` and `some(n)`, likewise `Ok`, `Err` and `None`. Match user enums by their qualified name. Keep `unwrap_or` defaults and propagated `?` errors type-compatible.\n   - Pure numeric functions accept Int and Float without `uses`. `math.pi()`, `math.sin(radians)`, `math.cos(radians)`, `math.atan2(y, x)`, `math.sqrt(value)`, `math.lerp(start, end, fraction)` and `physics.fall(y, velocity, gravity, seconds)` return Float. `physics.bounce(y, velocity, gravity, floor, restitution, seconds)` returns Float with restitution from 0 (stop) to 1 (elastic). `physics.hit(x1, y1, radius1, x2, y2, radius2)` tests contact between two circles and returns Bool.\n\n## Lambdas and generics\n- Local lambdas capture their scope. `let double = (n) => n * 2` then `double(21)`, or `((n) => n * 2)(21)`. Use immutable `let` for async functions. Storing them in lists, maps or other contexts that erase the await contract is E0305. A local async lambda must stay in known direct calls or concurrent groups. Local `?` returns a failure from that lambda only.\n- Generic top-level functions infer types from arguments. `fn identity<T>(x: T) -> T { x }` works with strings, models and collections. Declare each type parameter in a value parameter. Methods and externs use concrete signatures. Model parameters are inferred in constructors like `model Box<T> { value: T }` and `Box(value: 42)`. Use `fn twice<T: Number>(x: T) -> T { x+x }` for Int and Float. Persist concrete models with an id.\n\n## Concurrency (console and server)\n```orkalio\nfn price(id: Int) -> Int uses [time] { time.wait(10) id * 100 }\n\nprint(parallel.map([1, 2, 3], price))          // ok([100, 200, 300])\nprint(parallel.all([price(1), price(2)]))      // ok([100, 200])\n\nlet inbox = channel<String>()\nlet sender = spawn { inbox.send(\"hello\") }\nprint(inbox.receive())                         // ok(\"hello\")\nprint(sender.join())                           // ok(true)\n```\n- `parallel.map(items, work)` runs up to 8 jobs at once with 30000 ms for the entire group and returns ordered `Result<List<T>,String>`. To choose both write `parallel.map(items, 2, 1000, work)` (limit 1..32, timeout 1..2147483647 ms). `work` is a named function, an immutable local lambda or `(n) => ...`. `parallel.settle` has the same shapes and keeps per-item errors in `Result<List<Result<T,String>>,String>`. Empty input succeeds.\n- A job returns a plain value when it cannot fail, or `Result<T,String>` when it can. `err(reason)` fails the group. A job without a value yields `true`. A job that ends in `if` needs an `else` with the other value.\n- `parallel.all([task1(), () => task2()])` takes a literal list of 1..32 calls or zero-argument functions (named or anonymous) and an optional timeout, `parallel.all([...], 1000)`. `all` and `map` stop on the first observed error. `race` returns the first result, `any` the first success or the first input error if all fail. Cancellation interrupts cooperative waits and HTTP requests and joins started work. Side effects are not undone. A direct task call and its arguments obey the same rules as `() => call()`, including `?`. Assertions and invalid unwraps fail the caller even in `any` and `settle`.\n- `channel<String>()` waits for a reader. `channel<String>(16)` buffers 1..65536 messages FIFO. `send` returns `Result<Bool,String>` and `receive` returns `Result<T,String>`. Their optional final timeout is in ms, default 30000. `inbox.close()` rejects writers, then readers drain buffered values. `parallel.select([a, b])` receives just one message from 1..32 channels of the same type, breaks ties in input order and takes an optional timeout.\n- `spawn { ... }` is a statement or a direct let initializer. Up to 32 children run per lexical block. Use `handle.cancel()` to request cooperative cancellation, `handle.join()` to get its result as `Result<T,String>`. On block exit unfinished children are cancelled and joined. Use a queue for durable work.\n- Outside the starting point, a function that uses `parallel.*`, `spawn` or channels declares `uses [server.tasks]` plus the effects of its jobs.\n\n## Programs, servers and builds\n- Console: `orkalio run hello.oki` runs the file. `orkalio build --target console` creates `dist/console/main.mjs`.\n- First endpoint: `orkalio new endpoint greeting` creates a tested API. To write one by hand use `service Greetings { @get \"/hello\" fn hello() -> String { \"Hello, world!\" } }`. Save as hello.oki, run `orkalio dev hello.oki` and GET http://localhost:3000/hello. JSON strings include quotes. Path parameters may be `String` or `Int`; a non-numeric value for an `Int` gets a 400.\n- On Node/Bun servers `ORKALIO_HOST=127.0.0.1` binds to loopback. `ORKALIO_ORIGINS` accepts a comma-separated list of HTTP(S) origins. Use explicit authorization for private data.\n- Built-in routes and settings have two spellings. Every `/_aether/...` route also answers at `/_orkalio/...`, and a setting named `AETHER_X` may be written `ORKALIO_X`. A POST, PUT, PATCH or DELETE to an unknown path gets a 404 whose JSON lists the declared routes.\n- Multi-database backends: `orkalio build --target postgres`, `--target mysql` (or `mariadb`), and `--target mongo` (or `mongodb`) emit dedicated server bundles (`server.mjs`, `schema.sql`/`schema.mongosh.js`, `package.json`) with connection pooling, ACID transactions, durable queues, and `ORKALIO_POSTGRES_URL` / `ORKALIO_MARIADB_URL` / `ORKALIO_MONGO_URL`. In `--target server`, annotate models with `@db(\"store\")`, `@table(\"name\")`/`@collection(\"name\")`, `@timestamps`, `@soft_delete`, and fields with `@secret`/`@hidden`, `@immutable`/`@readonly`, or `@check(expr)` for zero-setup isolated polyglot stores, automatic timestamping, soft deletion, immutable-field protection, and automatic HTTP/RPC secret redaction. In `--target c`, setting `ORKALIO_POSTGRES_URL` switches the native binary dynamically to `libpq` via `dlopen` (default SQLite WAL).\n- Observability & DNS: every HTTP response includes `X-Request-Id` and `Server-Timing`; set `ORKALIO_LOG=json` for structured JSON request logs (both JS and native C11). Call `net.dns(host)` (`uses [net]`) to resolve DNS addresses as `Result<List<String>, String>`, and query `/_aether/health?deep=1&dns=localhost` for live DB ping + DNS health checks.\n- Experimental `orkalio build --target native` uses rustc to create dist/native/main (main.exe on Windows) for pure console functions with immutable locals, print, scalar literals and string interpolation. Unsupported syntax fails explicitly. Use console for general programs.\n\n## Shared list in one file\nStart with `orkalio new simple tasks` or ask `orkalio_examples` for template `simple`. This is a public shared list with writable REST and RPC routes. Use explicit services for per-user authorization.\n```orkalio\nmodel Task { title: String done: Bool = false }\napi Task { crud }\npage Home {\n  title \"My tasks\"\n  input \"New task\" -> Task.create\n  for task in Task.all {\n    checkbox task.done\n    text task.title\n  }\n}\n```\nPlace model, api and page together. CRUD assigns id: String and creates TaskApi.list/by_id/create/update/remove and set_done for the flag. POST takes required fields. PUT replaces editable fields. PATCH /api/tasks/:id/done takes the desired Boolean. Page owns /, reads live data and supports one list. Optional input needs one required String. Optional checkbox needs a Bool. Use view for custom layouts.\n\n## Declarations\n- `import \"./m.oki\"` | `import \"pkg\"` | `import \"pkg/sub\"` | `import \"pkg\" as p` | `import { A, B as C } from \"pkg\"` — bare imports resolve via `orkalio.json` dependencies with compile-time capability sandboxing (`E0309` enforces package `permissions`).\n- `enum E { Unit, Pay(Type) }` — use `.` (`E.Unit`, `E.values()`), NEVER `::`. Unit enums (no payload variants) also provide `E.parse(text: String) -> Option<E>`, `val.to_string() -> String`, and work directly as `@get`/`@delete` path or query parameters (`Option<E>` for optional query params).\n- `model M { id: String; @ref(Parent, cascade) @index @unique f: Type [where expr] [= def] }` — `db.*` requires `id: String` (`E0116`); `@ref(Target[, restrict|cascade|set_null])` enforces SQLite & JSON FKs; `rec.with(f: v)` updates immutably.\n- `fn f(a: T) -> R [uses [...]] [requires expr] { ... }` | `extern fn f(...) -> R from \"./mod.mjs\" uses [...]`\n- `service S { @get \"/api/x/:id\" @cache 30 @rate_limit 120 fn get_x(id: String) -> Result<X, String> ...; @post \"/webhooks/hook\" fn hook(body: String) ...; @every 60 fn tick() ...; @cron \"0 9 * * *\" fn daily() ... }` -> exposes typed RPC (`POST /_aether/rpc/S/m`), declarative HTTP REST/Webhook routes (`@get|@post|@put|@patch|@delete`), auto OpenAPI 3.1 (`/_aether/openapi.json` + `/_aether/docs`), a JSON body that fills the parameters by name (`{\"title\": \"Tea\"}` for `fn add(title: String)`; a lone `body: String` parameter receives the raw body), sliding-window `@rate_limit N` (429), DB-write-invalidated `@cache N` (X-Orkalio-Cache), and background jobs (`@every`/`@cron`).\n- `view V(p: T) uses [ui, net] { state x: T = init; derived d = expr; on_mount {} on_live [M1, M2] {} on_channel \"room\" (msg: String) {} fn act() uses [net] { optimistic { ... } } render { ... Slot() ... } }` (`E0310` restricts `optimistic` to views; auto-rolls back state on `Err`).\n- `route \"/path/:id\" -> V` (`E0132` param check) | `test \"name\" { assert cond }` (isolated `:memory:` SQLite, auth, env, fs & `net.mock`). Call a service method as `S.method(args)`, in tests too. A failed `assert a == b` reports both values.\n\n- Literal route segments win over parameters. Avoid equivalent paths such as `/items/:id` and `/items/:slug`. `@get`/`@delete` query parameters accept scalars (`String`, `Id`, `Int`, `Float`, `Bool`), unit enums, or `Option<...>` of those; use `@post`/`@put`/`@patch` for models, lists, or payload enums.\n- `test --json` puts output in each case's optional `logs`. `verify --json` checks, tests, then builds. Check the exit status and parse stdout once.\n\n## Backend APIs\n- `db` (`db.read`/`db.write`): `db.all(\"M\")`, `db.find(\"M\", id)->Option<M>`, `db.exists(\"M\", id)->Bool`, `db.search(\"M\", query [, limit, offset])->List<M>`, `db.children(\"Child\", \"fk\", parent_id)->List<Child>`, `db.parent(\"Parent\", fk_id)->Option<Parent>`, `db.where(\"M\", f: v, f_gt|gte|lt|lte|ne|contains|in: ..., order_by: \"col\"|\"-col\", limit: Int, offset: Int)->List<M>`, `db.first(...)`, `db.count(...)`, `db.insert(\"M\", r)->M` (strict), `db.upsert(\"M\", r)->M`, `db.update(\"M\", id, r)->M`, `db.patch(\"M\", id, f: v, ...)->Option<M>`, `db.delete(\"M\", id)->Bool`, `db.delete_where(\"M\", f: v, ...)->Int`, `db.transaction(() => { ... ok(v) })`; optional zero-dep Turso/LibSQL HTTP cloud sync via `AETHER_DB_URL` + `AETHER_DB_TOKEN`.\n- `auth`: `auth.issue_token(id, role)`, `auth.verify_token(tok)`, `auth.hash_password(pwd)`, `auth.verify_password(pwd, hash)`, `auth.hmac_sha256(secret, payload)`, `auth.timing_safe_eq(a, b)` (`uses [secrets]`); `auth.user`, `auth.admin`; `auth.act_as(id, role)` (test-only).\n- REST unwraps outer `Option` (404 for None) and `Result`, and serializes nested `Option<T>` fields as plain JSON values or `null` (matching OpenAPI 3.1). Model constraints apply to copies and writes (400), duplicate unique values return 409. Edge development sessions live for up to 24h on a single isolate and require a fresh sign-in after restarts.\n- `http` (server-only): `http.header(name)->Option<String>`, `http.cookie(name)->Option<String>`, `http.method()`, `http.path()`, `http.ip()`; `http.set_header(k, v)` (test-only).\n- `queue` (`db.read`/`db.write`) & `@worker \"topic\" @retries 3`: `queue.enqueue(topic, payload)->String`, `queue.pending(topic)->Int`, `queue.dead_letters(topic)->Int`, `queue.drain()->Int`, `queue.retry(jobId)->Bool`. Reads need db.read. Other operations need db.write. Use one worker per topic taking zero arguments or one String. @retries sets the total attempt limit (default 3). E0143 invalid topic/signature, E0144 duplicate topic.\n- Enqueue a record ID in the same db.transaction as the record. On a file-backed server, SQLite keeps pending jobs, dead letters and completed counts across restarts. Delivery may repeat. Make effects idempotent. After exhaustion, retry a dead job once per replay by its job ID. GET /_aether/queues reports counts, storage and topics. JSON, :memory: and edge queues are volatile. In tests and edge call queue.drain() explicitly outside transactions.\n- `email` (`uses [net]`): `email.send(to:, subject:, body:, html?:, from?:)->Result<String,String>` (Resend/SendGrid/Postmark/dev mailbox `GET /_aether/mailbox`), `email.sent()`/`last_to()`/`last_subject()` (test-only).\n- `crypto`: `crypto.sha256(s)`, `crypto.base64_encode(s)`, `crypto.base64_decode(s)->Result`, `crypto.uuid()` (pure universal); `crypto.encrypt(s)`/`decrypt(s)->Result` (AES-256-GCM, `uses [secrets]`).\n- `fs` (`fs.read`/`fs.write`, sandboxed): `fs.read_text(p)->Result<String,String>`, `fs.write_text(p, s)->Result<Bool,String>`, `fs.exists(p)->Bool`, `fs.delete(p)->Result<Bool,String>`.\n- `env` (`env`): `env.get(k)->Option<String>`, `env.require(k)->Result<String,String>`, `env.set(k, v)` (test-only).\n- `net` (`net`): `net.get(url [, headers, auth, timeout_ms])`, `net.post(url, body [, headers, auth, timeout_ms])`, `net.mock(pat, status, body)` (test-only).\n- `json`: `json.encode(x)`, `json.decode(\"M\", text)->Result<M, String>`.\n- `realtime` (`uses [net]`, Server/Web/Mobile): `realtime.publish(channel, payload)->Bool`, `realtime.presence(channel)->Int`; WebSocket endpoint `GET /_aether/ws?channel=<name>` + `on_channel \"room\" (msg: String) {}`.\n- `ai` (`uses [ai]`, Server/Edge): `ai.complete(prompt [, system, model, temperature, max_tokens])->Result<String,String>`, `ai.stream(prompt [, channel, on_token, system, model])->Result<String,String>` (live SSE/WS token streaming), `ai.extract(\"Model\", prompt [, system, model, temperature])->Result<Model,String>` (input JSON Schema via `orkalio_schema`, runtime `where` validation), `ai.embed(text [, model])->Result<List<Float>,String>`, `ai.cosine(a, b)->Float` (pure universal), `ai.mock(pattern, response)` (test-only).\n- Media & Observability: `POST /_aether/upload` (raw/JSON/multipart) + `GET /_aether/files/:key` (immutable ETag); automatic `X-Request-Id`, `Server-Timing: app;dur=...`, and `GET /_aether/metrics` (Prometheus text or `?format=json`).\n- Pure universal built-ins (no `uses`): `len`, `uid()`, `now()`, `print`, `floor`, `ceil`, `round`, `min`, `max`, `abs`, `crypto.uuid()`, `crypto.sha256`, `crypto.base64_encode/decode`, `ai.cosine`. Effectful universal namespaces: `time.wait(ms)`/`time.now()`/`time.iso()` (`uses [time]`), `rand.int(a, b)`/`rand.float()`/`rand.bool()`/`rand.uuid()`/`rand.pick(xs)` (`uses [rand]`), `log.info/warn/error` (`uses [log]`).\n\n## UI Primitives & Tokens\nComplete `view` + `render` pattern (methods declare their own `uses [...]`; `state` updates directly; `for`/`if`/`else` work inside `render`; `Heading`/`Subheading`/`Text` accept positional text, while `Badge`/`Banner` take `text:`):\n```orkalio\nview Board uses [ui, net] {\n  state items: List<Item> = []\n  state filter: String = \"All\"\n  state title: String = \"\"\n  state error: String = \"\"\n  derived count = items.len()\n\n  fn reload() uses [net] { items = Items.list(filter) }\n  fn add() uses [net] {\n    match Items.create(title) {\n      Ok(_) => { title = \"\" error = \"\" reload() }\n      Err(msg) => { error = msg }\n    }\n  }\n  on_mount { reload() }\n  on_live [Item] { reload() }\n\n  render {\n    Page(title: \"Board\", lang: \"en\", theme: \"focus\") {\n      Column(gap: 16, width: \"md\") {\n        Heading(\"Board ({count})\")\n        if error != \"\" { Banner(text: error, tone: \"error\") }\n        Row(gap: 8, align: \"end\") {\n          Input(value: bind title, label: \"Title\", placeholder: \"New item\", grow: true, on_submit: add)\n          Select(value: bind filter, label: \"Filter\", options: [\"All\", \"Open\", \"Done\"], on_change: (_) => reload())\n          Button(label: \"Add\", variant: \"primary\", on_click: add)\n        }\n        for item in items {\n          Card(key: item.id, padding: 12) {\n            Row(justify: \"between\", align: \"center\") {\n              Text(item.name)\n              Badge(text: \"Active\", tone: \"success\")\n            }\n          }\n        }\n      }\n    }\n  }\n}\nroute \"/\" -> Board\n```\n- Shared themes use `theme Aurora { primary: \"#55368A\" background: \"#F8F6FC\" font: \"serif\" spacing: 18 radius: 16 motion: \"rise\" duration: 520 }`. Apply with `Page(theme: \"Aurora\")` or `page Home(theme: \"Aurora\")`. Other optional fields are `on_primary`, `text`, `muted`, `surface`, `border`, `font_size` and `title_size`. Colors are #RRGGBB. Wrap the elements to animate in `Motion()`. Explicit component options win. See `context --json` for theme names.\n- For web and desktop use a local bare CSS import, e.g. `import \"./theme.css\"`, and `Heading(\"Hello\", class: \"hero\")`. Built-in elements except Slot accept `class: String`, including conditional strings. Compact lists accept `page Home(class: \"tasks\") { ... }`. CSS is global in first-import order after the base styles. Use local UTF-8 files under the entry directory. No CSS preprocessing or asset copying. Native mobile uses themes and component props.\n- Layout (`width: \"auto|full|sm|md|lg\"`, `grow: Bool`, `radius: \"none|sm|md|lg|full\"`, `tone: \"default|muted|accent|success|warning|danger\"`, `hide_on: \"mobile|desktop\"`): `Page(title, lang?: \"en\", theme: \"focus|store|dark|docs|ocean\")`, `Column`, `Row(align: \"start|center|end|stretch|baseline\", justify: \"start|center|end|between|around|evenly\", compact: \"wrap|stack|keep\")`, `Grid`, `Split`, `Card(variant: \"default|elevated|list|item|product|sidebar\")`, `Divider`, `Slot`\n- Display (20): `CodeBlock(code, lang?, title?, copyable?)`, `Chart(kind: \"bar|line|area\", title?, labels, values, tone?)`, `Accordion(title, open?) { ... }`, `Link(to, label, variant: \"default|muted|button\")`, `Spinner(label, size: \"sm|md|lg\")`, `Avatar(name, src?, size: \"sm|md|lg\", tone?)`, `Table(columns: List<String>, rows: List<List<String>>, empty_text?)`, `Image`, `Price(cents, size: \"sm|md|lg\")`, `SpecRow`, `Heading(text, control_id?)`, `Subheading`, `Text`, `Badge(text, tone: \"neutral|info|accent|success|warning|danger\")`, `Stat(label, value, tone: \"neutral|info|accent|success|warning|danger\")`, `ProgressBar`, `Banner(text, tone: \"info|success|warning|error|danger\")`, `EmptyState`, `Splash`, `Modal`\n- Controls (7): `Input(value: bind s, kind: \"text|password|email|number|search|tel|url|date\", placeholder, label, on_submit)`, `Textarea`, `Select(value: bind s, options: List<String>, label?, on_change?: (v) => ...)`, `Button(label, variant: \"primary|secondary|ghost|danger|nav\", size: \"sm|md|lg\", accessibility_label?, on_click, on_long_press?)`, `Checkbox(checked: bind b, label, on_change?: (b) => ...)`, `Tabs(items: List<String>, active: String, on_change: (tab) => ...)`, `FileUpload(label?, accept?, on_upload: (url) => ..., on_error: (message) => ...)`\n- Animated drawing: `orkalio new animation orbit` then `orkalio verify`. Inside `Canvas(width: 960, height: 540, fps: 30, duration: 8000) { Circle(x: 60 + 840 * progress, y: 270, radius: 40) }` each frame binds `progress` (0..1), `seconds` (Float) and `frame_ms` (Int). Use Rect, Circle, Line, Shape, Shader(kind: \"aurora\"|\"plasma\"|\"ocean\") and Particles(kind: \"snow\"|\"rain\"|\"stars\"|\"sparks\"). Put buttons outside Canvas. Set `paused` or seek with `time` in ms.\n- Inside Canvas, `Shader(field: 0.5 + 0.5 * math.sin(6 * u + seconds), color: \"#161642\", accent: \"#59F6CE\")` mixes two colors. Normalized pixel coordinates u and v start at the top left. Supports numeric variables, + - * /, abs, min, max, math.pi(), math.sin, math.cos, math.sqrt, math.lerp and math.atan2. Preset props kind, speed and intensity cannot be combined with field.\n- `orkalio video app.oki --out clip.mp4` runs trusted local code with one unconditional Canvas or Landscape in the root view. Renders initial state without controls. Optional `--audio track.mp3` uses a local audio track, trimmed or padded with silence to match the drawing and encoded as AAC. Silent by default. Requires Node, FFmpeg with libx264, and `npm install --prefix target/render --no-save @napi-rs/canvas@0.1.100`. Never overwrites existing files.\n- Animation and drawing (11). Wrap UI in `Motion(effect: \"rise\", duration: 520, delay: 0, paused: false) { ... }`. Entries are `fade`, `rise`, `slide`, `pop`, `flip`, `bounce` and `spring`. Cycles are `float`, `drift`, `sway`, `spin`, `breathe` and `twinkle`. Use milliseconds and change `key` to replay. `amount` controls distance, angle or scale percentage. System reduced motion takes priority.\n- `Landscape(sky: \"aurora\", terrain: \"fjord\", wind: 42, paused: false, alt: \"Northern lights\")` is an animated 16:9 scene. Pick sky aurora/night/dawn, terrain fjord/islands/open, wind and intensity 0..100, speed 0..300 percent, seed 0..65535, village Bool. Optional time 0..20000 pins a frame in ms. Omit time for playback. Web and macOS use Canvas, Expo uses a local WebView. No child nodes.\n- `Solid(kind: \"crystal\", speed: 18, particles: 72, paused: false, alt: \"Crystal\")` projects a draggable 3D solid with inertia. Choose `crystal`, `cube`, `diamond` or `torus`. Speed is -180 to 180 degrees per second. Particles range from 0 to 160. Use `Motion(effect: \"flip\", key: screen)` for keyed screen transitions.\n- `Scene(width: 100, height: 100, alt: \"Triangle\") { Shape(path: \"M50 5L95 95H5Z\", fill: \"#65F6D2\") }`. Layers paint in order. Group paths in a Motion inside a Scene to animate them together. Shape accepts a vertical gradient via `end`, `stroke`, `weight` and `opacity` from 0 to 100. Use #RRGGBB or none for colors.\n- Client helpers: `ui.navigate`, `ui.back`, `ui.copy`, `ui.set_token`, `ui.clear_token`, `ui.get_token`, `ui.toast`, `ui.focus`, `ui.celebrate`, `ui.pulse`, `ui.burst`, `storage.get/set/remove`, `device.haptics.impact`, `device.camera.capture`, `device.gps.current`, `device.biometrics.authenticate`, `device.push.request_permission`.\n\nFileUpload picks one document and posts multipart data to `/_aether/upload`. The callback receives a relative server path like `/_aether/files/...`. Both handlers take String. Cancellation calls neither handler. The sample endpoint is public. Use test files up to 5 MiB.\n\n## CLI & MCP\nPrefer relative imports such as `import \"./src/models\"`. Import resolution tries the source file’s own extension first.\nFrom the project root, use `orkalio help --json` for commands, options and examples. Inspect allowed UI properties with `orkalio help ui Button --json`. Project commands take an optional `[file.oki]`. Explicit files override `orkalio.json` and the local `app.oki` fallback. Use `orkalio help build --es` for Spanish help.\n- Create and run with `orkalio new hello`, `cd hello`, `orkalio dev` for apps, `orkalio run` for console projects. One name creates a fullstack app. Choose a template with `orkalio new api catalog` or `orkalio new catalog --template api`.\n- Templates: fullstack (notes), simple (shared list), endpoint (GET /hello and a test), api (REST + SQLite), web (static), mobile (Expo), edge (Fetch handler), worker (local SQLite queue), minimal (one UI file), animation (Canvas to HTML), console (terminal), routines (bounded tasks, try `orkalio new routines demo`), package (library). Use `orkalio new --list --json` for examples and `orkalio new web demo --dry-run --json` to preview files.\n- `orkalio build` uses the optional app manifest `target` (fallback all = server, web and mobile). An explicit file skips manifest defaults. Use `--target` to override the destination. For libraries run `orkalio pkg pack`.\n- Export a single local UI page to a portable `dist/html/index.html` with `orkalio build --target html --minify`. Scripts and CSS are embedded. Use only local drawing or data URLs for images.\n- For a local UI-only page on macOS use `orkalio build --target desktop` then `bash dist/desktop/build.sh`. Services, external modules and multi-page routing require another target.\n- Offline library registry: `orkalio pkg publish utils --registry registry` and `orkalio add utils --registry registry --version 0.1.0`. Dependencies must come from the same registry and are pinned by version and integrity. Verify the entire graph with `orkalio pkg audit --locked` before building.\n- For Expo, build, then run `npm install`, `npm run typecheck` and `npm start` in `dist/mobile`. Use Expo Go for SDK 52. Set `EXPO_PUBLIC_ORKALIO_API_URL` before starting Expo for a physical device or a custom server port. Never put secrets in public variables.\n- Every check is always on: numeric narrowing (an `Int` never takes a `Float`), list and map literals of one type, and callback parameter types. Division of two numbers yields Float. Use floor, ceil or round to choose an Int deliberately. `--strict` (MCP `strict: true`) is still accepted and changes nothing.\n- Modular references: `orkalio spec --core` (language only), `--fullstack` (rules + services + DB + UI views without animation/video/CLI), `--service` (rules + services + backend APIs), or `--ui` (views + UI primitives + themes + animation). MCP `orkalio_spec` accepts `section: \"core\"|\"fullstack\"|\"service\"|\"ui\"|\"full\"` (or `core: true`). Inspect exact prop types & allowed tokens with `orkalio help ui Button --json` or MCP `orkalio_ui`.\n- Inspect with `orkalio context [--json]`, `outline --json` and `check --json`. Review diagnostics before `fix --json` or `fmt --write`, which edit files. Verify with `test --json` and `build --target all|web|server|mobile|edge|console|desktop [--minify]`.\n- Use `orkalio schema --model Note` (MCP `orkalio_schema`), `openapi`, `migrate [--from old.oki] [--dialect sqlite|postgres|mysql|mariadb|mongo] [--out path] [--json]` or `orkalio sdk --lang ts|python`.\n- Extend a project with `orkalio generate crud Product --dry-run` (also model, service, view). Run again without --dry-run to add a new file and its import. Check, test, then build with `orkalio verify --minify`.\n- For MCP clients start `orkalio mcp` in a workspace. Use orkalio_examples, orkalio_ui, orkalio_plan, orkalio_new, orkalio_generate and orkalio_verify. Pass es: true to orkalio_examples, orkalio_plan and orkalio_new for Spanish guides and localized mobile and fullstack screens. Pass dir for an existing project, file for single-file tools. Review suggested fixes before calling orkalio_fix.\n- Packages support `add <pkg> --path dir` or `--git url`, `install` and `pkg audit|pack`. Use `orkalio pkg audit --locked --json` or `orkalio_pkg_audit` with `locked: true` to check installed direct dependencies against orkalio.lock without rewriting it. Other tools include `doctor`, `bench`, `deploy` (local files), `lsp` and `mcp` (23 tools). Preview package contents without writing with `orkalio pkg pack --dry-run --json` or `orkalio_pkg_preview`.\n");
state.spec_copies = (state.spec_copies + 1); __ae_sync();
ui.toast((() => { if (state.spanish) {
return "Referencia para agentes copiada";
} else {
return "Copied the agent reference";
} })());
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
async function set_wasm_kernel(tab) {
state.wasm_kernel = tab; __ae_sync();
}
async function run_wasm_live() {
let __d_8404;
if (__ae_eq(state.wasm_kernel, "fib")) {
__d_8404 = 34;
} else if (__ae_eq(state.wasm_kernel, "sum_mod")) {
__d_8404 = 5000000;
} else {
__d_8404 = 500000;
}
const arg = __d_8404;
state.wasm_output = (await run_wasm_demo(state.wasm_kernel, arg)); __ae_sync();
return ui.toast((() => { if (state.spanish) {
return "WebAssembly ejecutado en el navegador";
} else {
return "Executed real Orkalio WASM in browser!";
} })());
}
async function load_preset(name) {
state.play_code = playground_preset(name); __ae_sync();
return ui.toast((() => { if (state.spanish) {
return `Ejemplo cargado · ${name}`;
} else {
return `Loaded preset: ${name}`;
} })());
}
async function run_play() {
state.play_running = true; __ae_sync();
const mode_lc = String(state.play_mode).toLowerCase();
{
const __m_8958 = (await DocsApi.playground(mode_lc, state.play_code));
if (__m_8958 && __m_8958._tag === "Ok") {
const res_text = __m_8958.value;
state.play_output = res_text; __ae_sync();
ui.toast((() => { if (state.spanish) {
return `Finalizó orkalio ${mode_lc}`;
} else {
return `orkalio ${mode_lc} finished!`;
} })());
}
else if (__m_8958 && __m_8958._tag === "Err") {
const err_msg = __m_8958.error;
if (state.spanish) {
state.play_output = `Ejecuta orkalio dev en la carpeta del portal y abre la dirección local.
  ${err_msg}`; __ae_sync();
} else {
state.play_output = `Run orkalio dev in the portal folder and open its local URL.
  ${err_msg}`; __ae_sync();
}
ui.toast((() => { if (state.spanish) {
return "Comprueba el servidor local";
} else {
return "Run local server for live playground";
} })());
}
else { throw new Error("Non-exhaustive match"); }
}
state.play_running = false; __ae_sync();
}
const __ae_palette: __ae_Theme = __ae_theme("docs");
const __ae_styles = __ae_palette.sheet ?? __ae_baseStyles;
const __env = { theme: __ae_palette, isCompact, focusRefs, ui };
return (
<__ae_Screen theme={__ae_palette} toastMsg={toastMsg} setToastMsg={setToastMsg}>
<View style={__ae_styles.col}>
<View style={[__ae_styles.col, { gap: 28, padding: 0 }]}>
<View style={[__ae_styles.card, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border, padding: (("sidebar" as string)) === "list" ? 0 : 18 }, (("sidebar" as string)) === "elevated" && __ae_styles.cardElevated, (("sidebar" as string)) === "item" && __ae_styles.cardItem, (("sidebar" as string)) === "list" && __ae_styles.cardList]}>
<View style={[__ae_styles.col, { gap: 14, padding: 0 }]}>
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: __ae_palette.spacing ?? 8, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("between" as string) === "between" ? "space-between" : ("between" as string) === "end" ? "flex-end" : ("between" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: 8, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("start" as string) === "between" ? "space-between" : ("start" as string) === "end" ? "flex-end" : ("start" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
{(() => { const __avName = __ae_avatarText("O"); const __avSrc = __ae_mediaUri("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20role%3D%22img%22%20aria-label%3D%22Orkalio%22%3E%0A%3Ccircle%20cx%3D%22126%22%20cy%3D%22129%22%20r%3D%22115%22%20fill%3D%22%2365F6D2%22%2F%3E%0A%3Cpath%20stroke-linejoin%3D%22round%22%20stroke%3D%22%2365F6D2%22%20stroke-width%3D%226%22%20paint-order%3D%22stroke%22%20fill%3D%22%23041431%22%20d%3D%22M46%20203C47%20178%2056%20138%2089%20106C94%2082%2084%2059%2059%2044C55%2041%2056%2038%2061%2038C86%2036%20116%2046%20138%2074C175%2058%20223%2052%20245%2065C251%2069%20253%2074%20249%2080C239%2098%20209%20119%20175%20130C132%20143%2082%20152%2059%20205C65%20213%2066%20227%2059%20243C49%20237%2042%20228%2040%20219C29%20223%2017%20221%205%20216C17%20205%2032%20201%2046%20203Z%22%2F%3E%0A%3Cpath%20fill%3D%22%23FFFDF6%22%20d%3D%22M72%20176C88%20134%20126%20128%20163%20115C181%2091%20207%2081%20246%2075C223%20104%20197%20117%20168%20126C146%20133%20101%20142%2072%20176Z%22%2F%3E%0A%3Cpath%20fill%3D%22%23FFFDF6%22%20d%3D%22M156%2089C167%2076%20190%2068%20208%2070C195%2084%20176%2094%20156%2089Z%22%2F%3E%0A%3Cpath%20fill%3D%22%23041431%22%20d%3D%22M162%20105C173%20100%20178%20108%20174%20118C162%20150%20136%20174%20112%20180C108%20181%20104%20179%20105%20173C110%20144%20140%20114%20162%20105Z%22%2F%3E%0A%3C%2Fsvg%3E%0A"); const __avParts = __avName ? __avName.split(/\s+/).filter(Boolean) : []; const __avInit = __avParts.length >= 2 ? (__avParts[0][0] + __avParts[__avParts.length - 1][0]).toUpperCase() : (__avName.slice(0, 2).toUpperCase() || "?"); const __avPx = (("md" as string)) === "lg" ? 56 : (("md" as string)) === "sm" ? 30 : 40; const __avTone = (__ae_palette.badges[("neutral" as string)] || __ae_palette.badges.accent); return __avSrc ? (<Image source={{ uri: __avSrc }} accessibilityLabel={__avName || "Avatar"} style={[__ae_styles.avatar, { width: __avPx, height: __avPx, borderRadius: __avPx / 2, borderColor: __ae_palette.border }]} />) : (<View accessibilityLabel={__avName || "Avatar"} style={[__ae_styles.avatar, { width: __avPx, height: __avPx, borderRadius: __avPx / 2, backgroundColor: __avTone.bg, borderColor: __ae_palette.border }]}><Text style={[__ae_styles.avatarText, { color: __avTone.fg, fontSize: __avPx * 0.36 }]}>{__avInit}</Text></View>); })()}
<View style={[__ae_styles.col, { gap: 0, padding: 0 }]}>
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{"Orkalio"}</Text>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (snap.spanish) {
return "Documentación · .oki";
} else {
return "Documentation · .oki";
} })()}</Text>
</View>
</View>
<View style={[__ae_styles.col, { gap: __ae_palette.spacing ?? 12, padding: 0 }, __ae_tokenStyle({ hide_on: "desktop" }, __ae_palette, isCompact)]}>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("secondary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("secondary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(() => {
state.menu_open = (!state.menu_open); __ae_sync();
})}><Text style={[__ae_styles.btnText, { color: ((false) || (("secondary" as string)) === "primary") ? __ae_palette.onAccent : (("secondary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{(() => { if (snap.menu_open) {
if (snap.spanish) {
return "Cerrar";
} else {
return "Close";
}
} else {
if (snap.spanish) {
return "Menú";
} else {
return "Menu";
}
} })()}</Text></Pressable>
</View>
</View>
<TextInput ref={(el: any) => { const id = "docs-search"; if (id) focusRefs.current[String(id)] = el; }} style={[__ae_styles.input, (true) && { flex: 1 }, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, color: __ae_palette.text }, (false) && __ae_styles.disabled]} value={String(snap.search_query)} onChangeText={(v: string) => { state.search_query = v; __ae_sync(); }} placeholder={(() => { if (snap.spanish) {
return "Buscar en la guía";
} else {
return "Search docs";
} })()} placeholderTextColor={__ae_palette.muted} accessibilityLabel={(() => { if (snap.spanish) {
return "Buscar en la documentación de Orkalio";
} else {
return "Search Orkalio documentation";
} })()} secureTextEntry={(("search" as string)) === "password"} keyboardType={(("search" as string)) === "email" ? "email-address" : (("search" as string)) === "number" ? "numeric" : (("search" as string)) === "tel" ? "phone-pad" : (("search" as string)) === "url" ? "url" : "default"} autoCapitalize={((("search" as string)) === "email" || (("search" as string)) === "password" || (("search" as string)) === "url") ? "none" : "sentences"} editable={!Boolean(false)} onSubmitEditing={undefined} />
<View style={[__ae_styles.col, { gap: 12, padding: 0 }, __ae_tokenStyle({ hide_on: (() => { if (snap.menu_open) {
return "none";
} else {
return "mobile";
} })() }, __ae_palette, isCompact)]}>
<View style={[__ae_styles.divider, { backgroundColor: __ae_palette.border }]} />
<View style={[__ae_styles.col, { gap: 4, padding: 0 }]}>
{(derived_sections()).map((sec: any, __i: number) => (
<View key={sec.id ?? __i}>
<Pressable key={String(sec.slug)} accessibilityRole="button" accessibilityState={{ selected: Boolean((__ae_eq(snap.active_slug, sec.slug) && __ae_is_empty(snap.search_query.trim()))), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, (((__ae_eq(snap.active_slug, sec.slug) && __ae_is_empty(snap.search_query.trim()))) || (("nav" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("nav" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(async () => {
return (await go(sec.slug));
})}><Text style={[__ae_styles.btnText, { color: (((__ae_eq(snap.active_slug, sec.slug) && __ae_is_empty(snap.search_query.trim()))) || (("nav" as string)) === "primary") ? __ae_palette.onAccent : (("nav" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{`${sec.num}  ${sec.title}`}</Text></Pressable>
</View>
))}
</View>
<View style={[__ae_styles.divider, { backgroundColor: __ae_palette.border }]} />
<View style={[__ae_styles.col, { gap: 8, padding: 0 }]}>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("primary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("primary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(copy_ai_spec)}><Text style={[__ae_styles.btnText, { color: ((false) || (("primary" as string)) === "primary") ? __ae_palette.onAccent : (("primary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{(() => { if (snap.spanish) {
return "Copiar guía para IA";
} else {
return "Copy agent reference";
} })()}</Text></Pressable>
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: 8, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("start" as string) === "between" ? "space-between" : ("start" as string) === "end" ? "flex-end" : ("start" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("secondary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("secondary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(async () => {
return (await go("agents"));
})}><Text style={[__ae_styles.btnText, { color: ((false) || (("secondary" as string)) === "primary") ? __ae_palette.onAccent : (("secondary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{(() => { if (snap.spanish) {
return "Guía MCP";
} else {
return "MCP guide";
} })()}</Text></Pressable>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("secondary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("secondary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(async () => {
return (await go("cli"));
})}><Text style={[__ae_styles.btnText, { color: ((false) || (("secondary" as string)) === "primary") ? __ae_palette.onAccent : (("secondary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{(() => { if (snap.spanish) {
return "Comandos";
} else {
return "Commands";
} })()}</Text></Pressable>
</View>
{(snap.spec_copies > 0) ? (
<>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (snap.spanish) {
return `Copias en esta sesión · ${snap.spec_copies}`;
} else {
return `Spec copied ${snap.spec_copies}x this session`;
} })()}</Text>
</>
) : null}
</View>
</View>
</View>
</View>
<View style={[__ae_styles.col, { gap: 20, padding: 0 }]}>
{(!__ae_is_empty(snap.search_query.trim())) ? (
<>
<View style={[__ae_styles.card, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border, padding: (("default" as string)) === "list" ? 0 : 18 }, (("default" as string)) === "elevated" && __ae_styles.cardElevated, (("default" as string)) === "item" && __ae_styles.cardItem, (("default" as string)) === "list" && __ae_styles.cardList, __ae_tokenStyle({ radius: "lg", tone: "accent" }, __ae_palette, isCompact)]}>
<View style={[__ae_styles.col, { gap: 12, padding: 0 }]}>
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: __ae_palette.spacing ?? 8, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("between" as string) === "between" ? "space-between" : ("between" as string) === "end" ? "flex-end" : ("between" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (snap.spanish) {
return `Resultados para «${snap.search_query}» (${__ae_len(derived_search_hits())})`;
} else {
return `Results for "${snap.search_query}" (${__ae_len(derived_search_hits())})`;
} })()}</Text>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("ghost" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("ghost" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(clear_search)}><Text style={[__ae_styles.btnText, { color: ((false) || (("ghost" as string)) === "primary") ? __ae_palette.onAccent : (("ghost" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{(() => { if (snap.spanish) {
return "Limpiar";
} else {
return "Clear";
} })()}</Text></Pressable>
</View>
{__ae_is_empty(derived_search_hits()) ? (
<>
<View style={[__ae_styles.empty, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border }]}>
<Text style={[__ae_styles.text, { color: __ae_palette.text, fontWeight: "700", flex: 0 }]}>{(() => { if (snap.spanish) {
return "Sin resultados";
} else {
return "No matching sections";
} })()}</Text>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (snap.spanish) {
return "Prueba con permisos, openapi, @ref, CodeBlock, orkalio_context, E0301 o SQLite.";
} else {
return "Try openapi, @ref, @cache, CodeBlock, orkalio_context, E0301 or SQLite.";
} })()}</Text>
</View>
</>
) : (
<>
<View style={[__ae_styles.col, { gap: 10, padding: 0 }]}>
{(derived_search_hits()).map((hit: any, __i: number) => (
<View key={hit.id ?? __i}>
<View key={String(hit.id)} style={[__ae_styles.card, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border, padding: (("default" as string)) === "list" ? 0 : 14 }, (("default" as string)) === "elevated" && __ae_styles.cardElevated, (("default" as string)) === "item" && __ae_styles.cardItem, (("default" as string)) === "list" && __ae_styles.cardList, __ae_tokenStyle({ radius: "md" }, __ae_palette, isCompact)]}>
<View style={[__ae_styles.col, { gap: 8, padding: 0 }]}>
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: __ae_palette.spacing ?? 8, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("between" as string) === "between" ? "space-between" : ("between" as string) === "end" ? "flex-end" : ("between" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
<View style={[__ae_styles.badge, { backgroundColor: (__ae_palette.badges[("accent" as string)] || __ae_palette.badges.neutral).bg }]}><Text style={[__ae_styles.badgeText, { color: (__ae_palette.badges[("accent" as string)] || __ae_palette.badges.neutral).fg }]}>{`${hit.num} · ${hit.title}`}</Text></View>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("secondary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("secondary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(async () => {
return (await go(hit.slug));
})}><Text style={[__ae_styles.btnText, { color: ((false) || (("secondary" as string)) === "primary") ? __ae_palette.onAccent : (("secondary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{(() => { if (snap.spanish) {
return "Abrir →";
} else {
return "Open ->";
} })()}</Text></Pressable>
</View>
<Text style={[__ae_styles.text, { color: (true) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{hit.lead}</Text>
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
<View style={[__ae_styles.col, { gap: 8, padding: 0 }]}>
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: __ae_palette.spacing ?? 8, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("between" as string) === "between" ? "space-between" : ("between" as string) === "end" ? "flex-end" : ("between" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
<View style={[__ae_styles.badge, { backgroundColor: (__ae_palette.badges[("success" as string)] || __ae_palette.badges.neutral).bg }]}><Text style={[__ae_styles.badgeText, { color: (__ae_palette.badges[("success" as string)] || __ae_palette.badges.neutral).fg }]}>{derived_current().eyebrow}</Text></View>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("secondary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("secondary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(() => {
state.spanish = (!state.spanish); __ae_sync();
})}><Text style={[__ae_styles.btnText, { color: ((false) || (("secondary" as string)) === "primary") ? __ae_palette.onAccent : (("secondary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{(() => { if (snap.spanish) {
return "English";
} else {
return "Español";
} })()}</Text></Pressable>
</View>
<Text accessible ref={(el) => { const id = "section-title"; if (id) focusRefs.current[String(id)] = el; }} accessibilityRole="header" style={[__ae_styles.heading, { color: __ae_palette.text, fontSize: __ae_palette.titleSize ?? (isCompact ? 26 : 32) }, __ae_palette === OCEAN_THEME && __ae_styles.oceanTitle]}>{derived_current().title}</Text>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{derived_current().lead}</Text>
</View>
{__ae_eq(snap.active_slug, "playground") ? (
<>
<View style={[__ae_styles.card, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border, padding: (("default" as string)) === "list" ? 0 : 20 }, (("default" as string)) === "elevated" && __ae_styles.cardElevated, (("default" as string)) === "item" && __ae_styles.cardItem, (("default" as string)) === "list" && __ae_styles.cardList, __ae_tokenStyle({ radius: "lg", tone: "accent" }, __ae_palette, isCompact)]}>
<View style={[__ae_styles.col, { gap: 14, padding: 0 }]}>
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: __ae_palette.spacing ?? 8, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("between" as string) === "between" ? "space-between" : ("between" as string) === "end" ? "flex-end" : ("between" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
<View style={[__ae_styles.col, { gap: 2, padding: 0 }]}>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (snap.spanish) {
return "WebAssembly en vivo (--target wasm · 375 B)";
} else {
return "Live Browser WebAssembly (--target wasm · 375 B)";
} })()}</Text>
<Text style={[__ae_styles.text, { color: (true) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (snap.spanish) {
return "Ejecuta un binario WebAssembly 1.0 compilado directamente por Orkalio en tu navegador (sin servidor) y compáralo con JavaScript.";
} else {
return "Execute a real WebAssembly 1.0 binary compiled directly by Orkalio right inside your browser (zero server required) and benchmark it live against JavaScript.";
} })()}</Text>
</View>
<View accessibilityRole="tablist" style={[__ae_styles.tabs, { backgroundColor: __ae_palette.surface2, borderColor: __ae_palette.border }]}>
{__ae_tabItems(["dotF64", "sum_mod", "fib"]).map((__t: any) => { const __tv = String(__t); const __sel = __tv === String(snap.wasm_kernel); return (<Pressable key={__tv} accessibilityRole="tab" accessibilityState={{ selected: __sel }} onPress={() => (set_wasm_kernel)(__tv)} style={[__ae_styles.tab, __ae_palette === OCEAN_THEME && __ae_styles.oceanTab, __sel && { backgroundColor: __ae_palette.surface }]}><Text style={[__ae_styles.tabText, { color: __sel ? (__ae_palette === OCEAN_THEME ? __ae_palette.accent : __ae_palette.text) : __ae_palette.muted }]}>{__tv}</Text></Pressable>); })}
</View>
</View>
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: __ae_palette.spacing ?? 8, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("between" as string) === "between" ? "space-between" : ("between" as string) === "end" ? "flex-end" : ("between" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("primary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("primary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(run_wasm_live)}><Text style={[__ae_styles.btnText, { color: ((false) || (("primary" as string)) === "primary") ? __ae_palette.onAccent : (("primary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{(() => { if (snap.spanish) {
return `Ejecutar WASM (${snap.wasm_kernel})`;
} else {
return `Run Real WASM (${snap.wasm_kernel})`;
} })()}</Text></Pressable>
<View style={[__ae_styles.badge, { backgroundColor: (__ae_palette.badges[("success" as string)] || __ae_palette.badges.neutral).bg }]}><Text style={[__ae_styles.badgeText, { color: (__ae_palette.badges[("success" as string)] || __ae_palette.badges.neutral).fg }]}>{"375 bytes .wasm · 0 deps · Browser Native"}</Text></View>
</View>
{(() => { const __cbCode = String((() => { if (__ae_is_empty(snap.wasm_output)) {
if (snap.spanish) {
return "// Pulsa 'Ejecutar WASM' para correr código Orkalio compilado a WebAssembly 1.0 aquí mismo.";
} else {
return "// Click 'Run Real WASM' to execute Orkalio-compiled WebAssembly 1.0 right in your browser.";
}
} else {
return snap.wasm_output;
} })()); const __cbTitle = String((() => { if (snap.spanish) {
return "Resultado en vivo (--target wasm vs JS)";
} else {
return "Live Browser Benchmark (--target wasm vs JS)";
} })()) || String("sh"); return (<View style={__ae_styles.codeBlock}><View style={__ae_styles.codeBlockHead}><Text style={__ae_styles.codeBlockTitle}>{__cbTitle}</Text>{Boolean(true) ? (<Pressable onPress={() => ui.copy(__cbCode)} style={__ae_styles.codeBlockCopy}><Text style={__ae_styles.codeBlockCopyText}>Copy</Text></Pressable>) : null}</View><ScrollView horizontal showsHorizontalScrollIndicator={false}><Text selectable style={__ae_styles.codeBlockText}>{__cbCode}</Text></ScrollView></View>); })()}
</View>
</View>
<View style={[__ae_styles.card, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border, padding: (("default" as string)) === "list" ? 0 : 20 }, (("default" as string)) === "elevated" && __ae_styles.cardElevated, (("default" as string)) === "item" && __ae_styles.cardItem, (("default" as string)) === "list" && __ae_styles.cardList, __ae_tokenStyle({ radius: "lg" }, __ae_palette, isCompact)]}>
<View style={[__ae_styles.col, { gap: 14, padding: 0 }]}>
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: __ae_palette.spacing ?? 8, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("between" as string) === "between" ? "space-between" : ("between" as string) === "end" ? "flex-end" : ("between" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
<View style={[__ae_styles.col, { gap: 2, padding: 0 }]}>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (snap.spanish) {
return "Prueba el compilador";
} else {
return "Try the compiler";
} })()}</Text>
<Text style={[__ae_styles.text, { color: (true) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (snap.spanish) {
return "Edita el ejemplo, elige un comando y ejecútalo en el servidor local. En la versión estática puedes leer y copiar el código.";
} else {
return "Edit the sample, choose a command and run it on the local docs server. Static hosting supports reading the samples only.";
} })()}</Text>
</View>
<View accessibilityRole="tablist" style={[__ae_styles.tabs, { backgroundColor: __ae_palette.surface2, borderColor: __ae_palette.border }]}>
{__ae_tabItems(["Check", "Context", "Migrate", "OpenAPI", "Bench"]).map((__t: any) => { const __tv = String(__t); const __sel = __tv === String(snap.play_mode); return (<Pressable key={__tv} accessibilityRole="tab" accessibilityState={{ selected: __sel }} onPress={() => (set_play_mode)(__tv)} style={[__ae_styles.tab, __ae_palette === OCEAN_THEME && __ae_styles.oceanTab, __sel && { backgroundColor: __ae_palette.surface }]}><Text style={[__ae_styles.tabText, { color: __sel ? (__ae_palette === OCEAN_THEME ? __ae_palette.accent : __ae_palette.text) : __ae_palette.muted }]}>{__tv}</Text></Pressable>); })}
</View>
</View>
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: 8, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("start" as string) === "between" ? "space-between" : ("start" as string) === "end" ? "flex-end" : ("start" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (snap.spanish) {
return "Ejemplos";
} else {
return "Samples";
} })()}</Text>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("secondary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("secondary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(async () => {
return (await load_preset("Task REST"));
})}><Text style={[__ae_styles.btnText, { color: ((false) || (("secondary" as string)) === "primary") ? __ae_palette.onAccent : (("secondary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{"Task REST"}</Text></Pressable>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("secondary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("secondary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(async () => {
return (await load_preset("AI Extract"));
})}><Text style={[__ae_styles.btnText, { color: ((false) || (("secondary" as string)) === "primary") ? __ae_palette.onAccent : (("secondary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{"AI Extract"}</Text></Pressable>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("secondary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("secondary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(async () => {
return (await load_preset("WebSocket Chat"));
})}><Text style={[__ae_styles.btnText, { color: ((false) || (("secondary" as string)) === "primary") ? __ae_palette.onAccent : (("secondary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{"WebSocket Chat"}</Text></Pressable>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("secondary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("secondary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(async () => {
return (await load_preset("FK + Optimistic"));
})}><Text style={[__ae_styles.btnText, { color: ((false) || (("secondary" as string)) === "primary") ? __ae_palette.onAccent : (("secondary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{"FK + Optimistic"}</Text></Pressable>
</View>
<TextInput multiline numberOfLines={Number(12) || 3} maxLength={16000} textAlignVertical="top" style={[__ae_styles.textarea, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, color: __ae_palette.text }, (false) && __ae_styles.disabled]} value={String(snap.play_code)} onChangeText={(v: string) => { state.play_code = v; __ae_sync(); }} placeholder={(() => { if (snap.spanish) {
return "Escribe código Orkalio (.oki)…";
} else {
return "Write Orkalio (.oki) code here...";
} })()} placeholderTextColor={__ae_palette.muted} accessibilityLabel={(() => { if (snap.spanish) {
return "Editor de Orkalio";
} else {
return "Orkalio playground editor";
} })()} editable={!Boolean(false)} onSubmitEditing={undefined} />
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: __ae_palette.spacing ?? 8, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("between" as string) === "between" ? "space-between" : ("between" as string) === "end" ? "flex-end" : ("between" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(snap.play_running) }} disabled={Boolean(snap.play_running)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("primary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("primary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (snap.play_running) && __ae_styles.disabled]} onPress={__ae_buttonPress(run_play)}><Text style={[__ae_styles.btnText, { color: ((false) || (("primary" as string)) === "primary") ? __ae_palette.onAccent : (("primary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{(() => { if (snap.spanish) {
return `Ejecutar orkalio ${String(snap.play_mode).toLowerCase()}`;
} else {
return `Run orkalio ${String(snap.play_mode).toLowerCase()}`;
} })()}</Text></Pressable>
{snap.play_running ? (
<>
<View style={__ae_styles.spinnerRow} accessibilityRole="progressbar"><ActivityIndicator size={(("sm" as string)) === "lg" ? "large" : "small"} color={__ae_palette.accent} />{String((() => { if (snap.spanish) {
return "Ejecutando el compilador…";
} else {
return "Running Rust compiler...";
} })()) ? <Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{String((() => { if (snap.spanish) {
return "Ejecutando el compilador…";
} else {
return "Running Rust compiler...";
} })())}</Text> : null}</View>
</>
) : (
<>
<View style={[__ae_styles.badge, { backgroundColor: (__ae_palette.badges[("accent" as string)] || __ae_palette.badges.neutral).bg }]}><Text style={[__ae_styles.badgeText, { color: (__ae_palette.badges[("accent" as string)] || __ae_palette.badges.neutral).fg }]}>{"Local · 16 KB · 3 s"}</Text></View>
</>
)}
</View>
{(() => { const __cbCode = String((() => { if (__ae_is_empty(snap.play_output)) {
if (snap.spanish) {
return "// Elige un ejemplo y ejecuta el compilador local.";
} else {
return "// Choose a sample and run the local compiler.";
}
} else {
return snap.play_output;
} })()); const __cbTitle = String((() => { if (snap.spanish) {
return `Resultado de orkalio ${String(snap.play_mode).toLowerCase()}`;
} else {
return `Compiler Output (orkalio ${String(snap.play_mode).toLowerCase()})`;
} })()) || String("sh"); return (<View style={__ae_styles.codeBlock}><View style={__ae_styles.codeBlockHead}><Text style={__ae_styles.codeBlockTitle}>{__cbTitle}</Text>{Boolean(true) ? (<Pressable onPress={() => ui.copy(__cbCode)} style={__ae_styles.codeBlockCopy}><Text style={__ae_styles.codeBlockCopyText}>Copy</Text></Pressable>) : null}</View><ScrollView horizontal showsHorizontalScrollIndicator={false}><Text selectable style={__ae_styles.codeBlockText}>{__cbCode}</Text></ScrollView></View>); })()}
</View>
</View>
</>
) : null}
{__ae_eq(snap.active_slug, "overview") ? (
<>
<View style={[__ae_styles.accordion, { borderColor: __ae_palette.border, backgroundColor: __ae_palette.surface }]}>
<Text style={[__ae_styles.accordionTitle, { color: __ae_palette.text }]}>▾ {String((() => { if (snap.spanish) {
return "¿Cómo instalo Orkalio?";
} else {
return "How do I install Orkalio?";
} })())}</Text>
<View style={__ae_styles.accordionBody}>
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{derived_current().callout}</Text>
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (snap.spanish) {
return "Desde el código fuente del compilador, con Rust y Cargo instalados, ejecuta estos comandos.";
} else {
return "From the compiler source folder, with Rust and Cargo installed, run these commands.";
} })()}</Text>
{(() => { const __cbCode = String("cargo install --path . --bin orkalio\norkalio doctor"); const __cbTitle = String("Terminal") || String("sh"); return (<View style={__ae_styles.codeBlock}><View style={__ae_styles.codeBlockHead}><Text style={__ae_styles.codeBlockTitle}>{__cbTitle}</Text>{Boolean(true) ? (<Pressable onPress={() => ui.copy(__cbCode)} style={__ae_styles.codeBlockCopy}><Text style={__ae_styles.codeBlockCopyText}>Copy</Text></Pressable>) : null}</View><ScrollView horizontal showsHorizontalScrollIndicator={false}><Text selectable style={__ae_styles.codeBlockText}>{__cbCode}</Text></ScrollView></View>); })()}
<Text style={[__ae_styles.text, { color: (true) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (snap.spanish) {
return "Si usas el ZIP, abre la carpeta descomprimida y ejecuta export PATH=\"$PWD/bin:$PATH\" en la terminal.";
} else {
return "From the unpacked ZIP folder, run export PATH=\"$PWD/bin:$PATH\" in your terminal.";
} })()}</Text>
</View>
</View>
</>
) : (
<>
<View style={[__ae_styles.banner, { backgroundColor: (("info" as string)) === "error" ? __ae_palette.badges.danger.bg : __ae_palette.badges.accent.bg, borderColor: __ae_palette.border }]}>
<Text accessibilityLiveRegion="polite" style={[__ae_styles.bannerText, { color: (("info" as string)) === "error" ? __ae_palette.badges.danger.fg : __ae_palette.badges.accent.fg }]}>{derived_current().callout}</Text>
</View>
</>
)}
{(() => { const __cbCode = String(derived_current().snippet_code); const __cbTitle = String(derived_current().snippet_title) || String(derived_current().snippet_lang); return (<View style={__ae_styles.codeBlock}><View style={__ae_styles.codeBlockHead}><Text style={__ae_styles.codeBlockTitle}>{__cbTitle}</Text>{Boolean(true) ? (<Pressable onPress={() => ui.copy(__cbCode)} style={__ae_styles.codeBlockCopy}><Text style={__ae_styles.codeBlockCopyText}>Copy</Text></Pressable>) : null}</View><ScrollView horizontal showsHorizontalScrollIndicator={false}><Text selectable style={__ae_styles.codeBlockText}>{__cbCode}</Text></ScrollView></View>); })()}
{__ae_eq(snap.active_slug, "overview") ? (
<>
<View style={[__ae_styles.accordion, { borderColor: __ae_palette.border, backgroundColor: __ae_palette.surface }]}>
<Text style={[__ae_styles.accordionTitle, { color: __ae_palette.text }]}>▾ {String((() => { if (snap.spanish) {
return "Archivos .oki e importaciones";
} else {
return "Files and imports";
} })())}</Text>
<View style={__ae_styles.accordionBody}>
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (snap.spanish) {
return "Abre app.oki en la raíz. El manifiesto orkalio.json indica el archivo de entrada y el destino de compilación. El ejemplo importa los módulos de src sin escribir la extensión.";
} else {
return "Open app.oki at the root. The manifest orkalio.json records the entry file and the target. These imports refer to .oki files under src.";
} })()}</Text>
{(() => { const __cbCode = String("import \"./src/models\"\nimport \"./src/services\"\nimport \"./src/views\""); const __cbTitle = String("app.oki") || String("oki"); return (<View style={__ae_styles.codeBlock}><View style={__ae_styles.codeBlockHead}><Text style={__ae_styles.codeBlockTitle}>{__cbTitle}</Text>{Boolean(true) ? (<Pressable onPress={() => ui.copy(__cbCode)} style={__ae_styles.codeBlockCopy}><Text style={__ae_styles.codeBlockCopyText}>Copy</Text></Pressable>) : null}</View><ScrollView horizontal showsHorizontalScrollIndicator={false}><Text selectable style={__ae_styles.codeBlockText}>{__cbCode}</Text></ScrollView></View>); })()}
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (snap.spanish) {
return "Al importar sin extensión, se busca primero la extensión del archivo actual. En proyectos mixtos usa la extensión explícita si dos archivos comparten nombre.";
} else {
return "The importing file’s extension is tried first. Use an explicit extension to distinguish modules with the same name.";
} })()}</Text>
</View>
</View>
<View style={[__ae_styles.accordion, { borderColor: __ae_palette.border, backgroundColor: __ae_palette.surface }]}>
<Text style={[__ae_styles.accordionTitle, { color: __ae_palette.text }]}>▾ {String((() => { if (snap.spanish) {
return "VS Code y Cursor";
} else {
return "VS Code and Cursor";
} })())}</Text>
<View style={__ae_styles.accordionBody}>
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (snap.spanish) {
return "Instala el VSIX desde el menú Extensiones. Si hace falta, configura orkalio.binaryPath con la ruta absoluta del compilador y recarga la ventana. Abre el proyecto en una carpeta de confianza.";
} else {
return "Install the VSIX from Extensions. If needed, set orkalio.binaryPath to the absolute compiler path and reload the editor. Open a trusted project folder.";
} })()}</Text>
<Text style={[__ae_styles.text, { color: (true) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{"Orkalio: New Project · Orkalio: Generate Module · Orkalio: Verify Project"}</Text>
</View>
</View>
<View style={[__ae_styles.accordion, { borderColor: __ae_palette.border, backgroundColor: __ae_palette.surface }]}>
<Text style={[__ae_styles.accordionTitle, { color: __ae_palette.text }]}>▾ {String((() => { if (snap.spanish) {
return "Otras plantillas para API, web, móvil y más";
} else {
return "More starters for API, web, mobile and other projects";
} })())}</Text>
<View style={__ae_styles.accordionBody}>
<__Views.StarterGuide __env={__env} spanish={snap.spanish} />
</View>
</View>
<View style={[__ae_styles.col, { gap: 10, padding: 0 }]}>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (snap.spanish) {
return "2. Prueba un cambio";
} else {
return "2. Make a change";
} })()}</Text>
{(derived_current().highlights).map((step: any, __i: number) => (
<View key={step.id ?? __i}>
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{step}</Text>
</View>
))}
</View>
<View style={[__ae_styles.col, { gap: 10, padding: 0 }]}>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (snap.spanish) {
return "3. Verifica tu app";
} else {
return "3. Check your app";
} })()}</Text>
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (snap.spanish) {
return "Detén el servidor con Ctrl+C y ejecuta estos comandos en la misma carpeta.";
} else {
return "Stop the server with Ctrl+C and run these commands in the same folder.";
} })()}</Text>
{(() => { const __cbCode = String("orkalio verify --minify"); const __cbTitle = String("Terminal") || String("sh"); return (<View style={__ae_styles.codeBlock}><View style={__ae_styles.codeBlockHead}><Text style={__ae_styles.codeBlockTitle}>{__cbTitle}</Text>{Boolean(true) ? (<Pressable onPress={() => ui.copy(__cbCode)} style={__ae_styles.codeBlockCopy}><Text style={__ae_styles.codeBlockCopyText}>Copy</Text></Pressable>) : null}</View><ScrollView horizontal showsHorizontalScrollIndicator={false}><Text selectable style={__ae_styles.codeBlockText}>{__cbCode}</Text></ScrollView></View>); })()}
<Text style={[__ae_styles.text, { color: (true) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (snap.spanish) {
return "Verás los resultados de las pruebas y los archivos compilados en dist/.";
} else {
return "Look for the test results in your terminal and the compiled files in dist/.";
} })()}</Text>
</View>
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: 10, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("start" as string) === "between" ? "space-between" : ("start" as string) === "end" ? "flex-end" : ("start" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("primary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("primary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(async () => {
return (await go("cli"));
})}><Text style={[__ae_styles.btnText, { color: ((false) || (("primary" as string)) === "primary") ? __ae_palette.onAccent : (("primary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{(() => { if (snap.spanish) {
return "Ver comandos";
} else {
return "Explore commands";
} })()}</Text></Pressable>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("secondary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("secondary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(async () => {
return (await go("playground"));
})}><Text style={[__ae_styles.btnText, { color: ((false) || (("secondary" as string)) === "primary") ? __ae_palette.onAccent : (("secondary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{(() => { if (snap.spanish) {
return "Abrir playground";
} else {
return "Open playground";
} })()}</Text></Pressable>
</View>
</>
) : (
<>
<__Views.SectionHighlights __env={__env} items={derived_current().highlights} />
</>
)}
{__ae_eq(snap.active_slug, "store") ? (
<>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (snap.spanish) {
return "4. Añade un producto en otra terminal";
} else {
return "4. Create a product in another terminal";
} })()}</Text>
{(() => { const __cbCode = String("curl -X POST http://localhost:3000/api/products -H 'Content-Type: application/json' -d '{\"name\":\"Café\"}'\ncurl http://localhost:3000/api/products"); const __cbTitle = String("HTTP") || String("sh"); return (<View style={__ae_styles.codeBlock}><View style={__ae_styles.codeBlockHead}><Text style={__ae_styles.codeBlockTitle}>{__cbTitle}</Text>{Boolean(true) ? (<Pressable onPress={() => ui.copy(__cbCode)} style={__ae_styles.codeBlockCopy}><Text style={__ae_styles.codeBlockCopyText}>Copy</Text></Pressable>) : null}</View><ScrollView horizontal showsHorizontalScrollIndicator={false}><Text selectable style={__ae_styles.codeBlockText}>{__cbCode}</Text></ScrollView></View>); })()}
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (snap.spanish) {
return "Busca Café en la lista. Para detener el servidor, vuelve a la primera terminal y pulsa Ctrl+C.";
} else {
return "Look for Café in the list. Return to the first terminal and press Ctrl+C to stop the server.";
} })()}</Text>
</>
) : null}
{__ae_eq(snap.active_slug, "api") ? (
<>
<View style={[__ae_styles.col, { gap: 10, padding: 0 }]}>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (snap.spanish) {
return "Procesa tareas en segundo plano";
} else {
return "Run a background worker";
} })()}</Text>
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (snap.spanish) {
return "Guarda un artículo y procesa su título en segundo plano. Crea la plantilla y deja el servidor en ejecución.";
} else {
return "Save an article and process its title in the background. Create the starter and leave the server running.";
} })()}</Text>
{(() => { const __cbCode = String((() => { if (snap.spanish) {
return "orkalio new worker articulos --es\ncd articulos\norkalio dev";
} else {
return "orkalio new worker articles\ncd articles\norkalio dev";
} })()); const __cbTitle = String("Terminal 1") || String("sh"); return (<View style={__ae_styles.codeBlock}><View style={__ae_styles.codeBlockHead}><Text style={__ae_styles.codeBlockTitle}>{__cbTitle}</Text>{Boolean(true) ? (<Pressable onPress={() => ui.copy(__cbCode)} style={__ae_styles.codeBlockCopy}><Text style={__ae_styles.codeBlockCopyText}>Copy</Text></Pressable>) : null}</View><ScrollView horizontal showsHorizontalScrollIndicator={false}><Text selectable style={__ae_styles.codeBlockText}>{__cbCode}</Text></ScrollView></View>); })()}
{(() => { const __cbCode = String("curl -X POST http://localhost:3000/api/articles -H 'Content-Type: application/json' -d '{\"title\":\"Hello World\"}'\ncurl http://localhost:3000/_orkalio/queues"); const __cbTitle = String("Terminal 2") || String("sh"); return (<View style={__ae_styles.codeBlock}><View style={__ae_styles.codeBlockHead}><Text style={__ae_styles.codeBlockTitle}>{__cbTitle}</Text>{Boolean(true) ? (<Pressable onPress={() => ui.copy(__cbCode)} style={__ae_styles.codeBlockCopy}><Text style={__ae_styles.codeBlockCopyText}>Copy</Text></Pressable>) : null}</View><ScrollView horizontal showsHorizontalScrollIndicator={false}><Text selectable style={__ae_styles.codeBlockText}>{__cbCode}</Text></ScrollView></View>); })()}
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (snap.spanish) {
return "Consulta GET /api/articles/:id con el ID devuelto. El slug pasará a hello-world. La cola conserva los trabajos al reiniciar si storage indica sqlite y reutilizas el mismo archivo.";
} else {
return "Use the returned ID in GET /api/articles/:id. The slug changes to hello-world. If storage is sqlite, jobs survive restarts with the same database file.";
} })()}</Text>
<Text style={[__ae_styles.text, { color: (true) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (snap.spanish) {
return "Una tarea puede llegar dos veces. Comprueba primero si el artículo ya tiene slug. @retries 2 permite dos intentos en total. Usa queue.retry(id) con el ID de una tarea agotada para reactivarla.";
} else {
return "Delivery can repeat. Check for a slug before saving. @retries 2 allows two attempts in total. Use queue.retry(id) with the ID of a dead job to replay it.";
} })()}</Text>
</View>
</>
) : null}
{__ae_eq(snap.active_slug, "ui") ? (
<>
<View style={[__ae_styles.card, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border, padding: (("default" as string)) === "list" ? 0 : 18 }, (("default" as string)) === "elevated" && __ae_styles.cardElevated, (("default" as string)) === "item" && __ae_styles.cardItem, (("default" as string)) === "list" && __ae_styles.cardList, __ae_tokenStyle({ radius: "lg" }, __ae_palette, isCompact)]}>
<View style={[__ae_styles.col, { gap: 14, padding: 0 }]}>
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: __ae_palette.spacing ?? 8, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("between" as string) === "between" ? "space-between" : ("between" as string) === "end" ? "flex-end" : ("between" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (snap.spanish) {
return "46 componentes para web y móvil";
} else {
return "46 components for web and mobile";
} })()}</Text>
<View accessibilityRole="tablist" style={[__ae_styles.tabs, { backgroundColor: __ae_palette.surface2, borderColor: __ae_palette.border }]}>
{__ae_tabItems(["Layout (8)", "Display (20)", "Controls (7)", "Motion (5)", "Canvas (6)"]).map((__t: any) => { const __tv = String(__t); const __sel = __tv === String(snap.ui_cat); return (<Pressable key={__tv} accessibilityRole="tab" accessibilityState={{ selected: __sel }} onPress={() => (set_ui_cat)(__tv)} style={[__ae_styles.tab, __ae_palette === OCEAN_THEME && __ae_styles.oceanTab, __sel && { backgroundColor: __ae_palette.surface }]}><Text style={[__ae_styles.tabText, { color: __sel ? (__ae_palette === OCEAN_THEME ? __ae_palette.accent : __ae_palette.text) : __ae_palette.muted }]}>{__tv}</Text></Pressable>); })}
</View>
</View>
{__ae_eq(snap.ui_cat, "Canvas (6)") ? (
<>
<__Views.MoonLesson __env={__env} spanish={snap.spanish} />
</>
) : null}
{__ae_eq(snap.ui_cat, "Motion (5)") ? (
<>
<__Views.NorthernLights __env={__env} spanish={snap.spanish} />
</>
) : null}
{(() => { const __cols = Array.isArray((() => { if (snap.spanish) {
return ["Componente", "Propiedades", "Comportamiento por plataforma"];
} else {
return ["Primitive(s)", "Key Props", "Cross-Platform Behavior"];
} })()) ? (() => { if (snap.spanish) {
return ["Componente", "Propiedades", "Comportamiento por plataforma"];
} else {
return ["Primitive(s)", "Key Props", "Cross-Platform Behavior"];
} })() : []; const __rows = Array.isArray(ui_catalog_rows(snap.ui_cat)) ? ui_catalog_rows(snap.ui_cat) : []; return (<View style={[__ae_styles.tableWrap, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border }]}><View style={[__ae_styles.tableHeader, { backgroundColor: __ae_palette.surface2, borderColor: __ae_palette.border }]}>{__cols.map((__c: any, __ci: number) => (<Text key={__ci} style={[__ae_styles.tableHeadCell, { color: __ae_palette.muted }]}>{String(__c)}</Text>))}</View>{__rows.length ? __rows.map((__r: any, __ri: number) => (<View key={__ri} style={[__ae_styles.tableRow, { borderColor: __ae_palette.border }]}>{(Array.isArray(__r) ? __r : []).map((__cell: any, __ci: number) => (<Text key={__ci} style={[__ae_styles.tableCell, { color: __ae_palette.text }]}>{String(__cell ?? "")}</Text>))}</View>)) : (<Text style={[__ae_styles.tableEmpty, { color: __ae_palette.muted }]}>{String("Sin registros")}</Text>)}</View>); })()}
</View>
</View>
</>
) : null}
{__ae_eq(snap.active_slug, "agents") ? (
<>
<View style={[__ae_styles.col, { gap: 10, padding: 0 }]}>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (snap.spanish) {
return "Crea una API desde tu agente";
} else {
return "Create an API from your agent";
} })()}</Text>
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (snap.spanish) {
return "Configura tu cliente para iniciar orkalio mcp por stdio en la carpeta de trabajo. Revisa el plan antes de crear cada archivo. Añade es con valor true a orkalio_plan y orkalio_new para recibir la guía del proyecto en español.";
} else {
return "Configure your client to launch orkalio mcp over stdio in your workspace. Inspect each plan before applying it. Set es to true on orkalio_plan and orkalio_new for Spanish starter guides.";
} })()}</Text>
<Text style={[__ae_styles.text, { color: (true) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (snap.spanish) {
return "El archivo llms.txt de la carpeta del portal contiene la referencia para modelos. En la terminal puedes consultarla con orkalio spec.";
} else {
return "Find the agent reference in llms.txt in the portal folder, or run orkalio spec.";
} })()}</Text>
{(() => { const __cbCode = String("[\n  { \"name\": \"orkalio_plan\", \"arguments\": { \"template\": \"api\", \"name\": \"shop\" } },\n  { \"name\": \"orkalio_new\", \"arguments\": { \"template\": \"api\", \"name\": \"shop\" } },\n  { \"name\": \"orkalio_plan\", \"arguments\": { \"dir\": \"shop\", \"kind\": \"crud\", \"name\": \"Product\" } },\n  { \"name\": \"orkalio_generate\", \"arguments\": { \"dir\": \"shop\", \"kind\": \"crud\", \"name\": \"Product\" } },\n  { \"name\": \"orkalio_verify\", \"arguments\": { \"dir\": \"shop\", \"minify\": true } }\n]"); const __cbTitle = String("MCP") || String("json"); return (<View style={__ae_styles.codeBlock}><View style={__ae_styles.codeBlockHead}><Text style={__ae_styles.codeBlockTitle}>{__cbTitle}</Text>{Boolean(true) ? (<Pressable onPress={() => ui.copy(__cbCode)} style={__ae_styles.codeBlockCopy}><Text style={__ae_styles.codeBlockCopyText}>Copy</Text></Pressable>) : null}</View><ScrollView horizontal showsHorizontalScrollIndicator={false}><Text selectable style={__ae_styles.codeBlockText}>{__cbCode}</Text></ScrollView></View>); })()}
<Text style={[__ae_styles.text, { color: (true) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (snap.spanish) {
return "Usa cada objeto como parámetros de una llamada tools/call. Verás cuatro pruebas aprobadas y el servidor en shop/dist/server.";
} else {
return "Send each object as the params of one tools/call request. Expect four tests and a server in shop/dist/server.";
} })()}</Text>
</View>
<View style={[__ae_styles.card, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border, padding: (("default" as string)) === "list" ? 0 : 18 }, (("default" as string)) === "elevated" && __ae_styles.cardElevated, (("default" as string)) === "item" && __ae_styles.cardItem, (("default" as string)) === "list" && __ae_styles.cardList, __ae_tokenStyle({ radius: "lg" }, __ae_palette, isCompact)]}>
<View style={[__ae_styles.col, { gap: 14, padding: 0 }]}>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (snap.spanish) {
return "Herramientas MCP";
} else {
return "MCP tools";
} })()}</Text>
{(() => { const __cols = Array.isArray((() => { if (snap.spanish) {
return ["Herramienta", "Función"];
} else {
return ["Tool", "Purpose"];
} })()) ? (() => { if (snap.spanish) {
return ["Herramienta", "Función"];
} else {
return ["Tool", "Purpose"];
} })() : []; const __rows = Array.isArray(all_mcp_tools().map((t) => ([t.name, t.summary]))) ? all_mcp_tools().map((t) => ([t.name, t.summary])) : []; return (<View style={[__ae_styles.tableWrap, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border }]}><View style={[__ae_styles.tableHeader, { backgroundColor: __ae_palette.surface2, borderColor: __ae_palette.border }]}>{__cols.map((__c: any, __ci: number) => (<Text key={__ci} style={[__ae_styles.tableHeadCell, { color: __ae_palette.muted }]}>{String(__c)}</Text>))}</View>{__rows.length ? __rows.map((__r: any, __ri: number) => (<View key={__ri} style={[__ae_styles.tableRow, { borderColor: __ae_palette.border }]}>{(Array.isArray(__r) ? __r : []).map((__cell: any, __ci: number) => (<Text key={__ci} style={[__ae_styles.tableCell, { color: __ae_palette.text }]}>{String(__cell ?? "")}</Text>))}</View>)) : (<Text style={[__ae_styles.tableEmpty, { color: __ae_palette.muted }]}>{String("Sin registros")}</Text>)}</View>); })()}
</View>
</View>
</>
) : null}
{__ae_eq(snap.active_slug, "cli") ? (
<>
<View style={[__ae_styles.accordion, { borderColor: __ae_palette.border, backgroundColor: __ae_palette.surface }]}>
<Text style={[__ae_styles.accordionTitle, { color: __ae_palette.text }]}>▾ {String((() => { if (snap.spanish) {
return "Agrega productos a una API";
} else {
return "Add products to an API";
} })())}</Text>
<View style={__ae_styles.accordionBody}>
{(() => { const __cbCode = String("orkalio new api shop\ncd shop\norkalio generate crud Product --dry-run\norkalio generate crud Product\norkalio verify --minify"); const __cbTitle = String("Terminal") || String("sh"); return (<View style={__ae_styles.codeBlock}><View style={__ae_styles.codeBlockHead}><Text style={__ae_styles.codeBlockTitle}>{__cbTitle}</Text>{Boolean(true) ? (<Pressable onPress={() => ui.copy(__cbCode)} style={__ae_styles.codeBlockCopy}><Text style={__ae_styles.codeBlockCopyText}>Copy</Text></Pressable>) : null}</View><ScrollView horizontal showsHorizontalScrollIndicator={false}><Text selectable style={__ae_styles.codeBlockText}>{__cbCode}</Text></ScrollView></View>); })()}
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{(() => { if (snap.spanish) {
return "Abre src/product.oki y revisa las rutas públicas antes de compartir el servidor.";
} else {
return "Inspect the public routes in src/product.oki before sharing the server.";
} })()}</Text>
</View>
</View>
<View style={[__ae_styles.accordion, { borderColor: __ae_palette.border, backgroundColor: __ae_palette.surface }]}>
<Text style={[__ae_styles.accordionTitle, { color: __ae_palette.text }]}>▾ {String((() => { if (snap.spanish) {
return "Crear un proyecto con orkalio new";
} else {
return "Start a project with orkalio new";
} })())}</Text>
<View style={__ae_styles.accordionBody}>
<__Views.StarterGuide __env={__env} spanish={snap.spanish} />
</View>
</View>
<View style={[__ae_styles.card, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border, padding: (("default" as string)) === "list" ? 0 : 18 }, (("default" as string)) === "elevated" && __ae_styles.cardElevated, (("default" as string)) === "item" && __ae_styles.cardItem, (("default" as string)) === "list" && __ae_styles.cardList, __ae_tokenStyle({ radius: "lg" }, __ae_palette, isCompact)]}>
<View style={[__ae_styles.col, { gap: 14, padding: 0 }]}>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (snap.spanish) {
return "Ejemplos de comandos";
} else {
return "Command examples";
} })()}</Text>
{(() => { const __cols = Array.isArray((() => { if (snap.spanish) {
return ["Comando", "Ejemplo", "Función"];
} else {
return ["Command", "Example", "Purpose"];
} })()) ? (() => { if (snap.spanish) {
return ["Comando", "Ejemplo", "Función"];
} else {
return ["Command", "Example", "Purpose"];
} })() : []; const __rows = Array.isArray(all_cli_commands(snap.spanish).map((c) => ([c.cmd, c.example, c.summary]))) ? all_cli_commands(snap.spanish).map((c) => ([c.cmd, c.example, c.summary])) : []; return (<View style={[__ae_styles.tableWrap, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border }]}><View style={[__ae_styles.tableHeader, { backgroundColor: __ae_palette.surface2, borderColor: __ae_palette.border }]}>{__cols.map((__c: any, __ci: number) => (<Text key={__ci} style={[__ae_styles.tableHeadCell, { color: __ae_palette.muted }]}>{String(__c)}</Text>))}</View>{__rows.length ? __rows.map((__r: any, __ri: number) => (<View key={__ri} style={[__ae_styles.tableRow, { borderColor: __ae_palette.border }]}>{(Array.isArray(__r) ? __r : []).map((__cell: any, __ci: number) => (<Text key={__ci} style={[__ae_styles.tableCell, { color: __ae_palette.text }]}>{String(__cell ?? "")}</Text>))}</View>)) : (<Text style={[__ae_styles.tableEmpty, { color: __ae_palette.muted }]}>{String("Sin registros")}</Text>)}</View>); })()}
</View>
</View>
<View style={[__ae_styles.card, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border, padding: (("default" as string)) === "list" ? 0 : 18 }, (("default" as string)) === "elevated" && __ae_styles.cardElevated, (("default" as string)) === "item" && __ae_styles.cardItem, (("default" as string)) === "list" && __ae_styles.cardList, __ae_tokenStyle({ radius: "lg" }, __ae_palette, isCompact)]}>
<View style={[__ae_styles.col, { gap: 14, padding: 0 }]}>
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: __ae_palette.spacing ?? 8, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("between" as string) === "between" ? "space-between" : ("between" as string) === "end" ? "flex-end" : ("between" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (snap.spanish) {
return "Códigos de diagnóstico";
} else {
return "Diagnostic codes";
} })()}</Text>
<TextInput style={[__ae_styles.input, (false) && { flex: 1 }, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, color: __ae_palette.text }, (false) && __ae_styles.disabled]} value={String(snap.err_filter)} onChangeText={(v: string) => { state.err_filter = v; __ae_sync(); }} placeholder={(() => { if (snap.spanish) {
return "Filtra por E0301, FK, match…";
} else {
return "Filter error code (e.g. E0301, FK, match)...";
} })()} placeholderTextColor={__ae_palette.muted} accessibilityLabel={undefined} secureTextEntry={(("search" as string)) === "password"} keyboardType={(("search" as string)) === "email" ? "email-address" : (("search" as string)) === "number" ? "numeric" : (("search" as string)) === "tel" ? "phone-pad" : (("search" as string)) === "url" ? "url" : "default"} autoCapitalize={((("search" as string)) === "email" || (("search" as string)) === "password" || (("search" as string)) === "url") ? "none" : "sentences"} editable={!Boolean(false)} onSubmitEditing={undefined} />
</View>
{(() => { const __cols = Array.isArray((() => { if (snap.spanish) {
return ["Códigos", "Categoría", "Comprobaciones del compilador"];
} else {
return ["Code Range", "Category", "Compile-Time Checks"];
} })()) ? (() => { if (snap.spanish) {
return ["Códigos", "Categoría", "Comprobaciones del compilador"];
} else {
return ["Code Range", "Category", "Compile-Time Checks"];
} })() : []; const __rows = Array.isArray(derived_filtered_errs().map((e) => ([e.range, e.category, e.details]))) ? derived_filtered_errs().map((e) => ([e.range, e.category, e.details])) : []; return (<View style={[__ae_styles.tableWrap, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border }]}><View style={[__ae_styles.tableHeader, { backgroundColor: __ae_palette.surface2, borderColor: __ae_palette.border }]}>{__cols.map((__c: any, __ci: number) => (<Text key={__ci} style={[__ae_styles.tableHeadCell, { color: __ae_palette.muted }]}>{String(__c)}</Text>))}</View>{__rows.length ? __rows.map((__r: any, __ri: number) => (<View key={__ri} style={[__ae_styles.tableRow, { borderColor: __ae_palette.border }]}>{(Array.isArray(__r) ? __r : []).map((__cell: any, __ci: number) => (<Text key={__ci} style={[__ae_styles.tableCell, { color: __ae_palette.text }]}>{String(__cell ?? "")}</Text>))}</View>)) : (<Text style={[__ae_styles.tableEmpty, { color: __ae_palette.muted }]}>{String((() => { if (snap.spanish) {
return "Ningún código coincide con el filtro.";
} else {
return "No error codes matched your filter.";
} })())}</Text>)}</View>); })()}
</View>
</View>
</>
) : null}
{__ae_eq(snap.active_slug, "releases") ? (
<>
<View style={[__ae_styles.accordion, { borderColor: __ae_palette.border, backgroundColor: __ae_palette.surface }]}>
<Text style={[__ae_styles.accordionTitle, { color: __ae_palette.text }]}>▾ {String((() => { if (snap.spanish) {
return "Mediciones de versiones anteriores";
} else {
return "Historical build measurements";
} })())}</Text>
<View style={__ae_styles.accordionBody}>
<__Views.BenchmarkPanel __env={__env} spanish={snap.spanish} />
</View>
</View>
<View style={[__ae_styles.col, { gap: 12, padding: 0 }]}>
{(all_releases()).map((rel: any, __i: number) => (
<View key={rel.id ?? __i}>
<View key={String(rel.id)} style={[__ae_styles.card, { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.border, padding: (("default" as string)) === "list" ? 0 : 16 }, (("default" as string)) === "elevated" && __ae_styles.cardElevated, (("default" as string)) === "item" && __ae_styles.cardItem, (("default" as string)) === "list" && __ae_styles.cardList, __ae_tokenStyle({ radius: "md" }, __ae_palette, isCompact)]}>
<View style={[__ae_styles.col, { gap: 8, padding: 0 }]}>
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: 8, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("start" as string) === "between" ? "space-between" : ("start" as string) === "end" ? "flex-end" : ("start" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
<View style={[__ae_styles.badge, { backgroundColor: (__ae_palette.badges[(rel.tone as string)] || __ae_palette.badges.neutral).bg }]}><Text style={[__ae_styles.badgeText, { color: (__ae_palette.badges[(rel.tone as string)] || __ae_palette.badges.neutral).fg }]}>{rel.version}</Text></View>
<Text style={[__ae_styles.text, { color: (false) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{rel.title}</Text>
</View>
<Text style={[__ae_styles.text, { color: (true) ? __ae_palette.muted : __ae_palette.text }, (false) && __ae_styles.strike]}>{rel.summary}</Text>
</View>
</View>
</View>
))}
</View>
</>
) : null}
<View style={[__ae_styles.divider, { backgroundColor: __ae_palette.border }]} />
<View style={[isCompact && (("wrap" as string)) === "stack" ? __ae_styles.col : __ae_styles.row, { gap: __ae_palette.spacing ?? 8, alignItems: (("center" as string) === "start" ? "flex-start" : ("center" as string) === "end" ? "flex-end" : ("center" as string) === "stretch" ? "stretch" : "center"), justifyContent: (("between" as string) === "between" ? "space-between" : ("between" as string) === "end" ? "flex-end" : ("between" as string) === "center" ? "center" : "flex-start"), flexWrap: (("wrap" as string)) === "keep" ? "nowrap" : "wrap" }]}>
{(derived_cur_idx() > 0) ? (
<>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("secondary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("secondary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(go_prev)}><Text style={[__ae_styles.btnText, { color: ((false) || (("secondary" as string)) === "primary") ? __ae_palette.onAccent : (("secondary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{`<- ${derived_sections()[(derived_cur_idx() - 1)].title}`}</Text></Pressable>
</>
) : (
<>
<Text style={[__ae_styles.subheading, { color: __ae_palette.muted }, __ae_palette === OCEAN_THEME && __ae_styles.oceanSubtitle]}>{(() => { if (snap.spanish) {
return "Orkalio · Versión de desarrollo";
} else {
return "Orkalio Docs · Development build";
} })()}</Text>
</>
)}
{((derived_cur_idx() + 1) < __ae_len(derived_sections())) ? (
<>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("primary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("primary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(go_next)}><Text style={[__ae_styles.btnText, { color: ((false) || (("primary" as string)) === "primary") ? __ae_palette.onAccent : (("primary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{`${derived_sections()[(derived_cur_idx() + 1)].title} ->`}</Text></Pressable>
</>
) : (
<>
<Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(false), disabled: Boolean(false) }} disabled={Boolean(false)} style={[__ae_styles.btn, __ae_palette === OCEAN_THEME && __ae_styles.oceanPill, ((false) || (("primary" as string)) === "primary") ? { backgroundColor: __ae_palette.accent } : (("primary" as string)) === "secondary" ? { backgroundColor: __ae_palette.surface, borderColor: __ae_palette.borderStrong, borderWidth: 1 } : { backgroundColor: "transparent" }, (false) && __ae_styles.disabled]} onPress={__ae_buttonPress(async () => {
return (await go("overview"));
})}><Text style={[__ae_styles.btnText, { color: ((false) || (("primary" as string)) === "primary") ? __ae_palette.onAccent : (("primary" as string)) === "danger" ? __ae_palette.danger : __ae_palette.text }]}>{(() => { if (snap.spanish) {
return "Volver al inicio";
} else {
return "Back to the start";
} })()}</Text></Pressable>
</>
)}
</View>
</View>
</View>
</View>
</__ae_Screen>
);
}
const FOCUS_THEME = {
onAccent: "#FFFFFF",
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
onAccent: "#FFFFFF",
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
const OCEAN_THEME = {
...DARK_THEME, bg: "#081526", surface: "#193B50", surface2: "#0F2338",
border: "#233B50", text: "#F2FAFF", muted: "#A6BBD0", accent: "#76EAD1",
onAccent: "#082135", accentSoft: "#193B50"
};
function __ae_sheet(t?: __ae_Tokens) {
const family = __ae_family(t?.font);
const type = family ? { fontFamily: family } : {};
return StyleSheet.create({
oceanScroll: { flexGrow: 1, justifyContent: "center", alignSelf: "center", width: "100%", maxWidth: 672 },
oceanTitle: { ...type, fontSize: 36, letterSpacing: -1.4, fontWeight: "800" },
oceanSubtitle: { ...type, fontSize: 11, fontWeight: "700", color: "#76EAD1" },
oceanPill: { borderRadius: 30, paddingHorizontal: 18 },
oceanTab: { flex: 1, alignItems: "center", justifyContent: "center", minHeight: 42, borderRadius: 12 },
page: { flex: 1 },
scroll: { padding: 20, gap: 14 },
col: { flexDirection: "column", gap: t?.spacing ?? 12 },
row: { flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" },
card: { borderWidth: 1, borderRadius: t?.radius ?? 12, padding: 14 },
cardElevated: { shadowColor: "#172721", shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
cardList: { overflow: "hidden" },
cardItem: { borderWidth: 0, borderBottomWidth: 1, borderRadius: 0 },
dot: { width: 8, height: 8, borderRadius: 999 },
heading: { ...type, fontSize: 28, fontWeight: "700" },
subheading: { ...type, fontSize: 13 },
text: { ...type, fontSize: t?.fontSize ?? 16, flex: 1 },
strike: { textDecorationLine: "line-through" },
badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
badgeText: { ...type, fontSize: 13, fontWeight: "600" },
stat: { flex: 1, borderWidth: 1, borderRadius: t?.radius ?? 12, padding: 12 },
statValue: { ...type, fontSize: 22, fontWeight: "700" },
statLabel: { ...type, fontSize: 13 },
progressTrack: { height: 8, borderRadius: 999, overflow: "hidden", width: "100%" },
progressFill: { height: 8, borderRadius: 999 },
empty: { padding: 24, alignItems: "center", borderWidth: 1, borderRadius: t?.radius ?? 12, gap: 6 },
divider: { height: 1, width: "100%" },
input: { ...type, minHeight: 44, borderWidth: 1, borderRadius: t?.radius ?? 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: t?.fontSize ?? 15 },
selectBtn: { minHeight: 44, borderWidth: 1, borderRadius: t?.radius ?? 10, paddingHorizontal: 12, justifyContent: "center" },
selectText: { ...type, fontSize: t?.fontSize ?? 14, fontWeight: "500" },
btn: { minHeight: 44, borderRadius: t?.radius ?? 10, paddingHorizontal: 14, justifyContent: "center", alignItems: "center" },
btnText: { ...type, fontWeight: "600", fontSize: 14 },
image: { width: "100%", borderRadius: t?.radius ?? 10 },
price: { ...type, fontWeight: "700" },
disabled: { opacity: 0.5 },
banner: { borderWidth: 1, borderRadius: t?.radius ?? 12, padding: 12, gap: 8 },
bannerText: { ...type, fontSize: 14, fontWeight: "500" },
modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", padding: 24 },
modalSheet: { borderWidth: 1, borderRadius: t?.radius ?? 14, padding: 16, gap: 8 },
modalTitle: { ...type, fontSize: 15, fontWeight: "700", marginBottom: 4 },
modalOption: { minHeight: 44, borderRadius: 10, paddingHorizontal: 12, justifyContent: "center" },
modalOptionText: { ...type, fontSize: 15, fontWeight: "500" },
modalCloseBtn: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
specRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 8, borderBottomWidth: 1, gap: 10 },
specLabel: { ...type, fontSize: 12, fontWeight: "600", textTransform: "uppercase" },
specValue: { ...type, fontSize: 14, fontWeight: "600", flexShrink: 1, textAlign: "right" },
splashOverlay: { flex: 1, backgroundColor: "#0D1915", justifyContent: "center", alignItems: "center", padding: 28, gap: 12 },
splashMark: { ...type, fontSize: 36, color: "#6EE7B7" },
splashBadge: { ...type, fontSize: 11, fontWeight: "700", letterSpacing: 1.5, color: "#A7F3D0", textTransform: "uppercase" },
splashTitle: { ...type, fontSize: 32, fontWeight: "700", color: "#F8FAF7", textAlign: "center" },
splashSub: { ...type, fontSize: 15, color: "rgba(245,246,241,0.75)", textAlign: "center" },
link: { minHeight: 44, justifyContent: "center", paddingVertical: 4 },
linkBtn: { minHeight: 40, borderWidth: 1, borderRadius: t?.radius ?? 10, paddingHorizontal: 14, justifyContent: "center", alignItems: "center" },
linkText: { ...type, fontSize: 14, fontWeight: "600" },
textarea: { ...type, minHeight: 88, borderWidth: 1, borderRadius: t?.radius ?? 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: t?.fontSize ?? 15 },
spinnerRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6 },
toastBanner: { position: "absolute", left: 20, right: 20, bottom: 24, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
toastText: { ...type, fontSize: 14, fontWeight: "600", textAlign: "center" },
tabs: { flexDirection: "row", flexWrap: "wrap", gap: 4, padding: 4, borderRadius: 12, borderWidth: 1 },
tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 9 },
tabText: { ...type, fontSize: 14, fontWeight: "600" },
avatar: { alignItems: "center", justifyContent: "center", borderWidth: 1, overflow: "hidden" },
avatarText: { fontWeight: "700" },
tableWrap: { borderWidth: 1, borderRadius: 12, overflow: "hidden", width: "100%" },
tableHeader: { flexDirection: "row", borderBottomWidth: 1, paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
tableHeadCell: { ...type, flex: 1, fontSize: 11, fontWeight: "700", textTransform: "uppercase" },
tableRow: { flexDirection: "row", borderBottomWidth: 1, paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
tableCell: { ...type, flex: 1, fontSize: 14 },
tableEmpty: { ...type, padding: 20, textAlign: "center", fontSize: 14 },
codeBlock: { backgroundColor: "#060912", borderRadius: 12, borderWidth: 1, borderColor: "#1E293B", overflow: "hidden", width: "100%" },
codeBlockHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingVertical: 8, backgroundColor: "#0F172A", borderBottomWidth: 1, borderBottomColor: "#1E293B" },
codeBlockTitle: { ...type, fontSize: 12, fontWeight: "600", color: "#94A3B8" },
codeBlockCopy: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: "rgba(99,102,241,0.2)" },
codeBlockCopyText: { ...type, fontSize: 11, fontWeight: "700", color: "#C7D2FE" },
codeBlockText: { padding: 14, fontFamily: "Menlo", fontSize: 12.5, lineHeight: 20, color: "#E2E8F0" },
fileUpload: { paddingVertical: 11, paddingHorizontal: 14, borderRadius: t?.radius ?? 10, borderWidth: 1.5, borderStyle: "dashed", borderColor: t?.accent ?? "#6366F1", backgroundColor: t?.surface ?? "rgba(99,102,241,0.12)", alignItems: "center" },
fileUploadText: { ...type, fontSize: 13.5, fontWeight: "700", color: t?.accent ?? "#6366F1" },
chartBox: { borderRadius: t?.radius ?? 12, borderWidth: 1, padding: 14, gap: 10, width: "100%" },
chartTitle: { ...type, fontSize: 13.5, fontWeight: "700" },
chartBars: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-around", height: 120, gap: 8 },
chartCol: { flex: 1, alignItems: "center", gap: 4 },
chartBar: { width: "68%", borderRadius: 5 },
chartVal: { ...type, fontSize: 10 },
chartLbl: { ...type, fontSize: 10.5 },
accordion: { borderRadius: t?.radius ?? 10, borderWidth: 1, padding: 12, gap: 8, width: "100%" },
accordionTitle: { ...type, fontSize: 14, fontWeight: "700" },
accordionBody: { gap: 8 },
});
}
const __ae_baseStyles = __ae_sheet();
type __ae_Tokens = {
bg: string; surface: string; surface2: string; text: string; muted: string;
accent: string; onAccent: string; border: string; borderStrong: string; dark: boolean;
font: string; fontSize: number; titleSize: number; radius: number; spacing: number;
motion: { effect?: string; duration?: number };
};
function __ae_family(name?: string) {
if (!name || name === "system") return undefined;
if (name === "serif") return Platform.OS === "ios" ? "Georgia" : "serif";
if (name === "mono") return Platform.OS === "ios" ? "Menlo" : "monospace";
return name;
}
type __ae_Theme = typeof DARK_THEME & Partial<__ae_Tokens> & { sheet?: typeof __ae_baseStyles };
function __ae_design(values: __ae_Tokens): __ae_Theme {
const base = values.dark ? DARK_THEME : FOCUS_THEME;
const accent = { bg: values.accent, fg: values.onAccent };
return {
...base, ...values, sheet: __ae_sheet(values),
accentSoft: values.surface2,
badges: { ...base.badges, accent, neutral: { bg: values.surface2, fg: values.muted } },
};
}
function __ae_theme(name: string): __ae_Theme {
if (name === "ocean") return OCEAN_THEME;
if (name === "focus" || name === "store") return FOCUS_THEME;
return __ae_themes.get(name) ?? DARK_THEME;
}
function __ae_Screen({ theme, toastMsg, setToastMsg, children }: React.PropsWithChildren<{
theme: __ae_Theme; toastMsg: string; setToastMsg: (message: string) => void;
}>) {
const styles = theme.sheet ?? __ae_baseStyles;
const dark = theme.dark ?? (theme !== FOCUS_THEME);
return (
<SafeAreaProvider initialMetrics={initialWindowMetrics}>
<SafeAreaView style={[styles.page, { backgroundColor: theme.bg }]}>
<NativeStatusBar backgroundColor={theme.bg} barStyle={dark ? "light-content" : "dark-content"} />
<ScrollView contentContainerStyle={[styles.scroll, theme === OCEAN_THEME && styles.oceanScroll]}
automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled">
{children}
</ScrollView>
{toastMsg ? <Pressable accessibilityRole="alert" onPress={() => setToastMsg("")}
style={[styles.toastBanner, { backgroundColor: theme.text }]}>
<Text style={[styles.toastText, { color: theme.bg }]}>{toastMsg}</Text>
</Pressable> : null}
</SafeAreaView>
</SafeAreaProvider>
);
}
const __ae_themes = new Map<string, __ae_Theme>([
]);
