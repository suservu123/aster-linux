// L1 / R1 change the Library tab, L2 / R2 turn a page.
//
// Uses: ../../animation/eye/signals.ts, ../Launch.tsx, ./actions.ts, ../memory.ts, ../view/types.ts,
//   ../../library/Library.tsx, ../../library/tabs.ts, ../../video/sounds.ts
// Used by: ../Home.tsx, ../view/props.ts

import { GamepadButton, type GamepadEvent } from "@decky/ui";

import { lookAt } from "../../animation/eye/signals";

import { rowsSeen } from "../../library/Library";

import { turnPage } from "../../library/tabs";
import { isLaunching } from "../Launch";

import { sound as play } from "../../video/sounds";

import type { HomeActions } from "./actions.ts";
import type { HomeView } from "../view/types.ts";
import { memory } from "../memory.ts";

export function makePaging(h: HomeView, a: HomeActions) {
  const { browsing, cardAt, cards, columns, gridOf, here, root, search, setCard, setTip, tabAt, typing, wifi, zone } =
    h;
  const { bump, turnTo } = a;
  const leaf = (way: number) => {
    if (!here || wifi !== null || zone !== "library" || typing || !cards.length || isLaunching()) return false;
    const next = turnPage(
      cardAt,
      cards.length,
      way,
      rowsSeen(root.current!.querySelector<HTMLElement>(gridOf)!, columns),
      columns,
    );
    memory.tipTold = true;
    setTip(false);
    lookAt(0, way);
    if (next === cardAt) bump(0, way);
    else {
      play("move", 0, way);
      setCard(next);
    }
    return true;
  };
  const onButton = (event: GamepadEvent) => {
    const way =
      event.detail.button === GamepadButton.TRIGGER_LEFT
        ? -1
        : event.detail.button === GamepadButton.TRIGGER_RIGHT
          ? 1
          : 0;
    if (way) return !!event.detail.is_repeat || leaf(way);
    const step =
      event.detail.button === GamepadButton.BUMPER_LEFT
        ? -1
        : event.detail.button === GamepadButton.BUMPER_RIGHT
          ? 1
          : 0;
    if (!browsing || !step || search !== null) return false;
    lookAt(step, 0);
    turnTo(tabAt + step);
    return true;
  };

  return { leaf, onButton };
}
