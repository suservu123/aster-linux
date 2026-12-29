# The only part of Aster outside Steam's interface: puts the log on the desktop, and shapes the sound of YouTube's player.
import asyncio
import json
import re
from pathlib import Path

import decky


def desktop(home: Path) -> Path:
    """The desktop folder, whose name follows the system's language; the home folder where there is none."""
    try:
        said = re.search(r'^XDG_DESKTOP_DIR="(.+)"', (home / ".config/user-dirs.dirs").read_text(), re.M)
    except OSError:
        said = None
    folder = Path(said[1].replace("$HOME", str(home))) if said else home / "Desktop"
    return folder if folder.is_dir() else home


STEAM = "http://localhost:8080"  # where Decky, too, speaks to Steam's browser
OURS = "aster=1"  # in the address of our own YouTube players, and of no one else's

# Runs in YouTube's frame, which no other page can reach into.
SHAPE = """(async ([bass, treble, level]) => {
  const video = document.querySelector("video");
  if (!video || !location.search.includes("aster=1")) return "no video";
  if (window.asterSound?.video !== video) {
    if (!bass && !treble) return "plain";
    const context = new AudioContext();
    await Promise.race([context.resume(), new Promise((done) => setTimeout(done, 500))]);
    if (window.asterSound?.video !== video) {
      // Once taken, a video is heard through here alone: never by a context that does not run.
      if (context.state !== "running") return context.close(), "no sound here";
      const low = new BiquadFilterNode(context, { type: "lowshelf", frequency: 120, gain: 0 });
      const high = new BiquadFilterNode(context, { type: "highshelf", frequency: 7000, gain: 0 }), room = new GainNode(context);
      context.createMediaElementSource(video).connect(low).connect(high).connect(room).connect(context.destination);
      video.addEventListener("pause", () => context.suspend());
      video.addEventListener("play", () => context.resume());
      if (video.paused) context.suspend();
      window.asterSound?.context.close();
      window.asterSound = { video, context, low, high, room };
    } else context.close();
  }
  const { context, low, high, room } = window.asterSound;
  low.gain.setTargetAtTime(bass, context.currentTime, 0.08);
  high.gain.setTargetAtTime(treble, context.currentTime, 0.08);
  room.gain.setTargetAtTime(10 ** (level / 20), context.currentTime, 0.08);
  return "shaped";
})"""


async def ask(session, target: dict, script: str) -> list[str]:
    """Runs `script` in the YouTube frames of one of Steam's pages, or in the frame that `target` itself is."""
    said = []
    async with session.ws_connect(target["webSocketDebuggerUrl"]) as socket:
        where = [{}]
        if target["type"] == "page":
            # Without a process of their own, YouTube's frames are worlds within the page.
            await socket.send_json({"id": 1, "method": "Runtime.enable"})
            where = []
            async for message in socket:
                answer = json.loads(message.data)
                if answer.get("method") == "Runtime.executionContextCreated":
                    world = answer["params"]["context"]
                    if world["origin"] == "https://www.youtube.com" and world.get("auxData", {}).get("isDefault"):
                        where.append({"contextId": world["id"]})
                elif answer.get("id") == 1:
                    break
        for number, place in enumerate(where, 2):
            await socket.send_json({"id": number, "method": "Runtime.evaluate", "params": {"expression": script, "awaitPromise": True, "returnByValue": True, **place}})
            async for message in socket:
                answer = json.loads(message.data)
                if answer.get("id") == number:
                    result = answer.get("result", {})
                    said.append(str(result.get("result", {}).get("value") or result.get("exceptionDetails", {}).get("exception", {}).get("description") or answer.get("error")))
                    break
    return said


class Plugin:
    async def shape_youtube(self, title: str, bass: float, treble: float, level: float) -> str:
        """Lifts the sound of our YouTube players in the window called `title`; says what came of it."""
        import aiohttp  # comes with Decky; the log is to be had without it

        script = f"{SHAPE}({json.dumps([float(bass), float(treble), float(level)], allow_nan=False)})"

        async def work():
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{STEAM}/json") as answer:
                    targets = await answer.json(content_type=None)
                frames = [one for one in targets if one["type"] == "iframe" and one["url"].startswith("https://www.youtube.com/embed/") and OURS in one["url"]]
                said = []
                for target in frames or [one for one in targets if one["type"] == "page" and one["title"] == title]:
                    said += await ask(session, target, script)
                return ", ".join(said) or "no frame"

        return await asyncio.wait_for(work(), 5)

    async def export_log(self, text: str) -> str:
        file = desktop(Path(decky.DECKY_USER_HOME)) / "aster-log.txt"
        file.write_text(text, encoding="utf-8")
        return str(file)
