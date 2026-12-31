// CSS: bottom row of covers.
// Class names used here are set in: ../../home/parts/shelf.tsx
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { rem, round, txt } from "../../core/unit.ts";

export const shelfCss = `.aster-home .shelf { transition: opacity var(--aster-t-cover) ease, transform var(--aster-t-page) var(--aster-rail); position: absolute; left: ${rem(4.5)}; right: 0; bottom: ${rem(1.5)}; height: ${rem(21)}; outline: none; }
.aster-home .shelf-slot {
  position: absolute; left: 0; bottom: 0; width: ${rem(10.2)}; transform-origin: 0 100%;
  transition: transform var(--aster-t-cover) var(--aster-rail), opacity var(--aster-t-cover) ease; will-change: transform;
}
.aster-home .cover-frame {
  position: relative; aspect-ratio: 2 / 3; overflow: hidden; border-radius: ${round(1.25)}; background: #1b1b1e; transform-origin: 50% 100%;
  box-shadow: 0 ${rem(0.5)} ${rem(1.5)} ${rem(-1)} rgb(0 0 0 / .6), inset 0 0 0 1px var(--aster-line); transition: box-shadow .25s var(--aster-settle);
}
.aster-home .is-focused .cover-frame { box-shadow: 0 0 0 ${rem(0.2)} var(--aster-accent), 0 0 ${rem(1.1)} color-mix(in oklab, var(--aster-accent) 30%, transparent), 0 ${rem(1.25)} ${rem(3)} ${rem(-1)} rgb(0 0 0 / .7); }
.aster-home [data-dir="r"] .is-focused .cover-frame { animation: aster-tilt-r .9s; }
.aster-home [data-dir="l"] .is-focused .cover-frame { animation: aster-tilt-l .9s; }
.aster-home .cover-img { display: block; width: 100%; height: 100%; object-fit: cover; }
.aster-home .is-uninstalled .cover-img { filter: saturate(.35) brightness(.62); }
.aster-home .is-uninstalled.is-focused .cover-img { filter: saturate(.7) brightness(.85); }
.aster-home .cover-art { position: absolute; inset: 0; }
.aster-home .cover-art > .avh-cap-badge { left: ${rem(0.6)}; bottom: ${rem(0.6)}; max-width: calc(100% - ${rem(1.2)}); font-size: ${txt(0.78)}; line-height: 1.5; letter-spacing: 0; }
.aster-home .cover-art > .avh-cap-badge img { height: ${rem(0.9)}; }
.aster-home .cover-frame:has(.avh-cap-badge) .lib-from { top: ${rem(0.6)}; bottom: auto; }
.aster-home .cover-gloss { position: absolute; inset: 0; opacity: 0; transition: opacity .4s ease; background: linear-gradient(145deg, rgb(255 255 255 / .26) 0%, rgb(255 255 255 / .06) 22%, transparent 40%), linear-gradient(0deg, rgb(0 0 0 / .28), transparent 26%); }
.aster-home .is-focused .cover-gloss { opacity: .55; }
.aster-home .cover-placeholder { position: absolute; inset: 0; display: flex; align-items: flex-end; padding: ${rem(1)}; font-size: ${txt(1.1)}; font-weight: 600; line-height: 1.15; }
.aster-home .cover-placeholder > span { display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; }
`;
