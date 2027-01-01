// L1 / R1 change the Library tab, L2 / R2 turn a page.
//
// Uses: ../../animation/eye/signals.ts, ../../animation/launch/Launch.tsx, ../../core/i18n.ts, ../../core/settings.ts,
//   ./actions.ts, ../memory.ts, ../view/types.ts, ../../library/Library.tsx, ../../library/tabs.ts,
//   ../../video/sounds.ts
// Used by: ../Home.tsx, ../view/props.ts

import { GamepadButton, type GamepadEvent } from "@decky/ui";

import { lookAt } from "../../animation/eye/signals";

import { rowsSeen } from "../../library/Library";

import { jumpSection, sectionOf, turnPage } from "../../library/tabs";
import { currentSettings } from "../../core/settings";
import { t, locale } from "../../core/i18n";
import type { Sort } from "../../library/tabs";
import { isLaunching } from "../../animation/launch/Launch";

import { sound as play } from "../../video/sounds";

import type { HomeActions } from "./actions.ts";
import type { HomeView } from "../view/types.ts";
import { memory } from "../memory.ts";

function sectionName(section: string, lastPlayed: number, sort: Sort): string {
  if (sort === "name") return section;
  if (sort === "mostPlayed") return `${section} h+`;
  if (sort === "size") return `${section} GB+`;
  if (!section) return t("neverPlayed");
  return new Date(lastPlayed * 1000).toLocaleDateString(locale, { month: "long", year: "numeric" });
}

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
  // L2 / R2 and a held D-pad: on to the next section, saying which. With nothing to divide, a page.
  const jump = (way: number) => {
    const { sort } = currentSettings(),
      sections = cards.map((game) => sectionOf(game, sort));
    if (search !== null || new Set(sections).size < 2) return leaf(way);
    if (!here || wifi !== null || zone !== "library" || typing || isLaunching()) return false;
    const next = jumpSection(sections, cardAt, way);
    memory.tipTold = true;
    setTip(false);
    lookAt(0, way);
    if (next === cardAt) return (bump(0, way), true);
    play("move", 0, way);
    setCard(next);
    const badge = root.current!.querySelector<HTMLElement>(".lib-jump");
    if (badge) {
      badge.textContent = sectionName(sections[next], cards[next].lastPlayed, sort);
      badge.getAnimations().forEach((one) => one.cancel());
      badge.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], 900);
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
    if (way) return !!event.detail.is_repeat || jump(way);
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

  return { leaf, jump, onButton };
}
