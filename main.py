# Python backend: the few things the Steam interface cannot do itself.
# Saves the log to the desktop, lists folders, finds games, and changes YouTube sound.
# Called from: src/core/log.ts, src/library/AddGame.tsx, src/video/player/youtubeSound.ts
import asyncio
import json
import os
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


GAME_FILES = {".exe", ".sh", ".appimage", ".desktop", ".x86_64", ".x86", ".aarch64", ".arm64"}


def places(home: Path) -> list[tuple[str, Path]]:
    """Where games may lie: the player's folder, the drives that are plugged in, and the whole disk."""
    drives = [one for top in ("/run/media", "/media", "/mnt") for depth in ("*", "*/*") for one in sorted(Path(top).glob(depth)) if os.path.ismount(one)]
    return [("home", home), *((one.name, one) for one in drives), ("/", Path("/"))]


def listing(home: Path, path: str) -> dict:
    """The folders and game files in `path`; without a path, in the player's Games folder or else their own."""
    folder = Path(path) if path else next((one for one in (home / "Games", home / "games") if one.is_dir()), home)
    folders, files = [], []
    for one in folder.iterdir():
        try:
            if one.name.startswith("."):
                continue
            if one.is_dir():
                folders.append(one.name)
            # Linux games often have no file extension, only the permission to run.
            elif one.suffix.lower() in GAME_FILES or not one.suffix and one.is_file() and os.access(one, os.X_OK):
                files.append(one.name)
        except OSError:
            continue
    tops = places(home)
    # shortcut: only the first 500 of each are listed; add paging if a player has a larger folder.
    return {
        "path": str(folder), "up": "" if folder in [top for _, top in tops] else str(folder.parent),
        "folders": sorted(folders, key=str.casefold)[:500], "files": sorted(files, key=str.casefold)[:500],
        "places": [[name, str(top)] for name, top in tops],
    }


def games(folders: list[Path]) -> list[str]:
    """The names, in every language, of the programs whose .desktop file calls them a game."""
    names = set()
    for file in (one for folder in folders for one in folder.rglob("*.desktop")):
        try:
            # Later sections of the file describe extra actions, not the program.
            entry = file.read_text(encoding="utf-8", errors="replace").split("\n[Desktop Action", 1)[0]
        except OSError:
            continue
        if re.search(r"^Categories\s*=(?:.*;)?\s*Game\s*(?:;|$)", entry, re.M):
            names.update(name.strip() for name in re.findall(r"^Name(?:\[[^\]]+\])?\s*=(.+)$", entry, re.M))
    return sorted(names)


STEAM = "http://localhost:8080"  # where Decky, too, speaks to Steam's browser
OURS = "aster=1"  # in the address of our own YouTube players, and of no one else's

# This script runs inside the YouTube frame, which the plugin page cannot reach directly.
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
            # A frame without its own process is found as a context inside the page.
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

    async def game_names(self) -> list[str]:
        own = Path(decky.DECKY_USER_HOME) / ".local/share"
        shares = [own, own / "flatpak/exports/share", Path("/var/lib/flatpak/exports/share"), Path("/usr/local/share"), Path("/usr/share")]
        return await asyncio.to_thread(games, [share / "applications" for share in shares])

    async def list_folder(self, path: str) -> dict:
        return await asyncio.to_thread(listing, Path(decky.DECKY_USER_HOME), path)

    async def export_log(self, text: str) -> str:
        file = desktop(Path(decky.DECKY_USER_HOME)) / "aster-log.txt"
        file.write_text(text, encoding="utf-8")
        return str(file)
