// "Add a non-Steam game" panel.
//
// Uses: ../core/log.ts, ../core/words.ts, ./tabs.ts, ../theme/icons.tsx
// Used by: ../home/controls/dpad.ts, ../home/hooks/usePanels.ts, ../home/view/LibraryArea.tsx,
//   ../home/view/TopBar.tsx
// Python: game_names (main.py), list_folder (main.py)

import { callable } from "@decky/api";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FOLDER, PAD, TICK, TILES } from "../theme/icons";
import { asking, note } from "../core/log";
import { baseOf, gameName, programsOf, type Program } from "./tabs";
import { w } from "../core/words";

interface Folder {
  path: string;
  up: string;
  folders: string[];
  files: string[];
  places: [string, string][];
}
export interface AddRow {
  key: string;
  label: string;
  icon: ReactNode;
  note?: string;
  chosen?: boolean;
  run?: () => void;
}

const apps = () => (globalThis as any).SteamClient?.Apps;
export const canAdd = () =>
  !!(apps()?.ScanForInstalledNonSteamApps && apps().GetShortcutDataForPath && apps().AddShortcut);

const askGames = asking(callable<[], string[]>("game_names")),
  askFolder = asking(callable<[string], Folder>("list_folder"));

export function useAddable(
  open: boolean,
  names: string[],
  turn: (at: number) => void,
  onAdded: () => void,
  onCancel: () => void,
) {
  const [folder, setFolder] = useState<Folder | null>(null),
    [view, setView] = useState<"folder" | "places" | "apps">("folder");
  const [programs, setPrograms] = useState<Program[] | null>(null),
    [all, setAll] = useState(false);
  const [games, setGames] = useState<Set<string> | null>(null);
  const [chosen, setChosen] = useState<{ key: string; program?: Program } | null>(null),
    [state, setState] = useState<"" | "adding" | "added" | "failed" | "closed">("");
  const visit = useRef(0),
    busy = useRef(false);

  const show = (next: typeof view) => {
    setView(next);
    setChosen(null);
    setState("");
    turn(0);
  };
  const enter = async (path: string, from?: string) => {
    if (busy.current) return;
    const mine = visit.current;
    busy.current = true;
    try {
      const found = await askFolder(path);
      if (mine !== visit.current) return;
      setFolder(found);
      show("folder");
      if (from) turn(1 + found.files.length + Math.max(0, found.folders.indexOf(from)));
    } catch (error) {
      note("a folder", error);
      if (mine !== visit.current) return;
      if (path) setState("closed");
      else scan();
    } finally {
      busy.current = false;
    }
  };
  const scan = () => {
    const mine = visit.current;
    show("apps");
    setPrograms(null);
    setAll(false);
    void Promise.all([
      asking(() => apps().ScanForInstalledNonSteamApps(false) as Promise<unknown>, 30_000)().catch((error) =>
        note("Steam's list of programs", error),
      ),
      askGames().catch((error) => note("which programs are games", error)),
    ]).then(([found, games]) => {
      if (mine !== visit.current) return;
      setGames(Array.isArray(games) ? new Set(games) : null);
      setPrograms(programsOf(found));
    });
  };
  useEffect(() => {
    visit.current++;
    busy.current = false;
    if (!open) return;
    setFolder(null);
    setChosen(null);
    setState("");
    setView("folder");
    void enter("");
  }, [open]);

  const accept = async () => {
    if (!chosen || busy.current) return;
    const mine = visit.current;
    busy.current = true;
    setState("adding");
    try {
      const program = chosen.program ?? (await apps().GetShortcutDataForPath(chosen.key));
      if (!program || typeof program !== "object") throw new Error(`Steam does not take this file: ${program}`);
      await apps().AddShortcut(
        chosen.program ? program.strAppName : gameName(program.strAppName || baseOf(chosen.key)),
        program.strExePath,
        program.strArguments,
        program.strCmdline,
      );
      if (mine === visit.current) setState("added");
      onAdded();
    } catch (error) {
      note("adding a game", error);
      if (mine === visit.current) setState("failed");
    } finally {
      if (mine === visit.current) busy.current = false;
    }
  };

  const rows: AddRow[] = [];
  const choose = (key: string, program?: Program) => () => {
    if (busy.current) return;
    setChosen({ key, program });
    setState("");
    turn(Infinity);
  };
  const program = (one: Program) => {
    const done = names.includes(one.strAppName);
    rows.push({
      key: one.strCmdline,
      label: one.strAppName,
      icon: done ? TICK : PAD,
      note: done ? w("inLibrary") : undefined,
      chosen: chosen?.key === one.strCmdline,
      run: done ? undefined : choose(one.strCmdline, one),
    });
  };
  const within = (name: string) => `${folder!.path.replace(/\/$/, "")}/${name}`;
  if (view === "places" && folder) {
    for (const [name, path] of folder.places)
      rows.push({
        key: path,
        label: name === "home" ? w("homeFolder") : name === "/" ? w("wholeDisk") : name,
        icon: FOLDER,
        note: path,
        run: () => void enter(path),
      });
    rows.push({ key: "apps", label: w("installedApps"), icon: TILES, run: scan });
  } else if (view === "apps") {
    if (folder) rows.push({ key: "up", label: w("upFolder"), icon: FOLDER, run: () => show("places") });
    const others = games ? (programs ?? []).filter((one) => !games.has(one.strAppName)) : [];
    for (const one of programs ?? []) if (!others.includes(one)) program(one);
    if (all) others.forEach(program);
    else if (others.length)
      rows.push({
        key: "others",
        label: w("otherPrograms"),
        icon: TILES,
        note: String(others.length),
        run: () => setAll(true),
      });
    if (!programs) rows.push({ key: "wait", label: w("lookingFor"), icon: PAD });
  } else if (folder) {
    rows.push({
      key: "up",
      label: w("upFolder"),
      icon: FOLDER,
      run: () => (folder.up ? void enter(folder.up, baseOf(folder.path)) : show("places")),
    });
    for (const name of folder.files)
      rows.push({
        key: within(name),
        label: name,
        icon: PAD,
        chosen: chosen?.key === within(name),
        run: choose(within(name)),
      });
    for (const name of folder.folders)
      rows.push({ key: `${within(name)}/`, label: name, icon: FOLDER, run: () => void enter(within(name)) });
  }
  const list = rows.length;
  rows.push(
    { key: "cancel", label: w("cancel"), icon: PAD, run: onCancel },
    {
      key: "accept",
      label: w("accept"),
      icon: TICK,
      run: chosen && (state === "" || state === "failed") ? () => void accept() : undefined,
    },
  );
  const place =
    view === "places" ? w("places") : view === "apps" ? w("installedApps") : (folder?.path ?? w("lookingFor"));
  const said =
    state === "adding"
      ? w("addingNow")
      : state === "added"
        ? w("added")
        : state === "failed"
          ? w("notAdded")
          : state === "closed"
            ? w("closedFolder")
            : chosen
              ? (chosen.program?.strAppName ?? baseOf(chosen.key))
              : view === "folder" && folder && !folder.files.length
                ? w("noGamesHere")
                : w("pickGame");
  return { rows, list, place, said, chosen: !!chosen };
}

export function AddPanel({
  rows,
  list,
  place,
  said,
  at,
  onPick,
}: ReturnType<typeof useAddable> & { at: number; onPick: (at: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.querySelector(".add-list .is-focused")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [at, place]);
  return (
    <div className="options wifi adding" role="dialog" aria-label={w("addGame")} ref={box}>
      <div className="options-title">{w("addGame")}</div>
      <div className="add-place">
        <bdi>{place}</bdi>
      </div>
      <div className="add-list" role="listbox" aria-label={place} key={place}>
        {rows.slice(0, list).map(({ key, label, icon, note, chosen }, i) => (
          <div
            key={key}
            role="option"
            aria-selected={!!chosen}
            className={`option${i === at ? " is-focused" : ""}${chosen ? " is-chosen" : ""}`}
            onClick={() => onPick(i)}
          >
            {chosen ? TICK : icon}
            <span className="wifi-name">{label}</span>
            {note && <span className="wifi-note">{note}</span>}
          </div>
        ))}
      </div>
      <div className="add-foot">
        <span className="add-said" role="status">
          {said}
        </span>
        {rows.slice(list).map(({ key, label, run }, i) => (
          <div
            key={key}
            role="button"
            aria-disabled={!run}
            className={`option add-${key}${list + i === at ? " is-focused" : ""}`}
            onClick={() => onPick(list + i)}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
