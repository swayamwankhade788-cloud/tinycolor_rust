const { execSync } = require('child_process');
// We use the original tinycolor2 npm package as the absolute source of truth
const tinycolor = require('tinycolor2'); 

// Point to the optimized release binary for speed
const BINARY_PATH = "../target/release/tinycolor";

// --- RANDOM INPUT GENERATORS ---
function randomHex() {
    let hex = Math.floor(Math.random()*16777215).toString(16);
    return (Math.random() > 0.5 ? '#' : '') + hex.padStart(6, '0');
}
function randomRgb() {
    return `rgb(${Math.random()*400}, ${Math.random()*400}, ${Math.random()*400})`;
}
function randomHsl() {
    return `hsl(${Math.random()*500}, ${Math.random()*150}%, ${Math.random()*150}%)`;
}
function randomGarbage() {
    return Math.random().toString(36).substring(2, 15) + "!@#$%^&*()";
}

const generators = [randomHex, randomRgb, randomHsl, randomGarbage];

console.log("=========================================");
console.log("🚀 STARTING DIFFERENTIAL FUZZING SESSION");
console.log("=========================================\n");

let matches = 0;
let mismatches = 0;
const ITERATIONS = 5000;

for (let i = 0; i < ITERATIONS; i++) {
    // Pick a random generator and create an input
    let input = generators[Math.floor(Math.random() * generators.length)]();
    
    // 1. Get Original JS Output
    let jsColor = tinycolor(input);
    // If JS says it's invalid, our expected state is "invalid"
    let jsOut = jsColor.isValid() ? jsColor.toHexString() : "invalid";

    // 2. Get Native Rust Binary Output
    let rsOut;
    try {
        // Run the Rust CLI. We ignore stderr to keep logs clean.
        rsOut = execSync(`${BINARY_PATH} convert "${input}"`, { stdio: ['pipe', 'pipe', 'ignore'] }).toString().trim();
    } catch (e) {
        // If Rust exits with code 1 (error), we mark it as invalid
        rsOut = "invalid";
    }

    // 3. Compare Behavior
    if (jsOut === rsOut) {
        matches++;
        // Print a sample every 500 iterations to show progress
        if (i % 500 === 0) console.log(`[PASS] Input: "${input}" | JS: ${jsOut} == RS: ${rsOut}`);
    } else {
        console.log(`\n❌ [MISMATCH] Input: "${input}"`);
        console.log(`   JS Expected : ${jsOut}`);
        console.log(`   Rust Actual : ${rsOut}`);
        mismatches++;
    }
}

console.log("\n=========================================");
console.log("🏁 DIFFERENTIAL FUZZING COMPLETE");
console.log(`Total Inputs Tested : ${ITERATIONS}`);
console.log(`Behavioral Matches  : ${matches}`);
console.log(`Behavioral Failures : ${mismatches}`);
console.log("=========================================");

if (mismatches > 0) process.exit(1);