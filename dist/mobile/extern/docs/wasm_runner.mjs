// Browser & Node live WebAssembly runner powered by real Orkalio `--target wasm` output.
// Compiled directly from `docs/wasm_kernels.oki` (375 bytes binary .wasm, 0 dependencies).

const WASM_B64 =
  "AGFzbQEAAAABHgVgAX4BfmABfgF+YAJ/fwF8YAN/f38BfGACf38BfgMGBQABAgMEBQMBABAHRwYGbWVtb3J5AgADZmliAAAHc3VtX21vZAABDF9fYWVfc3VtX2Y2NAACDF9fYWVfZG90X2Y2NAADDF9fYWVfc3VtX2k2NAAECvYBBR8AIABCAVcEQCAADwsgAEIBfRAAIABCAn0QAHwPQgALOwIBfgF+QgAhAUIAIQICQANAIAIgAFNFDQEgASACQgd+fEKHlOvcA4EhASACQgF8IQIMAAsLIAEPQgALLgIBfwF8AkADQCACIAFODQEgAyAAIAJBA3RqKwMAoCEDIAJBAWohAgwACwsgAws6AgF/AXwCQANAIAMgAk4NASAEIAAgA0EDdGorAwAgASADQQN0aisDAKKgIQQgA0EBaiEDDAALCyAECy4CAX8BfgJAA0AgAiABTg0BIAMgACACQQN0aikDAHwhAyACQQFqIQIMAAsLIAML";

let cachedInstance = null;

function decodeBase64(b64) {
  if (typeof atob === "function") {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  return new Uint8Array(Buffer.from(b64, "base64"));
}

function getWasm() {
  if (!cachedInstance) {
    const bytes = decodeBase64(WASM_B64);
    const mod = new WebAssembly.Module(bytes);
    const inst = new WebAssembly.Instance(mod, {});
    cachedInstance = { raw: inst.exports, byteLength: bytes.byteLength };
  }
  return cachedInstance;
}

function nowMs() {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function jsFib(n) {
  if (n <= 1) return n;
  return jsFib(n - 1) + jsFib(n - 2);
}

function jsSumMod(n) {
  let acc = 0;
  for (let i = 0; i < n; i++) {
    acc = (acc + i * 7) % 1000000007;
  }
  return acc;
}

export function run_wasm_demo(kernel, arg) {
  const { raw, byteLength } = getWasm();
  const n = Math.max(1, Math.trunc(Number(arg) || 1));

  if (kernel === "fib") {
    const k = Math.min(n, 38);
    const t0 = nowMs();
    const wRes = Number(raw.fib(BigInt(k)));
    const wMs = nowMs() - t0;

    const t1 = nowMs();
    const jRes = jsFib(k);
    const jMs = nowMs() - t1;
    const ratio = wMs > 0.001 ? (jMs / wMs).toFixed(2) : "∞";
    return [
      `// Orkalio --target wasm live execution (${byteLength} bytes .wasm, 0 dependencies)`,
      `kernel:     fib(${k})`,
      `wasm out:   ${wRes}   (${wMs.toFixed(2)} ms)`,
      `js out:     ${jRes}   (${jMs.toFixed(2)} ms)`,
      `speedup:    ${ratio}x vs JavaScript (exact match: ${wRes === jRes})`,
    ].join("\n");
  }

  if (kernel === "sum_mod") {
    const iters = Math.min(n, 20000000);
    const t0 = nowMs();
    const wRes = Number(raw.sum_mod(BigInt(iters)));
    const wMs = nowMs() - t0;

    const t1 = nowMs();
    const jRes = jsSumMod(iters);
    const jMs = nowMs() - t1;
    const ratio = wMs > 0.001 ? (jMs / wMs).toFixed(2) : "∞";
    return [
      `// Orkalio --target wasm live execution (${byteLength} bytes .wasm, 0 dependencies)`,
      `kernel:     sum_mod(${iters.toLocaleString()})`,
      `wasm out:   ${wRes}   (${wMs.toFixed(2)} ms)`,
      `js out:     ${jRes}   (${jMs.toFixed(2)} ms)`,
      `speedup:    ${ratio}x vs JavaScript (exact match: ${wRes === jRes})`,
    ].join("\n");
  }

  // Zero-copy linear-memory Float64 dot product kernel (__ae_dot_f64)
  const len = Math.min(n, 1000000);
  const mem = raw.memory;
  const needed = len * 16;
  if (mem.buffer.byteLength < needed) {
    mem.grow(Math.ceil((needed - mem.buffer.byteLength) / 65536));
  }
  const a = new Float64Array(mem.buffer, 0, len);
  const b = new Float64Array(mem.buffer, len * 8, len);
  for (let i = 0; i < len; i++) {
    a[i] = (i % 97) * 0.25 + 1.0;
    b[i] = ((i * 3) % 89) * 0.125 + 0.5;
  }

  const t0 = nowMs();
  const wRes = raw.__ae_dot_f64(0, len * 8, len);
  const wMs = nowMs() - t0;

  const t1 = nowMs();
  let jRes = 0.0;
  for (let i = 0; i < len; i++) jRes += a[i] * b[i];
  const jMs = nowMs() - t1;
  const ratio = wMs > 0.001 ? (jMs / wMs).toFixed(2) : "∞";
  return [
    `// Orkalio --target wasm zero-copy linear-memory kernel (${byteLength} bytes .wasm)`,
    `kernel:     dotF64(${len.toLocaleString()} Float64 elements)`,
    `wasm out:   ${wRes.toFixed(2)}   (${wMs.toFixed(2)} ms)`,
    `js out:     ${jRes.toFixed(2)}   (${jMs.toFixed(2)} ms)`,
    `speedup:    ${ratio}x vs JavaScript (exact match: ${Math.abs(wRes - jRes) < 1e-3})`,
  ].join("\n");
}
