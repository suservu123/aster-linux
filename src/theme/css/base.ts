// CSS: root, background and film layers.
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { UNIT } from "../../core/unit.ts";

export const baseCss = `
.aster-home, .aster-launch {
  --aster-u: ${UNIT}; --aster-r: var(--aster-u);
  --aster-base: 11 11 12; --aster-panel: 28 28 31; --aster-glass: 1; --aster-ink: #f4f4f1; --aster-ink-2: rgb(244 244 241 / .72); --aster-ink-3: rgb(244 244 241 / .56);
  --aster-line: rgb(244 244 241 / .10); --aster-accent: #ffcf12;
  --aster-settle: cubic-bezier(.16, 1, .3, 1); --aster-t-focus: .15s; --aster-t-cover: .23s; --aster-t-pop: .2s; --aster-t-tab: .25s; --aster-t-page: .38s; --aster-rail: cubic-bezier(.2, .8, .2, 1);
}
.aster-home, .aster-launch { font-family: "Google Sans Variable", "Motiva Sans", system-ui, sans-serif; }
.aster-home {
  position: absolute; inset: 0 0 auto; height: 100vh; overflow: hidden; background: rgb(var(--aster-base)); color: var(--aster-ink);
}
.aster-home:not(.is-visitor) { container: aster / size; font-size: var(--aster-r); }
.aster-home > * { font-size: 16px; }
.aster-home * { box-sizing: border-box; }
.aster-home :is(.bg, .bg-layer, .bg-shade, .bg-grain, .hero-layer) { position: absolute; inset: 0; pointer-events: none; }
.aster-home .bg-layer { animation: aster-bg-in 1.1s var(--aster-settle) both; will-change: transform, opacity; }
.aster-home .bg-image { position: absolute; inset: 0; background-size: cover; background-position: 66% 22%; }
.aster-home :is(.bg-trailer, .viewer-movie) { position: absolute; inset: 0; }
.aster-home .film { position: absolute; inset: 0; opacity: 0; transform: scale(1.05); transition: opacity var(--aster-t-film, 1.1s) cubic-bezier(.45, 0, .25, 1), transform 2.4s var(--aster-settle); }
.aster-home .film.is-shown { opacity: 1; transform: none; }
.aster-home .film > * { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 66% 22%; }
.aster-home .viewer-movie .film { transform: none; transition-duration: .5s; background: #000; }
.aster-home .viewer-movie .film > * { object-fit: contain; object-position: center; }
.aster-home .bg-page-shade { position: absolute; inset: 0; opacity: 0; transition: opacity var(--aster-t-page) ease; background: linear-gradient(0deg, rgb(var(--aster-base)) 0%, rgb(var(--aster-base) / .86) 36%, rgb(var(--aster-base) / 0) 74%); }
.aster-home.is-page .bg-page-shade { opacity: 1; }
.aster-home .bg-shade { background:
  linear-gradient(180deg, rgb(var(--aster-base) / .6) 0%, rgb(var(--aster-base) / 0) 18%),
  linear-gradient(90deg, rgb(var(--aster-base) / .92) 0%, rgb(var(--aster-base) / .74) 32%, rgb(var(--aster-base) / .3) 58%, rgb(var(--aster-base) / 0) 72%),
  linear-gradient(0deg, rgb(var(--aster-base) / .97) 0%, rgb(var(--aster-base) / .7) 24%, rgb(var(--aster-base) / 0) 50%); }
.aster-home .bg-grain { opacity: .05; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"); }

`;
