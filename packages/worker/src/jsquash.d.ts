import '@jsquash/webp/decode.js';

// jSquash accepts a compiled Wasm module at runtime. Its declaration omits this overload.
declare module '@jsquash/webp/decode.js' {
  export function init(module: WebAssembly.Module): Promise<void>;
}
