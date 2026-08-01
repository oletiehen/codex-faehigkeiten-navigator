import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const [, , inputPath, outputPath = "assets/data.js"] = process.argv;

if (!inputPath) {
  console.error("Aufruf: node scripts/extract-data.mjs <navigator-fragment.html> [assets/data.js]");
  process.exit(1);
}

const source = fs.readFileSync(inputPath, "utf8");
const start = source.indexOf("const categories = [");
const end = source.indexOf("const categorySelect =", start);

if (start < 0 || end < 0) {
  throw new Error("Die Datenblöcke des Navigators wurden nicht gefunden.");
}

const context = {};
vm.runInNewContext(
  `${source.slice(start, end)}\n` +
    "globalThis.__navigatorData = { categories, practiceAreas, depthLabels, practiceExamples };",
  context,
  { timeout: 1_000 }
);

const output = [
  "/* Automatisch aus der geprüften Komplettansicht extrahiert. */",
  "window.CodexNavigatorData =",
  JSON.stringify(context.__navigatorData, null, 2),
  ";",
  ""
].join("\n");

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, output, "utf8");

console.log(
  `Daten geschrieben: ${outputPath} · ` +
    `${context.__navigatorData.categories.flatMap((category) => category.items).length} Fähigkeiten · ` +
    `${context.__navigatorData.practiceExamples.length} Praxisbeispiele`
);
