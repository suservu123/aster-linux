import asyncio, json, sys, types
from pathlib import Path

sys.modules["decky"] = types.SimpleNamespace(DECKY_USER_HOME="/")
sys.path.insert(0, str(Path(__file__).parent.parent))
sys.dont_write_bytecode = True
import main


class Answer:
    def __init__(self, value): self.value = value
    async def __aenter__(self): return self.value
    async def __aexit__(self, *_): pass


class Socket:
    """A page with three worlds: Steam's, YouTube's, and one of YouTube's that belongs to an extension."""
    def __init__(self, url): self.url, self.out = url, []
    async def send_json(self, asked):
        if asked["method"] == "Runtime.enable":
            for number, (origin, plain) in enumerate([("https://steamloopback.host", True), ("https://www.youtube.com", True), ("https://www.youtube.com", False)], 1):
                self.out.append({"method": "Runtime.executionContextCreated", "params": {"context": {"id": number, "origin": origin, "auxData": {"isDefault": plain}}}})
            self.out.append({"id": asked["id"], "result": {}})
        else:
            ran.append((self.url, asked["params"].get("contextId")))
            self.out += [{"method": "noise"}, {"id": asked["id"], "result": {"result": {"value": "shaped"}}}]
    def __aiter__(self): return self
    async def __anext__(self): return types.SimpleNamespace(data=json.dumps(self.out.pop(0)))


class Session:
    def get(self, _):
        async def read(content_type): return targets
        return Answer(types.SimpleNamespace(json=read))
    def ws_connect(self, url): return Answer(Socket(url))


sys.modules["aiohttp"] = types.SimpleNamespace(ClientSession=lambda: Answer(Session()))
target = lambda type, url, title="": {"type": type, "url": url, "title": title, "webSocketDebuggerUrl": url}
player = "https://www.youtube.com/embed/?origin=x"
shape = lambda *lift: asyncio.run(main.Plugin().shape_youtube("Home", *lift))

ran, targets = [], [target("page", "home", "Home"), target("page", "store", "Store"), target("iframe", player), target("iframe", player + "&aster=1")]
assert shape(1, 1, 0) == "shaped" and ran == [(player + "&aster=1", None)]  # never someone else's player
ran, targets = [], targets[:2]
assert shape(1, 1, 0) == "shaped" and ran == [("home", 2)]
for bad in ("1);alert(1", float("nan")):
    try: shape(bad, 0, 0)
    except ValueError: continue
    raise AssertionError(bad)
print("shape_youtube ok")

# Steam's port shut, or Steam silent: an error within the time the interface waits, and no task left behind.
class Shut(Session):
    def get(self, _): raise ConnectionRefusedError("localhost:8080")


class Silent(Session):
    def get(self, _):
        async def read(content_type): await asyncio.sleep(3600)
        return Answer(types.SimpleNamespace(json=read))


async def fails(session, error):
    sys.modules["aiohttp"].ClientSession = lambda: Answer(session)
    asked = [main.Plugin().shape_youtube("Home", 1, 1, 0) for _ in range(20)]
    said = await asyncio.wait_for(asyncio.gather(*asked, return_exceptions=True), 7)
    assert all(isinstance(one, error) for one in said), said
    assert asyncio.all_tasks() == {asyncio.current_task()}


asyncio.run(fails(Shut(), ConnectionRefusedError))
asyncio.run(fails(Silent(), asyncio.TimeoutError))
print("shape_youtube without Steam ok")
