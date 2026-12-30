// Reads what a plugin can rely on out of a loader's source: node test/compat/facts.mjs <name> <version> <checkout> <@decky/ui sources>
// The answer goes into loaders.json by hand, so a change in a loader is seen before it is believed.
import { execSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const [name, version, root, ui] = process.argv.slice(2);
const files = (dir) => readdirSync(dir).flatMap((one) => { const path = join(dir, one); return statSync(path).isDirectory() ? files(path) : [path]; });
const text = (path) => readFileSync(path, "utf8");
const front = files(join(root, "frontend/src")).filter((file) => /\.tsx?$/.test(file));
const loader = text(front.find((file) => file.endsWith("plugin-loader.tsx")));
const router = text(front.find((file) => text(file).includes("class RouterHook")));
const given = loader.slice(loader.indexOf("const backendAPI = {"), loader.indexOf("_version: 1"));
const used = [...new Set([...text(new URL("../../dist/index.js", import.meta.url)).matchAll(/\bDFL\.(\w+)/g)].map((m) => m[1]))].sort();
const sources = files(ui).filter((file) => /\.tsx?$/.test(file)).map(text).join("\n");
console.log(JSON.stringify({
  name, version,
  commit: execSync("git rev-parse HEAD", { cwd: root, encoding: "utf8" }).trim(),
  // connect(version) gives the version asked for, up to the last one this loader knows.
  apiVersion: Math.max(...[...loader.matchAll(/backendAPI\._version = (\d+)/g)].map((m) => +m[1])),
  api: [...given.matchAll(/^ {10}(\w+): /gm)].map((m) => m[1]).sort(),
  router: [...router.matchAll(/^ {2}(add\w+|remove\w+)\(/gm)].map((m) => m[1]).sort(),
  ui: used.filter((one) => new RegExp(`export (declare )?(const|function|class|enum|var|let) ${one}\\b`).test(sources)),
  python: [...text(join(root, "backend/decky_loader/plugin/imports/decky.py")).matchAll(/^(DECKY_\w+|HOME|USER)\b/gm)].map((m) => m[1]).sort(),
}));
