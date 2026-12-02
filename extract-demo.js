const fs = require("fs");

const files = [
  "index.html",
  "../index.html",
];

let html = null;
let usedPath = null;
for (const f of files) {
  if (fs.existsSync(f)) {
    html = fs.readFileSync(f, "utf8");
    usedPath = f;
    break;
  }
}

if (!html) {
  console.error("No se encontró DD644_Sistema_de_evaluacion.html");
  process.exit(1);
}
console.log("HTML encontrado en:", usedPath);

// Prueba varios patrones (single, double, backtick, sin punto y coma al final)
const patterns = [
  /DEMO_CSV\s*=\s*'([\s\S]*?)';\s*(?:const|\/\*|\n\s*\/\*)/,
  /DEMO_CSV\s*=\s*'([\s\S]*?)';/,
  /DEMO_CSV\s*=\s*"([\s\S]*?)";/,
  /DEMO_CSV\s*=\s*`([\s\S]*?)`;/,
  /DEMO_CSV\s*=\s*'([\s\S]*)'/, // greedy
  /DEMO_CSV\s*=\s*"([\s\S]*)"/, // greedy
];

let csv = null;
let matchedPattern = null;
for (const p of patterns) {
  const m = html.match(p);
  if (m) {
    try {
      csv = eval("'" + m[1].replace(/'/g, "\\'") + "'");
      matchedPattern = p.toString();
      break;
    } catch (e) {
      console.warn("Patrón matched pero eval falló:", e.message);
    }
  }
}

if (!csv) {
  console.error("DEMO_CSV no se pudo extraer con ningún patrón.");
  console.error("Posibles causas:");
  console.error("  1. El HTML no contiene la variable DEMO_CSV (¿es otro archivo?)");
  console.error("  2. El formato del string es distinto al esperado");
  console.error("");
  console.error("Ejecuta primero: node diagnostico.js");
  process.exit(1);
}

if (!fs.existsSync("data")) fs.mkdirSync("data");
fs.writeFileSync("data/demo.csv", csv, "utf8");

const size = fs.statSync("data/demo.csv").size;
console.log("Patrón usado:", matchedPattern);
console.log("OK · data/demo.csv generado ·", size, "bytes");

if (size < 1000) {
  console.warn("⚠️ El archivo pesa menos de 1 KB. Puede estar incompleto.");
} else {
  console.log("✅ Recarga con Ctrl+Shift+R");
}