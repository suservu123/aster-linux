import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { armPath, crossPath, partPath, PLANS, roundPath, shoulderPath } from "../src/controller/padPlans.ts";

const [program, look] = process.argv.slice(2),
  here = new URL(".", import.meta.url),
  profile = mkdtempSync(`${tmpdir()}/aster-art-`);
const browser = spawn(program, [
  "--headless=new",
  "--remote-debugging-port=0",
  `--user-data-dir=${profile}`,
  "--no-first-run",
  "about:blank",
]);
const stop = setTimeout(() => browser.kill(), 100000);
try {
  const port = new URL(
    await new Promise((done) => {
      let text = "";
      browser.stderr.on("data", (part) => {
        const found = (text += part).match(/ws:\/\/\S+/);
        if (found) done(found[0]);
      });
    }),
  ).port;
  const run = async (code) => {
    const page = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json(),
      socket = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((done) => {
      socket.onopen = done;
    });
    const answer = await new Promise((done) => {
      socket.onmessage = ({ data }) => done(JSON.parse(data));
      socket.send(
        JSON.stringify({
          id: 1,
          method: "Runtime.evaluate",
          params: {
            expression: `(async()=>{const round=${roundPath};${readFileSync(new URL("paint.js", here), "utf8")};return ${code}})()`,
            awaitPromise: true,
            returnByValue: true,
          },
        }),
      );
    });
    if (!answer.result.result.value) throw new Error(JSON.stringify(answer.result).slice(0, 600));
    return answer.result.result.value;
  };
  const pads = Object.entries(PLANS).map(async ([kind, plan]) => {
    const sides = (part) =>
      [-1, 1].map((side) => {
        const x = side < 0 ? plan.shoulders.x : 440 - plan.shoulders.x;
        return [shoulderPath(0, plan.shoulders[part]), x, 0, -side * plan.shoulders.lean];
      });
    const paths = {
      bumpers: sides("bumper"),
      triggers: sides("trigger"),
      touch: plan.split ? [] : (plan.touch ?? []).map(partPath),
      keys: plan.keys.map(partPath),
      arm: armPath(plan),
      cross: crossPath(plan),
    };
    return [kind, await run(`paintPad(${JSON.stringify(plan)}, {...${JSON.stringify(paths)}, round})`)];
  });
  const [aurora, stick, ...rest] = await Promise.all([run("paintAurora()"), run("paintStick(round)"), ...pads]);
  const all = { aurora, stick, ...Object.fromEntries(rest) };
  writeFileSync(
    new URL("../src/theme/art.ts", here),
    `// Painted by art/render.mjs; not to be changed by hand.\n// Used by: ../core/screens.ts, ../controller/PadStage.tsx, ../pages/AuroraPage.tsx\nconst webp = (data: string) => \`data:image/webp;base64,\${data}\`;\nexport const AURORA = webp("${aurora}");\nexport const STICK = webp("${stick}");\nexport const PAD_ART = {\n${rest.map(([kind, data]) => `  ${kind}: webp("${data}"),`).join("\n")}\n};\n`,
  );
  for (const [name, data] of Object.entries(all)) {
    console.log(name, Math.round((data.length * 0.75) / 1024), "KB");
    if (look) writeFileSync(`${look}/${name}.webp`, Buffer.from(data, "base64"));
  }
} finally {
  clearTimeout(stop);
  browser.kill();
  setTimeout(() => rmSync(profile, { recursive: true, force: true, maxRetries: 5 }), 500);
}
