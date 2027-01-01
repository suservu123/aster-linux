// A / Enter / tap is press(). B / Esc / right click is back().
// The order of the checks matters: whatever is on top is handled first.
//
// Uses: ../../animation/eye/signals.ts, ../../animation/launch/Launch.tsx, ../../animation/motion.tsx,
//   ../../components/corner/places.tsx, ./actions.ts, ../memory.ts, ../view/types.ts, ../../input/hand.tsx,
//   ../../video/sounds.ts
// Used by: ../Home.tsx, ../view/props.ts

import { pillAt } from "../../input/hand.tsx";
import { openUpdate, toggleMute, togglePercent } from "../../components/corner/places";

import { cheer, sulk } from "../../animation/eye/signals";

import { cancelCurrent, isLaunching, skipShaders } from "../../animation/launch/Launch";

import { dip } from "../../animation/motion";

import { sound as play } from "../../video/sounds";

import type { HomeActions } from "./actions.ts";
import type { HomeView } from "../view/types.ts";
import { memory, clamp } from "../memory.ts";

export function makeButtons(h: HomeView, a: HomeActions) {
  const {
    actions,
    addAt,
    adding,
    answer,
    browsing,
    button,
    cardAt,
    corner,
    found,
    grown,
    guest,
    index,
    option,
    plus,
    remember,
    returning,
    root,
    search,
    setAdding,
    setCorner,
    setGrown,
    setGuest,
    setPlus,
    setTab,
    setWifi,
    setZone,
    tabs,
    typing,
    wifi,
    wifiAt,
    zone,
  } = h;
  const {
    answerTonight,
    goTo,
    leaveLibrary,
    look,
    open,
    openAdd,
    openCard,
    openWifi,
    pick,
    pickAdd,
    pickWifi,
    pressEye,
    toFound,
  } = a;
  const press = () => {
    const pill = pillAt(h.root.current);
    if (pill) return pill.click();
    if (isLaunching()) return void skipShaders();
    if (typing) return toFound();
    cheer();
    dip(root.current!);
    play("ok");
    if (zone === "tonight") return answerTonight(answer);
    if (wifi !== null) return pickWifi(wifiAt);
    if (adding !== null) return pickAdd(addAt);
    if (corner)
      return corner === "eye"
        ? pressEye?.()
        : corner === "wifi"
          ? openWifi()
          : corner === "battery"
            ? togglePercent()
            : corner === "sound"
              ? toggleMute()
              : corner === "update"
                ? openUpdate()
                : goTo(corner);
    if (zone === "shelf") open(index);
    else if (zone === "library") found && !found.length ? look("") : openCard(cardAt);
    else if (zone === "tabs") plus ? openAdd() : setZone("library");
    else if (zone === "actions") actions[clamp(button, actions.length)]?.run();
    else if (zone === "options") pick(option);
    else if (zone === "media") {
      play("show");
      setZone("viewer");
    }
  };
  const back = () => {
    if (isLaunching()) {
      sulk();
      cancelCurrent();
      return true;
    }
    if (zone !== "shelf" || corner)
      play(!corner && (zone === "actions" || zone === "media" || browsing) ? "out" : "hide");
    if (adding !== null) {
      setAdding(null);
      const at = tabs.findIndex(({ id }) => id === "local");
      if (grown && at >= 0) {
        setPlus(false);
        setTab(at);
        setGrown(0);
      }
      return true;
    }
    if (wifi !== null) {
      setWifi(null);
      return true;
    }
    if (corner) {
      setCorner(null);
      return true;
    }
    if (zone === "shelf") return false;
    if (browsing && search !== null) {
      look(null);
      return true;
    }
    sulk();
    if (browsing) {
      leaveLibrary();
      return true;
    }
    if (zone === "actions" || zone === "media") {
      memory.openPage = null;
      remember();
    }
    if (zone === "actions" || zone === "media") {
      returning.current = !!guest && memory.lastLibrary.within;
      setGuest(null);
    }
    setZone(
      zone === "viewer"
        ? "media"
        : zone === "options" || zone === "trophies"
          ? "actions"
          : guest && memory.lastLibrary.within
            ? "library"
            : "shelf",
    );
    return true;
  };

  return { press, back };
}
