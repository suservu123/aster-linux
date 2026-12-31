// Applies bass and treble to YouTube sound through the Python backend.
//
// Uses: ../../core/log.ts, ../cinema.ts
// Used by: ./playIn.ts, ../trailer.tsx
// Python: shape_youtube (main.py)

import { callable } from "@decky/api";
import { asking, note } from "../../core/log.ts";
import { liftNow } from "../cinema.ts";

const reach = asking(callable<[string, number, number, number], string>("shape_youtube"));

let reached = false,
  reaching: Promise<void> | undefined,
  next: Document | undefined;

// YouTube's frame is closed to this page, so its sound is changed from outside, by the Python backend.
// If that fails the sound plays unchanged.
export function shapeYouTube(doc: Document) {
  if (!reached && !liftNow().bass) return;
  next = doc;
  reaching ??= (async () => {
    while (next) {
      const { bass, treble, level } = liftNow(),
        { title } = next;
      next = undefined;
      try {
        const said = await reach(title, bass, treble, level);
        reached ||= said.includes("shaped");
        note(`YouTube sound: ${said}`);
      } catch (error) {
        note("YouTube sound left as it is", error);
      }
    }
    reaching = undefined;
  })();
}
