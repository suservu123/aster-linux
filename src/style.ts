// From Aster's src/styles.css and src/aster.css. Aster scales with the root font size; Steam owns that
// one here, so --aster-r stands in for Aster's rem, with a floor that keeps text readable on a handheld.
// Every variable needs the prefix: Steam registers short names with a type, such as --r as an <angle>.
const rem = (n: number) => `calc(var(--aster-r) * ${n})`;

export const css = `
.aster-home, .aster-launch {
  --aster-r: max(min(0.8333vw, 1.4815vh), 12px);
  --aster-ink: #f4f4f1; --aster-ink-2: rgb(244 244 241 / .72); --aster-ink-3: rgb(244 244 241 / .56);
  --aster-line: rgb(244 244 241 / .10); --aster-accent: #ffcf12;
  --aster-settle: cubic-bezier(.16, 1, .3, 1); --aster-rail: cubic-bezier(.2, .8, .2, 1);
}
.aster-home {
  position: absolute; inset: 0; max-height: 100vh; overflow: hidden; background: #0b0b0c; color: var(--aster-ink);
}
.aster-home * { box-sizing: border-box; }
.aster-home :is(.bg, .bg-layer, .bg-shade, .bg-grain, .hero-layer) { position: absolute; inset: 0; pointer-events: none; }
.aster-home .bg-layer { animation: aster-bg-in 1.1s var(--aster-settle) both; will-change: transform, opacity; }
.aster-home .bg-image { position: absolute; inset: 0; background-size: cover; background-position: 66% 22%; }
.aster-home .bg-trailer {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 66% 22%;
  opacity: 0; transition: opacity .8s ease;
}
.aster-home .bg-trailer.is-shown { opacity: 1; }
.aster-home .bg-shade { background:
  linear-gradient(180deg, rgb(11 11 12 / .6) 0%, rgb(11 11 12 / 0) 18%),
  linear-gradient(90deg, rgb(11 11 12 / .92) 0%, rgb(11 11 12 / .74) 32%, rgb(11 11 12 / .3) 58%, rgb(11 11 12 / 0) 72%),
  linear-gradient(0deg, rgb(11 11 12 / .97) 0%, rgb(11 11 12 / .7) 24%, rgb(11 11 12 / 0) 50%); }
.aster-home .bg-grain { opacity: .05; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"); }

.aster-home .hero {
  position: absolute; left: ${rem(4.5)}; top: ${rem(6)}; bottom: ${rem(29)}; width: ${rem(74)};
  display: flex; flex-direction: column; justify-content: center; align-items: flex-start;
}
.aster-home .hero > * { animation: aster-item-in .55s var(--aster-rail) both; }
.aster-home .hero > :nth-child(2) { animation-delay: 45ms; }
.aster-home .hero > :nth-child(3) { animation-delay: 90ms; }
.aster-home .hero-layer { transition: opacity .16s ease, transform .16s ease; }
.aster-home .hero-layer.is-leaving { opacity: 0; transform: translateX(-16px); }
.aster-home .hero-eyebrow { margin-bottom: ${rem(2.4)}; font-size: ${rem(1)}; font-weight: 650; letter-spacing: .16em; text-transform: uppercase; color: var(--aster-ink-3); }
.aster-home .hero-title { margin-bottom: ${rem(2.8)}; }
.aster-home .hero-logo { display: block; max-height: min(${rem(13.5)}, 27vh); max-width: min(${rem(46)}, 40vw); object-fit: contain; }
.aster-home .hero-name { font-size: ${rem(5)}; font-weight: 700; line-height: 1.05; letter-spacing: -.03em; }
.aster-home .hero-stats { display: flex; }
.aster-home .stat { padding-right: ${rem(2.8)}; }
.aster-home .stat + .stat { padding-left: ${rem(2.8)}; box-shadow: inset 1px 0 0 rgb(244 244 241 / .18); }
.aster-home .stat-value { font-size: ${rem(2.5)}; font-weight: 380; letter-spacing: -.03em; line-height: 1; white-space: nowrap; font-variant-numeric: tabular-nums; }
.aster-home .stat-label { margin-top: ${rem(0.6)}; font-size: ${rem(0.95)}; font-weight: 650; letter-spacing: .12em; text-transform: uppercase; white-space: nowrap; color: var(--aster-ink-3); }

.aster-home .shelf { position: absolute; left: ${rem(4.5)}; right: 0; bottom: ${rem(5.8)}; height: ${rem(21)}; outline: none; }
.aster-home .shelf-slot {
  position: absolute; left: 0; bottom: 0; width: ${rem(10.2)}; transform-origin: 0 100%;
  transition: transform .38s var(--aster-rail), opacity .3s ease; will-change: transform;
}
.aster-home .cover-frame {
  position: relative; aspect-ratio: 2 / 3; overflow: hidden; border-radius: ${rem(1.25)}; background: #1b1b1e; transform-origin: 50% 100%;
  box-shadow: 0 ${rem(0.5)} ${rem(1.5)} ${rem(-1)} rgb(0 0 0 / .6), inset 0 0 0 1px var(--aster-line); transition: box-shadow .25s var(--aster-settle);
}
.aster-home .is-focused .cover-frame { box-shadow: 0 0 0 ${rem(0.2)} var(--aster-ink), 0 0 ${rem(1.1)} color-mix(in oklab, var(--aster-accent) 30%, transparent), 0 ${rem(1.25)} ${rem(3)} ${rem(-1)} rgb(0 0 0 / .7); }
.aster-home [data-dir="r"] .is-focused .cover-frame { animation: aster-tilt-r .9s; }
.aster-home [data-dir="l"] .is-focused .cover-frame { animation: aster-tilt-l .9s; }
.aster-home .cover-img { display: block; width: 100%; height: 100%; object-fit: cover; }
.aster-home .is-uninstalled .cover-img { filter: saturate(.35) brightness(.62); }
.aster-home .is-uninstalled.is-focused .cover-img { filter: saturate(.7) brightness(.85); }
.aster-home .cover-gloss { position: absolute; inset: 0; opacity: 0; transition: opacity .4s ease; background: linear-gradient(145deg, rgb(255 255 255 / .26) 0%, rgb(255 255 255 / .06) 22%, transparent 40%), linear-gradient(0deg, rgb(0 0 0 / .28), transparent 26%); }
.aster-home .is-focused .cover-gloss { opacity: .55; }
.aster-home .cover-placeholder { position: absolute; inset: 0; display: flex; align-items: flex-end; padding: ${rem(1)}; font-size: ${rem(1.1)}; font-weight: 600; line-height: 1.15; }
.aster-home .library-card { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${rem(1.1)}; color: var(--aster-ink-2); font-size: ${rem(0.9)}; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; }
.aster-home .library-card svg { width: ${rem(2.6)}; height: ${rem(2.6)}; fill: currentColor; }

.aster-launch { position: fixed; inset: 0; z-index: 10000; overflow: hidden; pointer-events: none; background: #000; animation: aster-fade-in .3s ease both; transition: opacity .6s ease; }
.aster-launch.is-empty { display: none; }
.aster-launch.is-leaving { opacity: 0; }
.aster-launch .launch-art { position: absolute; inset: 0; background-size: cover; background-position: 66% 22%; animation: aster-art-in 1.1s var(--aster-settle) .15s both; }
.aster-launch .launch-center { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.aster-launch .launch-logo { visibility: hidden; max-width: 40vw; max-height: 30vh; object-fit: contain; will-change: transform; filter: drop-shadow(0 .5vw 1.5vw rgb(0 0 0 / .6)); }
.aster-launch .launch-name { font-size: ${rem(5)}; font-weight: 700; color: var(--aster-ink); text-shadow: 0 .3vw 1.2vw #000; }

@keyframes aster-fade-in { from { opacity: 0; } }
@keyframes aster-art-in { from { opacity: 0; transform: scale(1.06); } }
@keyframes aster-bg-in { from { opacity: 0; transform: scale(1.09); } }
@keyframes aster-item-in { from { opacity: 0; transform: translateX(28px); } }
@keyframes aster-tilt-r {
  0% { transform: perspective(60em) rotateY(-16deg); animation-timing-function: cubic-bezier(.15,.55,.49,1); }
  34% { transform: perspective(60em) rotateY(5deg); animation-timing-function: cubic-bezier(.4,0,.53,1); }
  66% { transform: perspective(60em) rotateY(-1.5deg); }
  100% { transform: perspective(60em) rotateY(0); }
}
@keyframes aster-tilt-l {
  0% { transform: perspective(60em) rotateY(16deg); animation-timing-function: cubic-bezier(.15,.55,.49,1); }
  34% { transform: perspective(60em) rotateY(-5deg); animation-timing-function: cubic-bezier(.4,0,.53,1); }
  66% { transform: perspective(60em) rotateY(1.5deg); }
  100% { transform: perspective(60em) rotateY(0); }
}
@media (prefers-reduced-motion: reduce) {
  .aster-home *, .aster-home, .aster-launch *, .aster-launch { animation: none !important; transition: none !important; }
}
`;
