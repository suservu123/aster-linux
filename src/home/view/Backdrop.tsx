// The background: art, trailer and shading.
//
// Uses: ../../animation/motion.tsx, ./props.ts, ../../video/trailer.tsx
// Used by: ../Home.tsx

import { Presence } from "../../animation/motion";

import { Trailer } from "../../video/trailer";

import type { ViewProps } from "./props.ts";

export function Backdrop({ h }: ViewProps) {
  const { quiet, rests, scenes, sound, stage, top, trailers, youtube } = h;
  return (
    <>
      <div className="bg">
        {scenes.map((scene) => (
          <div key={scene.serial} className={`bg-layer${scene.ready ? " is-ready" : ""}`}>
            {scene.hero && <div className="bg-image" style={{ backgroundImage: `url("${scene.hero}")` }} />}
            {trailers && (
              <Presence shown={!quiet}>
                <Trailer
                  key={rests.current.count}
                  game={scene.game}
                  sound={sound}
                  youtube={youtube}
                  leaving={quiet || scene !== top}
                  stage={stage}
                />
              </Presence>
            )}
          </div>
        ))}
        <div ref={stage} className="bg-layer" />
        <div className="bg-shade" />
        <div className="bg-page-shade" />
        <div className="bg-grain" />
      </div>
    </>
  );
}
