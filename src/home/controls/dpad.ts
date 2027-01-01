// D-pad, stick, arrows and swipes (see ../../input/hand.tsx): moves the focus.
//
// Uses: ../../animation/eye/signals.ts, ../../animation/launch/Launch.tsx, ../../components/corner/places.tsx,
//   ./actions.ts, ../memory.ts, ../view/types.ts, ../../input/hand.tsx, ../../library/AddGame.tsx,
//   ../../library/Library.tsx, ../../library/tabs.ts, ../../video/sounds.ts
// Used by: ../Home.tsx, ../view/props.ts

import { dropPill, pillAt, takePill } from "../../input/hand.tsx";
import { GamepadButton, type GamepadEvent } from "@decky/ui";

import { besideCorner, cornerPlaces, type CornerButton } from "../../components/corner/places";

import { lookAt } from "../../animation/eye/signals";

import { rowsSeen } from "../../library/Library";

import { panelStep, stepGrid } from "../../library/tabs";
import { isLaunching } from "../../animation/launch/Launch";

import { canAdd } from "../../library/AddGame";

import { sound as play } from "../../video/sounds";

import type { HomeActions } from "./actions.ts";
import type { HomeView } from "../view/types.ts";
import { memory, clamp } from "../memory.ts";

export function makeDpad(h: HomeView, a: HomeActions, jump: (way: number) => boolean) {
  const {
    actions,
    add,
    addAt,
    adding,
    answer,
    bumped,
    button,
    buttons,
    cardAt,
    cards,
    columns,
    corner,
    games,
    gridOf,
    index,
    landed,
    media,
    option,
    options,
    page,
    place,
    plus,
    room,
    root,
    search,
    setAdding,
    setAnswer,
    setArmed,
    setButton,
    setCard,
    setCorner,
    setOption,
    setPlace,
    setPlus,
    setShot,
    setTip,
    setTyping,
    setWifi,
    setZone,
    shot,
    spot,
    tabAt,
    tabs,
    typing,
    wifi,
    wifiAt,
    wifiRows,
    zone,
  } = h;
  const { bump, select, turnTo } = a;
  const onDirection = (event: GamepadEvent) => {
    if (isLaunching()) return true;
    bumped.current = false;
    // A D-pad held up or down in the Library moves on by section once it has run a few rows.
    const way =
      event.detail.button === GamepadButton.DIR_UP ? -1 : event.detail.button === GamepadButton.DIR_DOWN ? 1 : 0;
    memory.held = way && event.detail.is_repeat ? memory.held + 1 : 0;
    if (memory.held >= 5 && h.zone === "library" && !corner && !typing && jump(way)) return true;
    const { DIR_LEFT, DIR_RIGHT, DIR_UP, DIR_DOWN } = GamepadButton,
      { button } = event.detail;
    if (pillAt(h.root.current)) {
      if (button === DIR_UP || button === DIR_LEFT) dropPill(h.root.current);
      return true;
    }
    const handled = steer(event);
    if (!bumped.current)
      play("move", +(button === DIR_RIGHT) - +(button === DIR_LEFT), +(button === DIR_DOWN) - +(button === DIR_UP));
    return handled;
  };
  const steer = (event: GamepadEvent) => {
    const key = event.detail.button;
    const down = key === GamepadButton.DIR_UP ? -1 : key === GamepadButton.DIR_DOWN ? 1 : 0;
    const step = key === GamepadButton.DIR_LEFT ? -1 : key === GamepadButton.DIR_RIGHT ? 1 : 0;
    lookAt(step, down);
    const stuck = () => {
      bump(step, down);
      // Below the last thing on screen is the Back pill, when the pointer or the keys have it showing.
      if (down > 0) takePill(h.root.current);
    };
    if (wifi !== null) {
      if (clamp(wifiAt + down, wifiRows.length) === wifiAt) stuck();
      else setWifi(wifiAt + down);
      return true;
    }
    if (adding !== null) {
      const to = panelStep(addAt, step, down, add.list, add.chosen);
      if (to === addAt) stuck();
      else setAdding(to);
      return true;
    }
    if (corner) {
      const below: CornerButton[] = cornerPlaces(spot).map(([one]) => one),
        row: CornerButton[] = below.includes(corner) ? below : buttons;
      const next = besideCorner(buttons, corner, step, spot);
      const beside = zone === "tabs" || (zone === "library" && search === null);
      if (beside && ((corner === "eye" && step > 0) || (next === "eye" && step < 0))) {
        setCorner(null);
        setZone("tabs");
      } else if (down > 0 && row === below && zone === "tabs") {
        setCorner(null);
        setZone("library");
      } else if (down > 0)
        setCorner(row === buttons && corner !== "eye" ? (spot === "home" ? "library" : "home") : null);
      else if (down < 0 && row !== buttons) setCorner(buttons[buttons.length - 1]);
      else if (step && next) setCorner(next);
      else stuck();
      return true;
    }
    if (typing) {
      if (down > 0 && search?.trim()) setTyping(false);
      return true;
    }
    if (zone === "tabs") {
      if (step > 0 && !plus && canAdd() && tabAt >= tabs.length - 1) setPlus(true);
      else if (step > 0 && (plus || tabAt >= tabs.length - 1)) setCorner("wifi");
      else if (step < 0 && plus) setPlus(false);
      else if (step < 0 && !tabAt) setCorner("eye");
      else if (step) turnTo(tabAt + step);
      else if (down < 0) setCorner("eye");
      else if (down > 0) setZone("library");
      return true;
    }
    if (zone === "library") {
      const next = stepGrid(cardAt, cards.length, step, down, columns);
      if (next === null) search === null ? setZone("tabs") : setTyping(true);
      else if (next === cardAt) stuck();
      else {
        setCard(next);
        if (
          down > 0 &&
          !memory.tipTold &&
          search === null &&
          Math.ceil(cards.length / columns) > rowsSeen(root.current!.querySelector<HTMLElement>(gridOf)!, columns)
        )
          setTip(true);
      }
      return true;
    }
    if (zone === "options") {
      if (clamp(option + down, options.length) === option) stuck();
      else {
        setOption((now) => clamp(now + down, options.length));
        setArmed(false);
      }
      return true;
    }
    if (zone === "tonight") {
      if (landed && step && clamp(answer + step, 2) !== answer) setAnswer(answer + step);
      else stuck();
      return true;
    }
    if (zone === "trophies") {
      const side = step < 0 ? "locked" : step > 0 ? "done" : place.side,
        length = room?.[side].length ?? 0;
      const next = clamp(place[side] + down, length);
      if (!length || (side === place.side && next === place[side])) stuck();
      else setPlace({ ...place, side, [side]: next });
      return true;
    }
    if (step) {
      const [at, length, go] =
        zone === "actions"
          ? ([clamp(button, actions.length), actions.length, setButton] as const)
          : page
            ? ([shot, media.length, setShot] as const)
            : ([index, games.length + 2, select] as const);
      if (clamp(at + step, length) === at) stuck();
      else go(at + step);
      return true;
    }
    if (key === GamepadButton.DIR_DOWN && zone === "actions" && media.length) setZone("media");
    else if (key === GamepadButton.DIR_UP && zone === "media") setZone("actions");
    else if (key === GamepadButton.DIR_UP) setCorner(buttons[0]);
    else stuck();
    return true;
  };

  return { onDirection };
}
