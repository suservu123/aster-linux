import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, rmSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = new URL("../../", import.meta.url).pathname.replaceAll("%20", " "),
  zip = process.env.ASTER_ZIP ? resolve(process.env.ASTER_ZIP) : join(root, "aster-linux.zip");
if (!existsSync(zip))
  throw new Error(
    `No ZIP at ${zip}. Run "npm run package", or name one: ASTER_ZIP=path/to/aster-linux.zip npm run test:compat`,
  );
const loaders: any[] = JSON.parse(readFileSync(join(root, "test/compat/loaders.json"), "utf8"));
const home = mkdtempSync(join(tmpdir(), "aster-compat-"));
process.on("exit", () => rmSync(home, { recursive: true, force: true }));
execFileSync("unzip", ["-q", zip, "-d", home]);
const plugin = join(home, "aster-linux"),
  read = (name: string) => readFileSync(join(plugin, name), "utf8");
const bundle = read("dist/index.js"),
  manifest = JSON.parse(read("plugin.json")),
  pack = JSON.parse(read("package.json"));
console.log(`${basename(zip)} sha256 ${createHash("sha256").update(readFileSync(zip)).digest("hex")}`);

test("nothing in the ZIP is made for one kind of processor, so x86-64 and ARM64 get the same file", () => {
  const files = readdirSync(plugin, { recursive: true, withFileTypes: true })
    .filter((one) => one.isFile())
    .map((one) => join(one.parentPath, one.name));
  assert.ok(files.length > 10);
  for (const file of files) {
    const head = readFileSync(file).subarray(0, 4).toString("latin1");
    assert.ok(
      !["\x7fELF", "\0asm", "\xcf\xfa\xed\xfe"].includes(head) && !/\.(so|node|wasm|dylib|pyc)$/.test(file),
      file,
    );
  }
  assert.doesNotMatch(read("main.py"), /ctypes|cffi|platform\.machine/);
});

test("the ZIP is one that both loaders accept", () => {
  const names = execFileSync("unzip", ["-Z1", zip], { encoding: "utf8" }).trim().split("\n");
  assert.deepEqual([...new Set(names.map((name) => name.split("/")[0]))], ["aster-linux"], "one folder at the top");
  assert.equal(names.filter((name) => name.endsWith("plugin.json")).length, 1);
  assert.ok(
    !names.some(
      (name) =>
        name.includes("..") ||
        name.startsWith("/") ||
        name.includes("\\") ||
        /(^|\/)(src|node_modules|\.git)\//.test(name),
    ),
  );
  assert.equal(
    new Set(names.map((name) => name.toLowerCase())).size,
    names.length,
    "no names that differ by case alone",
  );
  assert.ok(
    !execFileSync("unzip", ["-Z", zip], { encoding: "utf8" })
      .split("\n")
      .some((line) => line.startsWith("l")),
    "no links",
  );
  for (const name of ["main.py", "dist/index.js", "dist/player.html", "LICENSE", "CREDITS-models.txt"])
    assert.ok(existsSync(join(plugin, name)), name);
  assert.ok(statSync(join(plugin, "plugin.json")).size < 65536 && statSync(join(plugin, "package.json")).size < 65536);
});

test("the manifests have what both loaders read", () => {
  assert.equal(manifest.name, "Aster");
  assert.ok(manifest.author && Array.isArray(manifest.flags) && !manifest.flags.includes("root"));
  assert.equal(manifest.api_version, 1);
  assert.match(pack.version, /^\d+\.\d+\.\d+$/);
  assert.equal(pack.type, "module");
  assert.equal(pack.remote_binary, undefined);
});

test("no loader's folder, port or user is written into it", () => {
  for (const text of [bundle, read("main.py"), read("dist/player.html")])
    assert.doesNotMatch(text, /\/home\/\w|homebrew|:1337|\/plugins\/Aster|DeckyPluginLoader/);
});

test("files beside the bundle are found by its own address, outside the folders DeckyReloaded sandboxes", () => {
  for (const [, name] of bundle.matchAll(/new URL\("([^"]+)", import\.meta\.url\)/g))
    assert.ok(existsSync(join(plugin, "dist", name)), name);
  for (const kind of ["xbox", "dualsense", "dualshock", "switch"]) assert.ok(JSON.parse(read(`dist/pad-${kind}.json`)));
  assert.match(bundle, /new URL\(`pad-\$\{kind\}\.json`, import\.meta\.url\)/);
  assert.ok(!existsSync(join(plugin, "dist/assets")) && !existsSync(join(plugin, "data")));
});

function windowOf(loader: any) {
  const live = {
    patches: new Map<string, Set<unknown>>(),
    parts: new Map<string, any>(),
    routes: new Set<string>(),
    timers: new Set<unknown>(),
    heard: new Set<string>(),
  };
  const known: Record<string, unknown> = {
    addPatch: (path: string, patch: unknown) => {
      live.patches.set(path, (live.patches.get(path) ?? new Set()).add(patch));
      return patch;
    },
    removePatch: (path: string, patch: unknown) => {
      assert.ok(live.patches.get(path)?.delete(patch), `no such patch at ${path}`);
    },
    addRoute: (path: string) => void live.routes.add(path),
    removeRoute: (path: string) => void live.routes.delete(path),
    addGlobalComponent: (name: string, part: unknown) => {
      assert.ok(!live.parts.has(name), `${name} twice`);
      live.parts.set(name, part);
    },
    removeGlobalComponent: (name: string) => void live.parts.delete(name),
  };
  const only = (all: Record<string, unknown>, names: string[]) =>
    Object.fromEntries(names.map((name) => [name, all[name] ?? (() => undefined)]));
  const api = only(
    {
      routerHook: only(known, loader.router),
      toaster: { toast: () => {} },
      fetchNoCors: async () => {
        throw new Error("offline");
      },
      callable: () => () =>
        loader.deadBackend === "silent" ? new Promise(() => {}) : Promise.reject(new Error("the backend has stopped")),
    },
    loader.api,
  );
  const DFL = Object.fromEntries(
    loader.ui.map((name: string) => [name, Object.assign(() => null, { Title: "title" })]),
  );
  const react = {
    Component: class {
      props: any;
      constructor(props: any) {
        this.props = props;
      }
    },
    memo: (part: unknown) => part,
  };
  return { live, api, DFL, react };
}

let turn = 0;
async function start(
  loader: any,
  broken: Record<string, unknown> = {},
  kept = new Map<string, string>(),
  full = false,
) {
  const { live, api, DFL, react } = windowOf(loader);
  Object.assign(api.routerHook as object, broken);
  const jsx = (type: unknown, props: unknown) => ({ type, props });
  const page = Object.assign(new EventTarget(), {
    hidden: false,
    visibilityState: "visible",
    head: { append() {} },
    body: {},
    documentElement: { lang: "en" },
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => ({ style: {}, remove() {} }),
    getElementById: () => null,
  });
  const set = (name: string, value: unknown) =>
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  set("window", globalThis);
  set("document", page);
  set("DFL", DFL);
  set("SP_REACT", react);
  set("SP_REACTDOM", {});
  set("SP_JSX", { jsx, jsxs: jsx, Fragment: "fragment" });
  set("localStorage", {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (full) throw new Error("QuotaExceededError");
      kept.set(key, value);
    },
    removeItem: (key: string) => void kept.delete(key),
  });
  const heard = new Map<string, unknown>();
  set("addEventListener", (name: string, tell: unknown) => {
    live.heard.add(name);
    heard.set(name, tell);
  });
  set("removeEventListener", (name: string, tell: unknown) => {
    if (heard.get(name) === tell) live.heard.delete(name);
  });
  set("sessionStorage", (globalThis as any).localStorage);
  set("fetch", async () => {
    throw new Error("offline");
  });
  set("__DECKY_SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED_deckyLoaderAPIInit", {
    connect: (version: number) => Object.assign(api, { _version: Math.min(version, loader.apiVersion) }),
  });
  const { setInterval: every, clearInterval: end } = globalThis;
  set("setInterval", (...all: any[]) => {
    const id = (every as any)(...all);
    id.unref();
    live.timers.add(id);
    return id;
  });
  set("clearInterval", (id: any) => {
    live.timers.delete(id);
    end(id);
  });
  const made = (await import(`${pathToFileURL(join(plugin, "dist/index.js"))}?t=${++turn}`)).default();
  set("setInterval", every);
  return {
    made,
    live,
    stop: () => {
      made.onDismount();
      set("clearInterval", end);
    },
  };
}
const left = (live: any) =>
  [...live.patches.values()].reduce((n: number, one: any) => n + one.size, 0) +
  live.parts.size +
  live.routes.size +
  live.timers.size +
  live.heard.size;

for (const loader of loaders) {
  const name = `${loader.name} ${loader.version}`;
  test(`${name}: gives everything the bundle asks for`, () => {
    for (const [, one] of bundle.matchAll(/\bDFL\.(\w+)/g)) assert.ok(loader.ui.includes(one), `@decky/ui ${one}`);
    for (const [, one] of bundle.matchAll(/\brouterHook\.(\w+)/g))
      assert.ok(loader.router.includes(one), `routerHook.${one}`);
    for (const one of ["callable", "fetchNoCors", "routerHook", "toaster"]) assert.ok(loader.api.includes(one), one);
    for (const [, one] of read("main.py").matchAll(/\bdecky\.(\w+)/g))
      assert.ok(loader.python.includes(one), `decky.${one}`);
  });

  test(`${name}: the API's own version warning comes only where the loader is older`, async () => {
    const said: string[] = [],
      warn = console.warn;
    console.warn = (...words: unknown[]) => void said.push(words.join(" "));
    try {
      (await start(loader)).stop();
    } finally {
      console.warn = warn;
    }
    const about = said.filter((line) => line.includes("API version"));
    assert.equal(about.length, loader.apiVersion < 3 ? 1 : 0, about.join());
    if (about.length) assert.match(about[0], /only supports version 2/);
    assert.doesNotMatch(bundle, /\bapi\.(tabsHook|useQuickAccessVisible)\s*\(|\btabsHook\.\w+\(/);
  });

  test(`${name}: starts, stops and starts again 50 times with nothing left or doubled`, async () => {
    for (let i = 0; i < 50; i++) {
      const { made, live, stop } = await start(loader);
      assert.equal(made.name, "Aster");
      assert.ok(made.content && made.icon);
      assert.deepEqual([...live.patches.keys()].sort(), ["/library", "/library/downloads", "/library/home"]);
      assert.equal(live.parts.size, 4);
      stop();
      assert.equal(left(live), 0);
    }
  });

  test(`${name}: a part of the loader that fails takes only itself away`, async () => {
    const fail = () => {
      throw new Error("changed by an update");
    };
    for (const gone of ["addPatch", "addRoute", "addGlobalComponent"]) {
      const { made, live, stop } = await start(loader, { [gone]: fail });
      assert.ok(made.content, gone);
      stop();
      assert.equal(left(live), 0, gone);
    }
    const { live, stop } = await start(loader, { removePatch: fail });
    stop();
    assert.equal(live.parts.size + live.routes.size + live.timers.size, 0, "the rest is still taken back");
  });

  test(`${name}: an error in a global component stays in it`, async () => {
    const { live, stop } = await start(loader);
    for (const [one, Part] of live.parts) {
      const guard = Part({});
      assert.deepEqual(guard.type.getDerivedStateFromError?.(new Error("x")), { failed: true }, one);
      const drawn = new guard.type(guard.props);
      drawn.state = { failed: true };
      assert.equal(drawn.render(), null, one);
    }
    stop();
  });

  test(`${name}: what is kept is never changed unasked, nor lost to a file that is broken or full`, async () => {
    const own = { theme: "ember", volume: 35, cinema: false, fromLater: [1] };
    for (const text of [JSON.stringify(own), "{}", "null", "[]", "{broken", undefined]) {
      const kept = new Map(text === undefined ? [] : [["aster-linux", text]]);
      for (const other of loaders) {
        const { made, stop } = await start(other, {}, kept);
        assert.ok(made.content);
        stop();
        assert.equal(kept.get("aster-linux"), text, `${text} after ${other.name}`);
      }
    }
    const { live, stop } = await start(loader, {}, new Map(), true);
    stop();
    assert.equal(left(live), 0);
  });

  test(`${name}: the backend`, () => {
    if (loader.pluginFolder === "readonly") {
      chmodSync(join(plugin, "main.py"), 0o444);
      chmodSync(plugin, 0o555);
    }
    try {
      const said = execFileSync(
        "python3",
        ["-I", "-B", join(root, "test/compat/host.py"), plugin, JSON.stringify(loader)],
        { encoding: "utf8" },
      );
      assert.match(said, /ok/);
    } finally {
      chmodSync(plugin, 0o755);
    }
    assert.ok(!readdirSync(plugin).includes("__pycache__"));
  });
}
