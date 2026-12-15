// Real Onza compute kernels compiled directly to WebAssembly 1.0 (`--target wasm`).
// Zero LLVM, zero Emscripten, zero external crates.

fn fib(n: Int) -> Int {
  if n <= 1 {
    return n
  }
  return fib(n - 1) + fib(n - 2)
}

fn sum_mod(n: Int) -> Int {
  let mut acc: Int = 0
  let mut i: Int = 0
  while i < n {
    acc = (acc + i * 7) % 1000000007
    i = i + 1
  }
  return acc
}
