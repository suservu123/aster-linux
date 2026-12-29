"""Runs the packed main.py as a loader does. With LOADER_SOURCE set to a checkout, that loader's own host does it instead of ours."""
import asyncio, importlib.util, json, os, sys, tempfile, types
from pathlib import Path

plugin, loader = Path(sys.argv[1]), json.loads(sys.argv[2])
home = Path(tempfile.mkdtemp())
(home / "Desktop").mkdir()
before = sorted(plugin.rglob("*"))


async def check(call):
    """`call(method, args)` gives (result, error), as the loader's socket does."""
    result, error = await call("export_log", ["Tiếng Việt"])
    assert error is None and Path(result) == home / "Desktop/aster-log.txt", (result, error)
    assert Path(result).read_text(encoding="utf-8") == "Tiếng Việt"
    result, error = await call("shape_youtube", ["title", 1, 2, 3])  # no aiohttp or no Steam here: an error, never silence
    assert error, result
    result, error = await call("nothing_like_this", [])
    assert error


source = os.environ.get("LOADER_SOURCE")
if not source:
    values = {name: str(home / name) for name in loader["python"]} | {"DECKY_USER_HOME": str(home)}
    sys.modules["decky"] = sys.modules["decky_plugin"] = types.SimpleNamespace(**values)
    spec = importlib.util.spec_from_file_location("_", plugin / "main.py")  # its folder is not in sys.path
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    served = module.Plugin()

    async def call(method, args):
        try:
            return await getattr(served, method)(*args), None
        except Exception as error:
            return None, repr(error)

    asyncio.run(check(call))
else:
    # Packages a loader's process imports and Aster's test does not use: empty stand-ins, so nothing has to be installed.
    from unittest.mock import MagicMock
    for name in ("setproctitle", "aiohttp", "aiohttp.web", "aiohttp.web_middlewares", "aiohttp.typedefs", "certifi", "packaging", "packaging.version", "watchdog", "multidict"):
        sys.modules[name] = MagicMock(__path__=[], __spec__=None)
    sys.modules["certifi"].where.return_value = None
    sys.modules["aiohttp"].ClientSession.side_effect = OSError("no Steam here")
    for name in ("settings", "data", "logs"):  # made by the loader before it starts the plugin
        (home / "homebrew" / name / plugin.name).mkdir(parents=True)
    os.environ.update(UNPRIVILEGED_PATH=str(home / "homebrew"), PRIVILEGED_PATH=str(home / "homebrew"), DECKY_USER_HOME=str(home))
    sys.path.insert(0, str(Path(source) / "backend"))
    from decky_loader import helpers
    from decky_loader.plugin import sandboxed_plugin as host
    host.setgid = host.setuid = lambda *_: None  # already this user
    host.get_home_path = lambda *_: str(home)
    helpers.get_home_path = lambda *_: str(home)
    manifest, package = (json.loads((plugin / name).read_text()) for name in ("plugin.json", "package.json"))
    wanted = dict(name=manifest["name"], passive=False, flags=manifest["flags"], file=str(plugin / "main.py"), plugin_directory=plugin.name,
                  plugin_path=str(plugin.parent), version=package["version"], author=manifest["author"], api_version=manifest["api_version"])
    served = host.SandboxedPlugin(**wanted)
    seen = {}

    class Socket:
        async def setup_server(self, on_message):
            async def call(method, args):
                answer = json.loads(await on_message(json.dumps({"type": 0, "id": 1, "method": method, "args": args})))
                return (answer["res"], None) if answer["success"] else (None, answer["res"])
            try:
                await check(call)
                seen["ok"] = True
            except BaseException as error:
                seen["error"] = repr(error)
            asyncio.get_event_loop().stop()

        async def write_single_line_server(self, line): pass

    served.initialize(Socket())
    assert seen.get("ok"), seen
assert sorted(plugin.rglob("*")) == before, "nothing is written beside the plugin"
print("ok", "own host of " + source if source else "")
