// test_bridge.js
// This imports the WebAssembly bindings that wasm-pack just built for us
const { TinyColor } = require('./pkg/tinycolor.js');

console.log("🚀 Loading Rust WebAssembly Module...");

// Call our Rust constructor
let color = new TinyColor("red");

console.log("Original Color:");
console.log("  Hex:", color.toHexString());
console.log("  RGB:", color.toRgbString());

console.log("\nApplying Rust Math (Darken by 20%)...");
color.darken(20.0);

console.log("New Color:");
console.log("  Hex:", color.toHexString());

console.log("\n✅ If you see #990000 above, the Rust-JS bridge is fully operational!");