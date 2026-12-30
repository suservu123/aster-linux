import sys, tempfile, types
from pathlib import Path

home = Path(tempfile.mkdtemp())
sys.modules["decky"] = types.SimpleNamespace(DECKY_USER_HOME=str(home))
sys.path.insert(0, str(Path(__file__).parent.parent))
sys.dont_write_bytecode = True
import main


def put(file, text):
    (home / file).parent.mkdir(parents=True, exist_ok=True)
    (home / file).write_text("[Desktop Entry]\n" + text, encoding="utf-8")


put("a/heroic.desktop", "Name=Heroic Games Launcher\nName[vi]=Heroic Việt\nCategories=Game;\n")
put("a/wine/ares.desktop", "Categories=Emulator;Game\nName=ares\n[Desktop Action new]\nName=New Window\n")
put("a/firefox.desktop", "Name=Firefox\nCategories=Network;WebBrowser;\n")
put("a/dev.desktop", "Name=Maker\nCategories=Development;GameTool;\n")
put("a/none.desktop", "Name=Nothing\n")
(home / "a/broken.desktop").symlink_to(home / "gone")
assert main.games([home / "a", home / "missing"]) == ["Heroic Games Launcher", "Heroic Việt", "ares"]
assert main.listing(home, "")["path"] == str(home)
(home / "Games/Hades II").mkdir(parents=True)
(home / "Games/.hidden").mkdir()
for name in ("Zed.EXE", "ares.AppImage", "notes.txt", "native", "plain"):
    (home / "Games" / name).write_text("")
(home / "Games/native").chmod(0o755)
(home / "Games/gone.exe.lnk").symlink_to(home / "gone")
found = main.listing(home, "")
assert (found["path"], found["up"]) == (str(home / "Games"), str(home))
assert (found["folders"], found["files"]) == (["Hades II"], ["ares.AppImage", "native", "Zed.EXE"])
assert main.listing(home, str(home))["up"] == "" and main.listing(home, "/")["up"] == ""
assert found["places"][0] == ["home", str(home)] and found["places"][-1] == ["/", "/"]
try:
    main.listing(home, str(home / "missing"))
    raise SystemExit("a missing folder was listed")
except FileNotFoundError:
    pass
print("game_names ok")
