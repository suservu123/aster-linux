// Writes the "Uses / Used by / Python" lines at the top of every source file, from the code itself.
// Run `npm run links` after adding or moving an import. `--check` only reports files that are out of date.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const SRC = fileURLToPath(new URL("../src", import.meta.url));
const GENERATED = /(^|\/)(art|font)\.ts$/;
const OURS = /^\/\/ (Uses|Used by|Python): |^\/\/ {3}\S/;

const files = readdirSync(SRC, { recursive: true, encoding: "utf8" })
  .filter((file) => /\.tsx?$/.test(file) && !file.endsWith(".d.ts") && !GENERATED.test(file))
  .sort();

const find = (path) => [path, `${path}.ts`, `${path}.tsx`].find((one) => files.includes(one) || GENERATED.test(one));
const importsOf = (file, text) =>
  [...text.matchAll(/(?:from|import\()\s*"(\.[^"]+)"/g)]
    .map((match) => find(join(dirname(file), match[1])))
    .filter(Boolean);

const texts = new Map(files.map((file) => [file, readFileSync(join(SRC, file), "utf8")]));
const uses = new Map(files.map((file) => [file, [...new Set(importsOf(file, texts.get(file)))].sort()]));

function line(label, names) {
  if (!names.length) return [];
  const rows = [`// ${label}: `];
  for (const name of names) {
    const row = rows.at(-1);
    const first = row.endsWith(": ") || row === "//   ";
    if (!first && row.length + name.length > 116) rows.push(`//   ${name}`);
    else rows[rows.length - 1] += first ? name : `, ${name}`;
  }
  return rows.map((row, i) => (i < rows.length - 1 ? `${row},` : row));
}

const stale = [];
for (const [file, text] of texts) {
  const path = (other) => {
    const short = relative(dirname(file), other);
    return short.startsWith(".") ? short : `./${short}`;
  };
  const python = [...text.matchAll(/callable<[^(]*>\(\s*"(\w+)"/g)].map((match) => `${match[1]} (main.py)`);
  const block = [
    ...line("Uses", uses.get(file).map(path)),
    ...line("Used by", files.filter((other) => uses.get(other).includes(file)).map(path)),
    ...line("Python", python),
  ];
  const lines = text.split("\n");
  let end = 0;
  while (lines[end]?.startsWith("//")) end++;
  const head = lines.slice(0, end).filter((row) => !OURS.test(row) && row !== "//");
  const rest = lines.slice(end).join("\n").replace(/^\n+/, "");
  const next = [...head, ...(block.length ? ["//", ...block] : []), "", rest].join("\n");
  if (next === text) continue;
  stale.push(file);
  if (!process.argv.includes("--check")) writeFileSync(join(SRC, file), next);
}

if (process.argv.includes("--check") && stale.length) {
  console.error(`Out of date, run "npm run links": ${stale.join(", ")}`);
  process.exit(1);
}
