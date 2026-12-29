import asyncio, sys, tempfile, types
from pathlib import Path

home = Path(tempfile.mkdtemp())
sys.modules["decky"] = types.SimpleNamespace(DECKY_USER_HOME=str(home))
sys.path.insert(0, str(Path(__file__).parent.parent))
sys.dont_write_bytecode = True
import main

export = lambda text: Path(asyncio.run(main.Plugin().export_log(text)))
assert export("a") == home / "aster-log.txt"  # no desktop at all
(home / "Desktop").mkdir()
file = export("Tiếng Việt\n2")
assert file == home / "Desktop/aster-log.txt" and file.read_text(encoding="utf-8") == "Tiếng Việt\n2"
export("new")
assert file.read_text() == "new"  # one file, the latest
(home / ".config").mkdir()
(home / "Màn hình nền").mkdir()
(home / ".config/user-dirs.dirs").write_text('# x\nXDG_DESKTOP_DIR="$HOME/Màn hình nền"\n')
assert export("b") == home / "Màn hình nền/aster-log.txt"
print("export_log ok")
