// From Aster's src/styles.css and src/aster.css. Aster scales with the root font size; Steam owns that
// one here, so --aster-r stands in for Aster's rem, with a floor that keeps text readable on a handheld.
// Every variable needs the prefix: Steam registers short names with a type, such as --r as an <angle>.
const rem = (n: number) => `calc(var(--aster-r) * ${n})`;

/** For the Home alone, not the launch effect, which is always mounted: Steam's bottom bar gives its room to the picture, and its corner icons stay. */
export const barsCss = `
#Footer { display: none !important; }
#header { --gamepadui-header-opacity: 1 !important; --gamepadui-header-background-opacity: 0 !important; }
`;

export const css = `
.aster-home, .aster-launch {
  --aster-r: max(min(0.8333vw, 1.4815vh), 12px);
  --aster-ink: #f4f4f1; --aster-ink-2: rgb(244 244 241 / .72); --aster-ink-3: rgb(244 244 241 / .56);
  --aster-line: rgb(244 244 241 / .10); --aster-accent: #ffcf12;
  --aster-settle: cubic-bezier(.16, 1, .3, 1); --aster-rail: cubic-bezier(.2, .8, .2, 1);
}
.aster-home {
  position: absolute; inset: 0 0 auto; height: 100vh; overflow: hidden; background: #0b0b0c; color: var(--aster-ink);
}
.aster-home * { box-sizing: border-box; }
.aster-home :is(.bg, .bg-layer, .bg-shade, .bg-grain, .hero-layer) { position: absolute; inset: 0; pointer-events: none; }
.aster-home .bg-layer { animation: aster-bg-in 1.1s var(--aster-settle) both; will-change: transform, opacity; }
.aster-home .bg-image { position: absolute; inset: 0; background-size: cover; background-position: 66% 22%; }
.aster-home :is(.bg-trailer, .viewer-movie) { position: absolute; inset: 0; }
.aster-home .film { position: absolute; inset: 0; opacity: 0; transform: scale(1.05); transition: opacity 1.1s cubic-bezier(.45, 0, .25, 1), transform 2.4s var(--aster-settle); }
.aster-home .film.is-shown { opacity: 1; transform: none; }
.aster-home .film > * { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 66% 22%; }
.aster-home .viewer-movie .film { transform: none; transition-duration: .5s; background: #000; }
.aster-home .viewer-movie .film > * { object-fit: contain; object-position: center; }
.aster-home .bg-page-shade { position: absolute; inset: 0; opacity: 0; transition: opacity .45s ease; background: linear-gradient(0deg, #0b0b0c 0%, rgb(11 11 12 / .86) 36%, rgb(11 11 12 / 0) 74%); }
.aster-home.is-page .bg-page-shade { opacity: 1; }
.aster-home .bg-shade { background:
  linear-gradient(180deg, rgb(11 11 12 / .6) 0%, rgb(11 11 12 / 0) 18%),
  linear-gradient(90deg, rgb(11 11 12 / .92) 0%, rgb(11 11 12 / .74) 32%, rgb(11 11 12 / .3) 58%, rgb(11 11 12 / 0) 72%),
  linear-gradient(0deg, rgb(11 11 12 / .97) 0%, rgb(11 11 12 / .7) 24%, rgb(11 11 12 / 0) 50%); }
.aster-home .bg-grain { opacity: .05; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"); }

.aster-home .eye { position: absolute; z-index: 1; top: 20px; width: 38px; height: 38px; transform: translateY(-50%); transition: right .3s ease; filter: drop-shadow(0 1px 4px rgb(0 0 0 / .5)); }
.aster-home .eye svg { display: block; width: 100%; height: 100%; overflow: visible; transition: transform .1s ease; }
.aster-home .eye.is-blinking svg { transform: scaleY(.08); }
.aster-home .eye-dot { transition: transform .16s ease-out; }
.aster-home .hero {
  position: absolute; left: ${rem(4.5)}; top: ${rem(8)}; width: ${rem(74)};
  display: flex; flex-direction: column; justify-content: center; align-items: flex-start;
}
.aster-home .hero > * { animation: aster-item-in .55s var(--aster-rail) both; }
.aster-home .hero > :nth-child(2) { animation-delay: 45ms; }
.aster-home .hero > :nth-child(3) { animation-delay: 90ms; }
.aster-home .hero-layer { transition: opacity .16s ease, transform .16s ease; }
.aster-home .hero-layer.is-leaving { opacity: 0; transform: translateX(-16px); }
.aster-home .hero-eyebrow { margin-bottom: ${rem(2.4)}; font-size: ${rem(1)}; font-weight: 650; letter-spacing: .16em; text-transform: uppercase; color: var(--aster-ink-3); }
.aster-home .hero-title { margin-bottom: ${rem(2.8)}; }
.aster-home .hero-logo { display: block; max-height: min(${rem(19)}, 32vh); max-width: min(${rem(56)}, 48vw); object-fit: contain; }
/* Little is known about the game: its logo takes the room. */
.aster-home .hero.is-sparse .hero-logo { max-height: min(${rem(25)}, 42vh); max-width: min(${rem(68)}, 58vw); }
.aster-home .hero.is-sparse .hero-name { font-size: ${rem(7.5)}; max-width: 60vw; }
.aster-home .hero-name { font-size: ${rem(5)}; font-weight: 700; line-height: 1.05; letter-spacing: -.03em; }
.aster-home .hero-stats { display: flex; }
.aster-home .stat { padding-right: ${rem(2.8)}; }
.aster-home .stat + .stat { padding-left: ${rem(2.8)}; box-shadow: inset 1px 0 0 rgb(244 244 241 / .18); }
.aster-home .stat-value { font-size: ${rem(2.5)}; font-weight: 380; letter-spacing: -.03em; line-height: 1; white-space: nowrap; font-variant-numeric: tabular-nums; }
.aster-home .stat-value svg { width: .72em; height: .72em; margin-right: .32em; vertical-align: -.04em; color: var(--aster-ink-3); }
.aster-home .stat-label { margin-top: ${rem(0.6)}; font-size: ${rem(0.95)}; font-weight: 650; letter-spacing: .12em; text-transform: uppercase; white-space: nowrap; color: var(--aster-ink-3); }

.aster-home.is-page .hero { top: ${rem(4)}; bottom: ${rem(35)}; }
.aster-home.is-page .hero-logo { max-height: ${rem(9)}; max-width: ${rem(34)}; }
.aster-home.is-page .hero.is-sparse .hero-logo { max-height: ${rem(14.5)}; max-width: ${rem(52)}; }
.aster-home.is-page .hero.is-sparse .hero-name { font-size: ${rem(5.5)}; }
.aster-home.is-page .hero.is-bare .hero-logo { max-height: ${rem(18)}; max-width: ${rem(60)}; }
.aster-home.is-page .hero.is-bare .hero-name { font-size: ${rem(7)}; }
.aster-home.is-page .hero.is-bare { bottom: ${rem(31)}; }
.aster-home.is-page :is(.hero-eyebrow, .hero-title) { margin-bottom: ${rem(1.8)}; }
.aster-home .pad { position: absolute; inset: 0; outline: none; }
.aster-home.is-page .shelf { opacity: 0; transform: translateY(${rem(3)}); pointer-events: none; }

.aster-home .page-actions { position: absolute; left: ${rem(4.5)}; bottom: ${rem(27.4)}; transition: transform .5s var(--aster-rail); display: flex; gap: ${rem(0.8)}; animation: aster-rise .5s var(--aster-rail) .08s both; }
.aster-home .btn {
  position: relative; display: flex; align-items: center; justify-content: center; gap: ${rem(0.75)}; height: ${rem(4.6)};
  border-radius: ${rem(0.9)}; font-size: ${rem(1.3)}; font-weight: 650; white-space: nowrap; color: var(--aster-ink); background: rgb(28 28 31 / .78);
  box-shadow: inset 0 0 0 1px rgb(244 244 241 / .18); transition: transform .3s var(--aster-rail), background .15s, color .15s;
}
.aster-home .btn svg { width: ${rem(1.8)}; height: ${rem(1.8)}; }
.aster-home .btn-play { min-width: ${rem(16)}; padding: 0 ${rem(2.4)}; }
.aster-home .btn-round { width: ${rem(4.6)}; }
.aster-home .btn.is-focused { transform: scale(1.05); background: var(--aster-ink); color: #0b0b0c; box-shadow: 0 0 ${rem(1.1)} color-mix(in oklab, var(--aster-accent) 30%, transparent); }
.aster-home .btn-tip { position: absolute; top: calc(100% + var(--aster-r) * .5); font-size: ${rem(1)}; font-weight: 600; color: var(--aster-ink); }
.aster-home .page-info { position: absolute; left: ${rem(4.5)}; bottom: ${rem(14.4)}; transition: opacity .3s ease, transform .5s var(--aster-rail); width: ${rem(58)}; max-width: 62vw; animation: aster-rise .5s var(--aster-rail) both; }
.aster-home .page-about { margin: 0 0 ${rem(0.9)}; font-size: ${rem(1.25)}; line-height: 1.4; color: var(--aster-ink); display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }
.aster-home .page-facts { display: flex; gap: ${rem(1.8)}; margin-bottom: ${rem(0.8)}; font-size: ${rem(1.1)}; font-weight: 600; color: var(--aster-ink-2); white-space: nowrap; }
.aster-home .page-features { display: flex; gap: ${rem(0.6)}; }
.aster-home .page-features span { padding: ${rem(0.35)} ${rem(0.8)}; border-radius: ${rem(0.5)}; font-size: ${rem(1)}; white-space: nowrap; color: var(--aster-ink-2); background: rgb(244 244 241 / .09); }
.aster-home .shots { position: absolute; left: 0; right: 0; bottom: ${rem(3)}; transform-origin: 0 100%; transition: transform .5s var(--aster-rail), bottom .5s var(--aster-rail); display: flex; gap: ${rem(1)}; padding: ${rem(0.8)} ${rem(4.5)}; overflow: hidden; animation: aster-rise .55s var(--aster-rail) .06s both; }
/* The pictures come up and grow once they are chosen. */
.aster-home .on-shots .shots { right: 40%; transform: translateY(${rem(-3)}) scale(1.6667); }
.aster-home .on-shots .page-info { opacity: 0; transform: translateY(${rem(-2)}); }
.aster-home .page.is-bare .shots { bottom: ${rem(12.4)}; }
.aster-home .shot { position: relative; flex: none; height: ${rem(9)}; aspect-ratio: 16 / 9; overflow: hidden; border-radius: ${rem(0.9)}; opacity: .62; transition: transform .3s var(--aster-rail), opacity .2s, box-shadow .2s; }
.aster-home .shot img { display: block; width: 100%; height: 100%; object-fit: cover; }
.aster-home .shot.is-focused { opacity: 1; transform: scale(1.06); box-shadow: 0 0 0 ${rem(0.25)} var(--aster-accent), 0 ${rem(1.25)} ${rem(3)} ${rem(-1)} rgb(0 0 0 / .7); }
.aster-home .shot-play { position: absolute; inset: 0; margin: auto; width: ${rem(3.2)}; height: ${rem(3.2)}; border-radius: 50%; display: grid; place-items: center; background: rgb(11 11 12 / .66); box-shadow: inset 0 0 0 1px rgb(244 244 241 / .3); }
.aster-home .shot-play svg { width: ${rem(1.5)}; height: ${rem(1.5)}; }
.aster-home .shot-title { position: absolute; inset: auto ${rem(0.7)} ${rem(0.5)}; font-size: ${rem(0.95)}; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; text-shadow: 0 1px 3px #000; }
.aster-home .options { position: absolute; left: ${rem(4.5)}; bottom: ${rem(35)}; min-width: ${rem(26)}; padding: ${rem(0.8)}; border-radius: ${rem(1.4)}; background: #161619; box-shadow: inset 0 0 0 1px rgb(244 244 241 / .14), 0 ${rem(2)} ${rem(5)} rgb(0 0 0 / .6); animation: aster-rise .3s var(--aster-rail) both; }
.aster-home .options-title { padding: ${rem(0.6)} ${rem(1.2)} ${rem(0.8)}; font-size: ${rem(1)}; font-weight: 650; letter-spacing: .12em; text-transform: uppercase; color: var(--aster-ink-3); }
.aster-home .option { padding: ${rem(1.1)} ${rem(1.2)}; border-radius: ${rem(0.9)}; font-size: ${rem(1.35)}; font-weight: 550; color: var(--aster-ink); }
.aster-home .option.is-focused { background: var(--aster-ink); color: #0b0b0c; }
.aster-home iframe.youtube {
  position: absolute; left: 50%; top: 50%;
  border: 0; pointer-events: none; opacity: 0; transition: opacity 1.1s cubic-bezier(.45, 0, .25, 1);
}
.aster-home iframe.youtube.is-shown { opacity: 1; }
.aster-home .viewer { position: absolute; inset: 0; background: rgb(0 0 0 / .94); animation: aster-fade-in .25s ease both; }
.aster-home .viewer > img { width: 100%; height: 100%; object-fit: contain; }

.aster-home .shelf { transition: opacity .3s ease, transform .4s var(--aster-rail); position: absolute; left: ${rem(4.5)}; right: 0; bottom: ${rem(1.5)}; height: ${rem(21)}; outline: none; }
.aster-home .shelf-slot {
  position: absolute; left: 0; bottom: 0; width: ${rem(10.2)}; transform-origin: 0 100%;
  transition: transform .38s var(--aster-rail), opacity .3s ease; will-change: transform;
}
.aster-home .cover-frame {
  position: relative; aspect-ratio: 2 / 3; overflow: hidden; border-radius: ${rem(1.25)}; background: #1b1b1e; transform-origin: 50% 100%;
  box-shadow: 0 ${rem(0.5)} ${rem(1.5)} ${rem(-1)} rgb(0 0 0 / .6), inset 0 0 0 1px var(--aster-line); transition: box-shadow .25s var(--aster-settle);
}
.aster-home .is-focused .cover-frame { box-shadow: 0 0 0 ${rem(0.2)} var(--aster-accent), 0 0 ${rem(1.1)} color-mix(in oklab, var(--aster-accent) 30%, transparent), 0 ${rem(1.25)} ${rem(3)} ${rem(-1)} rgb(0 0 0 / .7); }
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

.aster-launch { position: fixed; inset: 0; z-index: 10000; overflow: hidden; pointer-events: none; transition: opacity .45s ease; }
.aster-launch.is-empty { display: none; }
.aster-launch.is-leaving { opacity: 0; }
.aster-launch .launch-dark { position: absolute; inset: 0; background: #000; animation: aster-fade-in ease-in-out both; }
.aster-launch .launch-art { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 66% 22%; opacity: 0; will-change: transform, opacity; }
.aster-launch .launch-veil { position: absolute; inset: 0; background: radial-gradient(50% 42% at 50% 50%, rgb(0 0 0 / .42), transparent), linear-gradient(0deg, rgb(0 0 0 / .6), transparent 23%); animation: aster-fade-in 1s ease-out both; }
.aster-home :is(.hero-eyebrow, .hero-stats, .pad) { transition: opacity .35s ease-in-out, translate .35s ease-in-out; }
.aster-home[data-launching] :is(.hero-eyebrow, .hero-stats, .pad) { opacity: 0; translate: 0 1vh; }
.aster-home[data-launching="logo"] .hero-logo { visibility: hidden; }
.aster-launch .launch-center { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.aster-launch .launch-logo { visibility: hidden; max-width: 40vw; max-height: 30vh; object-fit: contain; will-change: transform; }
.aster-launch .launch-wait { position: absolute; left: 0; right: 0; bottom: 9vh; text-align: center; font-size: ${rem(1.5)}; font-weight: 600; color: var(--aster-ink); text-shadow: 0 0 1vw #000; animation: aster-fade-in .6s ease 5s both; }
.aster-launch .launch-wait i { display: inline-block; width: .3em; height: .3em; margin-left: .35em; border-radius: 50%; background: currentColor; animation: aster-dot 1.2s ease-in-out infinite; }
.aster-launch .launch-wait i:nth-child(2) { animation-delay: .2s; }
.aster-launch .launch-wait i:nth-child(3) { animation-delay: .4s; }
.aster-launch .launch-name { font-size: ${rem(5)}; font-weight: 700; color: var(--aster-ink); text-shadow: 0 .3vw 1.2vw #000; }

@keyframes aster-dot { 0%, 100% { opacity: .25; } 50% { opacity: 1; } }
@keyframes aster-rise { from { opacity: 0; transform: translateY(24px); filter: blur(4px); } }
@keyframes aster-fade-in { from { opacity: 0; } }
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
