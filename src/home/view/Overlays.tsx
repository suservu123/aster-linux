// What covers the screen: game page, achievements, "tonight", options menu, picture viewer.
//
// Uses: ../../animation/motion.tsx, ../TonightReel.tsx, ../memory.ts, ../parts/shelf.tsx, ./props.ts,
//   ../../pages/GamePage.tsx, ../../pages/TrophyRoom.tsx
// Used by: ../Home.tsx

import { GamePage, Options, Viewer } from "../../pages/GamePage";

import { Presence } from "../../animation/motion";

import { Tonight } from "../TonightReel";

import { TrophyRoom } from "../../pages/TrophyRoom";

import { coverOf } from "../parts/shelf";

import { clamp } from "../memory.ts";
import type { ViewProps } from "./props.ts";

export function Overlays({ h, a }: ViewProps) {
  const {
    actions,
    answer,
    armed,
    button,
    game,
    here,
    info,
    landed,
    media,
    option,
    options,
    page,
    place,
    reel,
    room,
    setButton,
    setLanded,
    setPlace,
    setShot,
    setZone,
    shot,
    sound,
    zone,
  } = h;
  const { answerTonight, pick } = a;
  return (
    <>
      <Presence>
        {page && game && (
          <GamePage
            actions={actions}
            info={info}
            action={here && zone === "actions" ? clamp(button, actions.length) : -1}
            shot={here && zone === "media" ? shot : -1}
            onAction={(i) => {
              setZone("actions");
              setButton(i);
              actions[i].run();
            }}
            onShot={(i) => {
              setShot(i);
              setZone("viewer");
            }}
          />
        )}
      </Presence>
      <Presence>
        {zone === "trophies" && game && (
          <TrophyRoom
            name={game.name}
            all={room ?? undefined}
            place={place}
            focused={here}
            onPick={(side, at) => setPlace({ ...place, side, [side]: at })}
          />
        )}
      </Presence>
      <Presence>
        {zone === "tonight" && (
          <Tonight
            reel={reel}
            landed={landed}
            at={here ? answer : -1}
            cover={coverOf}
            onLanded={() => setLanded(true)}
            onPick={answerTonight}
          />
        )}
      </Presence>
      <Presence>{zone === "options" && <Options items={options} at={option} armed={armed} onPick={pick} />}</Presence>
      <Presence>
        {zone === "viewer" && media[shot] && <Viewer key={media[shot].thumb} item={media[shot]} sound={sound} />}
      </Presence>
    </>
  );
}
