// From Aster's src/styles.css and src/aster.css. Aster scales with the root font size; Steam owns that
// one here, so --aster-r stands in for Aster's rem: unit.ts.
// Every variable needs the prefix: Steam registers short names with a type, such as --r as an <angle>.
import { fitCss } from "./fit";
import { fullHeightMenu } from "./screens";
import { mainDocument } from "./steam";
import { low, narrow, rem, round, smaller, TINY, txt, UNIT } from "./unit";
export { rem, round, txt };

/** For the Home alone, not the launch effect, which is always mounted: Steam's bottom bar gives its room to the picture, and .corner stands in for its icons. */
export const barsCss = () => `
/* Aster's corner stands in for Steam's header, search included. */
#Footer, #header { display: none !important; }
${menuRule()}
`;
let menuCss = "", sheetsRead = 0;
/** Looked for again only when Steam has brought more styles: it has thousands of rules. */
const menuRule = () => {
  const sheets = mainDocument()?.styleSheets;
  if (!menuCss && sheets && sheets.length !== sheetsRead) {
    sheetsRead = sheets.length;
    menuCss = fullHeightMenu(sheets as any);
  }
  return menuCss;
};

export const css = `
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
/* Its letters are one unit high, so that what asks for its size asks in units. */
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

.aster-home .corner { position: absolute; z-index: 1; top: ${rem(2)}; right: ${rem(4.5)}; height: ${rem(5)}; display: flex; align-items: center; gap: ${rem(1.5)}; white-space: nowrap; color: var(--aster-ink); font-variant-numeric: tabular-nums; filter: drop-shadow(0 1px 4px rgb(0 0 0 / .55)); transition: opacity var(--aster-t-pop) ease, transform var(--aster-t-page) var(--aster-rail); }
/* Bright artwork is dimmed around the corner only, fading out on every side. */
.aster-home .corner::before { content: ""; position: absolute; z-index: -1; inset: ${rem(-3)} ${rem(-6)} ${rem(-5)} ${rem(-7)}; background: radial-gradient(50% 50% at 50% 50%, rgb(6 7 12 / .5), rgb(6 7 12 / .34) 45%, transparent); pointer-events: none; }
.aster-home.is-page .corner { transform: translateY(${rem(-0.95)}); }
.aster-home.is-library .corner { transform: translateY(${rem(-0.7)}); }
.aster-home .corner-places { position: absolute; top: calc(100% - var(--aster-r) * .1); right: 0; display: flex; gap: ${rem(1.7)}; transition: opacity var(--aster-t-focus) ease; }
.aster-home .corner-place { display: flex; opacity: .78; transition: opacity var(--aster-t-focus) ease, transform var(--aster-t-focus) var(--aster-rail); }
.aster-home .corner-place svg { width: ${rem(2.1)}; height: ${rem(2.1)}; }
.aster-home .here, .aster-home .here svg { display: block; flex: none; }
.aster-home .here svg { width: ${rem(3.8)}; height: ${rem(3.8)}; filter: drop-shadow(0 1px 4px rgb(0 0 0 / .45)); }
.aster-home .here-bar { position: absolute; z-index: 2; left: ${rem(12.6)}; top: ${rem(1.8)}; height: ${rem(6)}; display: flex; align-items: center; gap: ${rem(1.6)}; pointer-events: none; }
.aster-home .here-bar i { width: 1px; height: ${rem(3.8)}; background: rgb(244 244 241 / .42); }
.aster-home.is-library .here-bar { left: ${rem(10.4)}; top: ${rem(1.4)}; height: ${rem(4.6)}; gap: ${rem(1.2)}; } .aster-home.is-library .here-bar i { height: ${rem(2.8)}; } .aster-home.is-library .here svg { width: ${rem(2.8)}; height: ${rem(2.8)}; }
.aster-home .lib-add { color: var(--aster-ink-2); box-shadow: inset 0 0 0 1px rgb(244 244 241 / .28); }
.aster-home .lib-add.is-focused { color: #0b0b0c; background: var(--aster-ink); }
.aster-home .corner-place.is-new { opacity: 1; }
.aster-home .corner-place.is-new::after { content: ""; position: absolute; z-index: -1; inset: ${rem(-1.4)}; border-radius: 50%; background: radial-gradient(closest-side, var(--aster-accent), transparent); opacity: .55; animation: aster-new 1.6s ease-in-out 4; }
@keyframes aster-new { 50% { opacity: .9; transform: scale(1.35); } }
.aster-home.is-calm .corner-place.is-new::after { animation: none; }
.aster-home .corner-place.is-focused { opacity: 1; transform: scale(1.15); }
.aster-home .corner-date { font-size: ${txt(1.05)}; font-weight: 650; letter-spacing: .12em; text-transform: uppercase; color: var(--aster-ink-2); }
.aster-home .corner-time { font-size: ${txt(1.9)}; font-weight: 420; letter-spacing: -.02em; }
.aster-home .corner-net { display: flex; }
.aster-home .options.wifi { left: auto; bottom: auto; right: ${rem(4.5)}; top: ${rem(7.4)}; z-index: 2; width: ${rem(30)}; max-height: 62vh; overflow: hidden auto; scrollbar-width: none; }
.aster-home .add-shade { position: absolute; z-index: 4; inset: 0; }
.aster-home .options.adding { right: auto; left: ${rem(10.4)}; width: ${rem(56)}; max-height: 72vh; z-index: 4; display: flex; flex-direction: column; overflow: hidden; }
.aster-home .add-place { padding: 0 ${rem(1.2)} ${rem(0.8)}; font-size: ${txt(1.1)}; color: var(--aster-ink-3); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; direction: rtl; text-align: left; }
.aster-home .add-list { flex: 1 1 auto; min-height: 0; overflow: hidden auto; scrollbar-width: none; }
.aster-home .add-list .wifi-note { max-width: 50%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.aster-home .option.is-chosen:not(.is-focused) { box-shadow: inset 0 0 0 ${rem(0.2)} var(--aster-accent); }
.aster-home .add-foot { flex: none; display: flex; align-items: center; gap: ${rem(0.8)}; padding: ${rem(0.8)} 0 0 ${rem(1.2)}; }
.aster-home .add-said { flex: 1; min-width: 0; font-size: ${txt(1.1)}; color: var(--aster-ink-3); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.aster-home .add-foot .option { flex: none; justify-content: center; padding: ${rem(1)} ${rem(2)}; }
.aster-home .add-foot .option:not(.is-focused) { background: rgb(244 244 241 / .1); }
.aster-home .add-foot [aria-disabled=true] { opacity: .45; }
.aster-home .wifi .option { display: flex; align-items: center; gap: ${rem(1)}; }
.aster-home .wifi .option svg { flex: none; width: ${rem(1.9)}; height: ${rem(1.9)}; }
.aster-home .wifi-name { flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.aster-home .wifi-note { font-size: ${txt(1.1)}; opacity: .7; }
.aster-home .corner-net svg { width: ${rem(2)}; height: ${rem(2)}; }
.aster-home .corner-percent { max-width: 4em; margin-left: ${rem(0.6)}; overflow: hidden; transition: max-width .3s var(--aster-rail), margin-left .3s var(--aster-rail), opacity .2s ease; }
.aster-home .corner-percent.is-hidden { max-width: 0; margin-left: 0; opacity: 0; }
.aster-home .corner-battery { display: flex; align-items: center; font-size: ${txt(1.25)}; font-weight: 600; }
.aster-home .corner-battery svg { width: ${rem(2.5)}; }
.aster-home .corner-level { fill: currentColor; }
.aster-home .is-charging .corner-level { fill: var(--aster-accent); }
.aster-home .is-low .corner-level { fill: #ff5d52; }
.aster-home .is-saving .corner-level { fill: #ffd23f; }
.aster-home:not(:has(.eye.is-asleep)) .corner-battery.is-dim svg { opacity: .25; }
.aster-home .corner-battery.is-low svg { transition: none !important; }
.aster-home .corner-place.is-muted { color: #ff8a80; }
.aster-home .corner-bolt { fill: #fff; stroke: #0b0b0c; stroke-width: 1.4; paint-order: stroke; }
.aster-home .corner-pad { display: flex; align-items: center; gap: ${rem(0.9)}; transition: opacity .3s ease, transform .3s ease; }
.aster-home .corner-pad.is-away { opacity: 0; transform: translateX(${rem(-1)}); pointer-events: none; }
.aster-home .corner-picture { width: ${rem(2.45)}; height: ${rem(2.45)}; color: var(--aster-ink); }
.aster-home .corner-picture svg { display: block; width: 100%; height: 100%; }
.aster-home .is-coming .corner-picture { opacity: 0; }
.aster-home .pad-round { position: relative; transition: color .6s ease; display: grid; place-items: center; width: ${rem(3.5)}; height: ${rem(3.5)}; }
.aster-home .pad-charge { position: absolute; inset: 0; overflow: visible; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; transition: opacity .3s ease; }
.aster-home .pad-ring { transform-origin: 50% 50%; transform: rotate(-90deg); transition: stroke-dasharray .8s var(--aster-rail); }
.aster-home .is-coming .pad-charge { opacity: 0; }
/* Landed: after a breath the ring runs once around the pad, then draws back to what the battery holds. */
.aster-home .is-landed .pad-charge { animation: aster-ring-in .5s ease .2s backwards; }
.aster-home .is-landed .pad-ring { animation: aster-ring-lap 1.5s .2s backwards; }
@keyframes aster-ring-in { from { opacity: 0; } }
@keyframes aster-ring-lap { from { stroke-dasharray: 0 100; animation-timing-function: cubic-bezier(.5, 0, .4, 1); } 62% { stroke-dasharray: 100 100; animation-timing-function: cubic-bezier(.5, 0, .2, 1); } }
.aster-home .corner-count { font-size: ${txt(1.1)}; font-weight: 650; color: var(--aster-ink-2); }
.aster-home .corner-bar { width: ${rem(0.2)}; height: ${rem(1.9)}; border-radius: ${round(0.1)}; background: currentColor; opacity: .45; transform-origin: 50% 100%; transition: opacity .3s ease, scale .3s ease; }
.aster-home .corner-bar.is-away { opacity: 0; scale: 1 0; }
.aster-home .eye { position: relative; width: calc(${rem(5.4)} * var(--aster-eye, 1)); height: calc(${rem(5.4)} * var(--aster-eye, 1)); }
.aster-home .corner-button { position: relative; cursor: pointer; }
.aster-home .eye-button { position: absolute; z-index: 2; left: ${rem(4.5)}; top: ${rem(1.8)}; transform-origin: 0 0; transition: transform .45s var(--aster-rail); animation: aster-eye-in .9s var(--aster-rail) backwards; }
.aster-home .eye::after { content: ""; position: absolute; z-index: -1; inset: -55%; border-radius: 50%; pointer-events: none; background-color: var(--aster-iris, #7d95f4); transition: background-color .7s ease-in-out; mask-image: radial-gradient(closest-side, rgb(0 0 0 / .42), rgb(0 0 0 / .12) 55%, transparent); }
/* The Library's covers and the game's own logo need the room. */
.aster-home.is-library .eye-button { transform: scale(.75); }
.aster-home.is-page .eye-button { transform: scale(.65); }
@keyframes aster-eye-in { from { opacity: 0; transform: scale(.3) rotate(-120deg); } }
.aster-home .corner-button::before { content: ""; position: absolute; inset: ${rem(-0.7)}; border-radius: ${round(3)}; opacity: 0; transform: scale(.7); transition: opacity var(--aster-t-focus) ease, transform var(--aster-t-focus) var(--aster-rail); box-shadow: 0 0 0 ${rem(0.2)} var(--aster-accent), 0 0 ${rem(1.1)} color-mix(in oklab, var(--aster-accent) 30%, transparent); }
.aster-home .corner-button.is-focused::before { opacity: 1; transform: none; }
.aster-home .corner-button .btn-tip { left: 50%; top: calc(100% + var(--aster-r) * 1.2); transform: translateX(-50%); }
.aster-home .eye-face { display: block; width: 100%; height: 100%; overflow: visible; }
/* The white arc is the eyelid: its inner edge sweeps sideways across the dot and back. */
.aster-home .eye-lid { transform-origin: 50px 50px; }
.aster-home .eye-lid path { d: path("M50 0C77.6 0 100 22.4 100 50S77.600 100 50 100V82.500C68 82.500 82.500 68 82.500 50S68 17.500 50 17.500Z"); transition: d .15s ease-out, opacity .5s ease; }
/* The upper lid comes down over the pupil, fast, and goes up more slowly. */
.aster-home .eye-blink path { transform: translateY(-90px); transition: transform .17s ease-out; }
.aster-home .eye.is-blinking .eye-blink path { transform: none; transition: transform .08s ease-in; }
.aster-home .eye-dot { transition: transform .2s cubic-bezier(.3, 1.35, .5, 1); }
.aster-home .eye mask .eye-dot { transition: transform .2s cubic-bezier(.3, 1.35, .5, 1), r .1s ease; }
.aster-home .is-loading .eye-mark { opacity: 0; transition: opacity .3s ease; }
.aster-home .eye-load { transform-origin: 50px 50px; animation: aster-eye-load .7s var(--aster-rail) both; }
.aster-home :is(.eye-track, .eye-ring) { fill: none; stroke: #fff; stroke-width: 11; }
.aster-home .eye-dot { transform-origin: 50px 50px; }
.aster-home :is(.eye-morph, .eye-extra) { opacity: 0; }
.aster-home .eye-extra { fill: color-mix(in srgb, var(--aster-iris, #8ea4ff) 30%, #fff); }
.aster-home .iris { stop-color: color-mix(in srgb, var(--aster-iris, #8ea4ff) 86%, #000); }
.aster-home .iris-light { stop-color: color-mix(in srgb, var(--aster-iris, #8ea4ff) 72%, #fff); }
.aster-home .iris-dark { stop-color: color-mix(in srgb, var(--aster-iris, #8ea4ff) 48%, #000); }
.aster-home :is(.iris, .iris-light, .iris-dark) { transition: stop-color .7s ease-in-out; }
.aster-home .eye-ring { stroke: url(#aster-lid); }
.aster-home .eye-track { opacity: .25; }
.aster-home .eye-ring { transform-origin: 50px 50px; transform: rotate(-90deg); transition: stroke-dasharray 1s linear, stroke .3s ease; }
.aster-home .is-loading.is-paused .eye-ring { stroke: var(--aster-accent); }
.aster-home .eye-pause { opacity: 0; transition: opacity .3s ease; fill: rgb(var(--aster-base) / .62); stroke: #fff; stroke-width: 9; stroke-linecap: round; }
.aster-home .eye-pause circle { stroke: none; }
.aster-home .is-paused .eye-pause { opacity: 1; }
/* The beat: down on one, up on two, leaning a little to each side. */
.aster-home .eye-lid { transform: var(--aster-lead, none); transition: transform .34s cubic-bezier(.3, 1.3, .5, 1) .05s; }
.aster-home .is-drowsy .eye-lid { transform: rotate(-96deg); transition-duration: 1.6s; transition-timing-function: ease-in-out; }
.aster-home .eye.is-drowsy mask .eye-dot { r: 0; }
.aster-home .eye.is-drowsy .eye-dot { transform: translate(0, 7px) !important; transition-duration: 1.6s; }
.aster-home .eye.is-drowsy .eye-lid path { d: path("M50 0C77.6 0 100 22.4 100 50S77.6 100 50 100V82.5C52.8 82.5 55 68 55 50S52.8 17.5 50 17.5Z"); transition: d 1.6s ease-in-out, opacity .5s ease; }
/* Fast asleep: the lid is the moon. */
.aster-home .is-asleep .eye-lid { transform: rotate(-28deg); }
.aster-home .eye.is-asleep .eye-lid path { d: path("M50 0C77.6 0 100 22.4 100 50S77.6 100 50 100V100C66 90 74 71 74 50S66 10 50 0Z"); }
.aster-home .eye-mark > .eye-dot { transition: transform .2s cubic-bezier(.3, 1.35, .5, 1), opacity .8s ease; }
.aster-home .is-asleep .eye-mark > .eye-dot { opacity: 0; }
.aster-home .eye-over { opacity: 0; }
/* The whole element, not a part of the drawing: that costs the processor nothing. */
.aster-home .eye.is-held:not(.is-field) { animation: aster-eye-breathe 3.6s ease-in-out infinite; }
.aster-home .is-asleep .eye-face { animation: aster-eye-breathe 4.5s ease-in-out infinite; }
/* Whatever moves for ever keeps the screen from its lowest refresh rate, and that costs battery. */
/* The crab beside the resting eye, once in 22 s: down on the drowsy eye, which wakes, a wave, four hops together, a slip and a bump, up again, and both asleep. */
/* The eye and the crab in an act: the drawing takes the place of the eye, up to the bar. */
.aster-home .duo { position: absolute; z-index: 2; left: 0; top: 0; overflow: hidden; pointer-events: none; } .aster-home .eye.is-duo > .eye-face { visibility: hidden; }
.aster-home:has(.nap-crab) :is(.here-bar, .hero-eyebrow) { opacity: 0 !important; transition: opacity .6s ease; }
${narrow(84)} { .aster-home:has(.nap-crab) .corner-place { opacity: .12; transition: opacity .6s ease; } }
/* Caught asleep: it sleeps on for a moment, gets up, sees you, jumps, hides behind the eye (the mask is the eye's disc, in a box three eyes wide), peeps over the lid, and ducks for good. */
.aster-home .crab-hide { position: absolute; z-index: 1; inset: -100%; pointer-events: none; -webkit-mask: radial-gradient(circle closest-side, transparent 33%, #000 33.4%); }
.aster-home .hide-way { position: absolute; left: 33.33%; bottom: 34.33%; width: 26%; animation: aster-hide-way 4.2s ease-in-out both; }
.aster-home .hide-way svg { display: block; width: 100%; overflow: visible; fill: #d97757; }
.aster-home .crab-hide .crab-leg { transform-box: fill-box; transform-origin: 50% 0; animation: aster-hide-leg .35s ease-in-out .5s both, aster-nap-step .11s ease-in-out 1.45s 6 alternate; } .aster-home .crab-hide .leg-1 { animation-delay: .5s, 1.34s; }
.aster-home .crab-hide .crab-body { animation: aster-hide-body .35s ease-in-out .5s both; }
/* The eye keeps its size, and the bar its distance, until the crab is out of the way. */
.aster-home:has(.crab-hide) .eye-button { transition: transform .5s ease-in-out 1.95s; }
.aster-home:has(.crab-hide) :is(.here-bar, .hero-eyebrow) { animation: aster-hide-bar 2.4s ease both; }
.aster-home:has(.is-caught) .eye-button { transition-delay: 1.05s; } .aster-home:has(.is-caught) :is(.here-bar, .hero-eyebrow) { animation-duration: 1.5s; }
.aster-home .crab-hide .crab-claw { animation: aster-hide-claw 4.2s ease-in-out both; }
.aster-home .crab-hide .crab-eyes { fill: #14100f; transform-box: fill-box; transform-origin: 50% 60%; animation: aster-hide-eyes 4.2s ease-in-out both; }
/* Caught at play it stops, starts, and leaps clear of the eye; only then may the mask cut it. */
.aster-home .is-caught { animation: aster-hide-mask 3.3s both; }
.aster-home .is-caught .hide-way { animation: aster-hide-dash 3.3s ease-in-out both; } .aster-home .is-caught .hide-turn { animation: aster-hide-turn .3s ease-in-out .18s both; }
.aster-home .is-caught :is(.crab-claw, .crab-eyes) { animation-delay: -.9s; } .aster-home .is-caught .crab-body { animation: none; }
.aster-home .is-caught .crab-leg { animation: aster-nap-step .11s ease-in-out .6s 6 alternate; } .aster-home .is-caught .crab-leg.leg-1 { animation-delay: .49s; }
@keyframes aster-hide-way { 0% { transform: translateX(130%); } 26.67% { transform: translateX(130%); } 30% { transform: translate(130%, -42%); } 33.81% { transform: translateX(130%); } 35.71% { transform: translateX(130%); } 47.14% { transform: translate(14%, -60%) rotate(0deg); } 54.76% { transform: translate(14%, -60%) rotate(0deg); } 54.79% { transform: translate(14%, -60%) rotate(55deg); } 62.38% { transform: translate(67%, -125%) rotate(55deg); } 69.05% { transform: translate(65%, -122%) rotate(50deg); } 77.38% { transform: translate(67%, -125%) rotate(60deg); } 83.33% { transform: translate(67%, -125%) rotate(55deg); } 90% { transform: translate(14%, -60%) rotate(55deg); } 100% { transform: translate(14%, -60%) rotate(55deg); } }
@keyframes aster-hide-dash { 0% { transform: var(--aster-hide-from); } 5.45% { transform: var(--aster-hide-from); } 10.91% { transform: var(--aster-hide-from) translateY(-30%); } 18.79% { transform: translate(130%, -34%); } 32.72% { transform: translate(14%, -60%) rotate(0deg); } 42.42% { transform: translate(14%, -60%) rotate(0deg); } 42.46% { transform: translate(14%, -60%) rotate(55deg); } 52.12% { transform: translate(67%, -125%) rotate(55deg); } 60.61% { transform: translate(65%, -122%) rotate(50deg); } 71.21% { transform: translate(67%, -125%) rotate(60deg); } 78.78% { transform: translate(67%, -125%) rotate(55deg); } 87.27% { transform: translate(14%, -60%) rotate(55deg); } 100% { transform: translate(14%, -60%) rotate(55deg); } }
@keyframes aster-hide-mask { 0%, 18.7% { -webkit-mask-image: none; } 18.8%, 100% { -webkit-mask-image: radial-gradient(circle closest-side, transparent 33%, #000 33.4%); } }
@keyframes aster-hide-turn { from { transform: var(--aster-hide-turn); } to { transform: none; } }
@keyframes aster-hide-leg { from { transform: scaleY(.32); } }
@keyframes aster-hide-body { from { transform: translateY(26px); } }
@keyframes aster-hide-bar { 0%, 75% { opacity: 0; } }
@keyframes aster-hide-claw { 0% { transform: none; } 26.67% { transform: none; } 30% { transform: translateY(-60px); } 35.71% { transform: none; } 100% { transform: none; } }
@keyframes aster-hide-eyes { 0% { transform: scaleY(.12); } 8.57% { transform: scaleY(.12); } 12.38% { transform: scaleY(.55); } 14.76% { transform: scaleY(.12); } 18.57% { transform: none; } 20% { transform: translateX(-10px); } 23.81% { transform: translateX(-10px); } 25.71% { transform: none; } 28.57% { transform: scaleY(1.35); } 34.52% { transform: scaleY(1.35); } 36.9% { transform: translateX(-10px); } 47.62% { transform: translateX(-10px); } 61.9% { transform: none; } 67.86% { transform: none; } 69.52% { transform: scaleY(.1); } 71.43% { transform: translateX(-8px); } 75.71% { transform: translateX(-8px); } 77.62% { transform: translateX(8px); } 83.33% { transform: translateX(8px); } 100% { transform: none; } }
/* Down a little too: there must be room for it on the eye. */
.aster-home:not(.is-library):has(.nap-crab) .eye-button { transform: translateY(${rem(1.9)}) scale(1.28); }
.aster-home .eye:has(.nap-crab):not(.is-asleep) .eye-face { transform-origin: 50% 100%; animation: aster-nap-bob 21.8s ease-in-out both; }
.aster-home .eye:has(.nap-crab) .eye-lid { animation: aster-nap-seat 8.2s ease-in-out; }
.aster-home .nap-shade { position: absolute; left: 24%; bottom: 6%; width: 52%; height: 22%; border-radius: 50%; background: radial-gradient(closest-side, #1a0f0b, transparent); animation: aster-nap-shade 21.8s linear both; }
.aster-home .nap-crab { position: absolute; z-index: 1; left: 0; bottom: 3%; width: 78%; pointer-events: none; }
.aster-home .nap-way { position: relative; animation: aster-nap-way 21.8s linear both; }
.aster-home .nap-fall { animation: aster-nap-fall 21.8s ease-in-out both; }
.aster-home .nap-breath { transform-origin: 50% 100%; animation: aster-nap-breath 4.5s ease-in-out 18.8s infinite; }
.aster-home .nap-breath svg { display: block; width: 100%; overflow: visible; fill: #d97757; }
.aster-home .nap-crab .crab-body { transform-origin: 135px 120px; animation: aster-nap-body 21.8s ease-in-out both; }
.aster-home .nap-crab .crab-leg { transform-box: fill-box; transform-origin: 50% 0; animation: aster-nap-step .26s ease-in-out calc(var(--aster-nap-early, 0) * -.26s) 44 alternate, aster-nap-dangle .42s ease-in-out .6s 16 alternate, aster-nap-sit 1.6s ease-in-out 16.6s forwards; } .aster-home .nap-crab .crab-leg.leg-1 { --aster-nap-early: 1; }
/* Seated, its legs hang down either side of the lid. */
.aster-home .nap-crab .crab-leg:nth-child(1) { --aster-nap-in: 38deg; --aster-nap-out: 58deg; } .aster-home .nap-crab .crab-leg:nth-child(2) { --aster-nap-in: 14deg; --aster-nap-out: 30deg; } .aster-home .nap-crab .crab-leg:nth-child(3) { --aster-nap-in: -30deg; --aster-nap-out: -14deg; } .aster-home .nap-crab .crab-leg:nth-child(4) { --aster-nap-in: -58deg; --aster-nap-out: -38deg; }
.aster-home .nap-crab .claw-0 { animation: aster-nap-claw-0 21.8s ease-in-out both; } .aster-home .nap-crab .claw-1 { animation: aster-nap-claw-1 21.8s ease-in-out both; }
.aster-home .nap-crab .crab-eyes { fill: #14100f; transform-box: fill-box; transform-origin: 50% 60%; animation: aster-nap-eyes 21.8s ease-in-out both; }
.aster-home .nap-stars { position: absolute; inset: 0; transform: scaleY(.7); }
.aster-home .nap-star { position: absolute; left: 39%; top: 26%; width: 22%; fill: #ffd76a; opacity: 0; animation: aster-nap-star 21.8s linear both; }
.aster-home .nap-z { position: absolute; left: 78%; top: -18%; width: 34%; fill: none; stroke: #f0b49f; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; opacity: 0; animation: aster-nap-z 4.5s ease-out 19.3s infinite; } .aster-home .nap-z.z-1 { animation-delay: 21.5s; }
.aster-home .eye.is-still .nap-crab * { animation-play-state: paused; }
@keyframes aster-nap-way { 0% { transform: translate(14.1%, -760%); animation-timing-function: cubic-bezier(.5, 0, .9, .6); } 2.75% { transform: translate(14.1%, -186.0%); animation-timing-function: ease-in-out; } 3.58% { transform: translate(14.1%, -153.7%); animation-timing-function: ease-in-out; } 5.28% { transform: translate(14.1%, -192.9%); animation-timing-function: ease-in-out; } 6.88% { transform: translate(14.1%, -186.0%); } 14.68% { transform: translate(14.1%, -186.0%); } 16.51% { transform: translate(14.1%, -162.9%); animation-timing-function: ease-in-out; } 18.44% { transform: translate(14.1%, -197.6%); animation-timing-function: ease-in-out; } 20.37% { transform: translate(14.1%, -162.9%); animation-timing-function: ease-in-out; } 22.29% { transform: translate(14.1%, -197.6%); animation-timing-function: ease-in-out; } 24.22% { transform: translate(14.1%, -162.9%); animation-timing-function: ease-in-out; } 26.15% { transform: translate(14.1%, -197.6%); animation-timing-function: ease-in-out; } 28.07% { transform: translate(14.1%, -162.9%); animation-timing-function: ease-in-out; } 30% { transform: translate(14.1%, -197.6%); animation-timing-function: ease-in-out; } 32.8% { transform: translate(14.1%, -186.0%); animation-timing-function: ease-in-out; } 33.94% { transform: translate(14.1%, -186.0%); } 36.01% { transform: translate(52%, -187.0%); animation-timing-function: cubic-bezier(.6, 0, .8, .3); } 39.45% { transform: translateX(138%); animation-timing-function: cubic-bezier(.2, .7, .4, 1); } 40.6% { transform: translate(146%, -26%); animation-timing-function: cubic-bezier(.6, 0, .8, .3); } 41.74% { transform: translateX(150%); } 67.89% { transform: translateX(150%); } 75.23% { transform: translateX(130%); } 100% { transform: translateX(130%); } }
@keyframes aster-nap-fall { 0% { transform: rotate(-16deg); } 2.75% { transform: none; } 33.49% { transform: none; } 34.86% { transform: rotate(-9deg); } 36.24% { transform: rotate(24deg); } 39.45% { transform: rotate(180deg); } 40.6% { transform: rotate(180deg); } 45.41% { transform: rotate(174deg); } 47.71% { transform: rotate(186deg); } 50.46% { transform: rotate(180deg); } 53.21% { transform: rotate(350deg); } 54.59% { transform: rotate(366deg); } 55.96% { transform: rotate(360deg); } 100% { transform: rotate(360deg); } }
@keyframes aster-nap-bob { 0% { transform: none; } 2.75% { transform: scale(1.000, 1); animation-timing-function: ease-in-out; } 3.58% { transform: scale(1.084, 0.86); animation-timing-function: ease-in-out; } 5.28% { transform: scale(0.982, 1.03); animation-timing-function: ease-in-out; } 6.88% { transform: none; } 14.68% { transform: none; } 16.51% { transform: scale(1.060, 0.9); animation-timing-function: ease-in-out; } 18.44% { transform: scale(0.970, 1.05); animation-timing-function: ease-in-out; } 20.37% { transform: scale(1.060, 0.9); animation-timing-function: ease-in-out; } 22.29% { transform: scale(0.970, 1.05); animation-timing-function: ease-in-out; } 24.22% { transform: scale(1.060, 0.9); animation-timing-function: ease-in-out; } 26.15% { transform: scale(0.970, 1.05); animation-timing-function: ease-in-out; } 28.07% { transform: scale(1.060, 0.9); animation-timing-function: ease-in-out; } 30% { transform: scale(0.970, 1.05); animation-timing-function: ease-in-out; } 32.8% { transform: scale(1.000, 1); animation-timing-function: ease-in-out; } 34.4% { transform: none; } 100% { transform: none; } }
/* The lid lies down for it to sit on, and gets up again as it falls. It must be over by then: an animation still holding the lid would let it jump to its drowsy place. */
@keyframes aster-nap-seat { 0%, 7.3% { transform: rotate(-96deg); } 9.8%, 91.5% { transform: rotate(-90deg); } 100% { transform: none; } }
@keyframes aster-nap-shade { 0% { opacity: 0; } 2.52% { opacity: 0; } 2.98% { opacity: .5; } 33.49% { opacity: .5; } 34.86% { opacity: 0; } 100% { opacity: 0; } }
@keyframes aster-nap-dangle { from { transform: rotate(var(--aster-nap-in)) scaleY(1.8); } to { transform: rotate(var(--aster-nap-out)) scaleY(1.8); } }
@keyframes aster-nap-body { 0% { transform: none; } 2.75% { transform: none; } 3.58% { transform: scale(1.1, .82); } 5.28% { transform: rotate(-4deg); } 7.34% { transform: none; } 14.68% { transform: none; } 16.51% { transform: scale(1.05, .92); } 18.44% { transform: rotate(5deg); } 20.37% { transform: scale(1.05, .92); } 22.29% { transform: rotate(-5deg); } 24.22% { transform: scale(1.05, .92); } 26.15% { transform: rotate(5deg); } 28.07% { transform: scale(1.05, .92); } 30% { transform: rotate(-5deg); } 32.8% { transform: none; } 55.96% { transform: none; } 61.47% { transform: rotate(-6deg); } 70.64% { transform: rotate(-6deg); } 75.23% { transform: none; } 83.49% { transform: translateY(26px); } 100% { transform: translateY(26px); } }
@keyframes aster-nap-claw-0 { 0% { transform: translateY(-72px); } 2.52% { transform: translateY(-72px); } 4.36% { transform: none; } 14.68% { transform: none; } 16.97% { transform: translateY(-66px); } 29.36% { transform: translateY(-66px); } 32.11% { transform: none; } 34.86% { transform: translateY(-70px); } 38.53% { transform: translateY(-70px); } 40.83% { transform: none; } 100% { transform: none; } }
@keyframes aster-nap-claw-1 { 0% { transform: translateY(-72px); } 2.52% { transform: translateY(-72px); } 4.36% { transform: none; } 8.72% { transform: none; } 9.86% { transform: translateY(-72px); } 11.01% { transform: translateY(-30px); } 12.16% { transform: translateY(-72px); } 13.3% { transform: translateY(-30px); } 14.45% { transform: translateY(-72px); } 16.97% { transform: translateY(-66px); } 29.36% { transform: translateY(-66px); } 32.11% { transform: none; } 34.86% { transform: translateY(-70px); } 38.53% { transform: translateY(-70px); } 40.83% { transform: none; } 60.55% { transform: none; } 64.22% { transform: translateY(-52px); } 68.81% { transform: translateY(-52px); } 72.48% { transform: none; } 100% { transform: none; } }
@keyframes aster-nap-eyes { 0% { transform: scaleY(1.25); } 2.52% { transform: scaleY(1.25); } 2.98% { transform: scaleY(.1); } 4.13% { transform: none; } 6.42% { transform: translateY(8px); } 33.03% { transform: translateY(8px); } 34.86% { transform: scaleY(1.25); } 38.99% { transform: scaleY(1.25); } 39.68% { transform: scaleY(.18); } 49.54% { transform: scaleY(.18); } 52.29% { transform: none; } 56.42% { transform: none; } 56.88% { transform: scaleY(.1); } 57.57% { transform: translateX(-10px); } 61.47% { transform: translateX(-10px); } 63.76% { transform: translateX(-10px); } 65.14% { transform: translateX(-6px) scaleY(.3); } 68.35% { transform: translateX(-6px) scaleY(.3); } 70.64% { transform: scaleY(.6); } 75.23% { transform: scaleY(.3); } 77.06% { transform: scaleY(.55); } 81.65% { transform: scaleY(.12); } 100% { transform: scaleY(.12); } }
@keyframes aster-nap-star { 0% { opacity: 0; transform: rotate(var(--aster-nap-at)) translateX(260%) rotate(0deg); } 39.45% { opacity: 0; transform: rotate(var(--aster-nap-at)) translateX(260%) rotate(0deg); } 40.83% { opacity: 1; } 50.46% { opacity: 1; } 52.29% { opacity: 0; transform: rotate(calc(var(--aster-nap-at) + 720deg)) translateX(260%) rotate(-720deg); } 100% { opacity: 0; transform: rotate(calc(var(--aster-nap-at) + 720deg)) translateX(260%) rotate(-720deg); } }
@keyframes aster-nap-step { from { transform: none; } to { transform: translateY(-14px); } }
@keyframes aster-nap-sit { to { transform: scaleY(.32); } }
@keyframes aster-nap-breath { 50% { transform: scale(1.03, .94); } }
@keyframes aster-nap-z { 0% { opacity: 0; transform: translate(0, 40%) scale(.5); } 25% { opacity: .9; } 80%, 100% { opacity: 0; transform: translate(70%, -120%) scale(1.1); } }
.aster-home .eye.is-still :is(.eye-face, .eye-note), .aster-home:has(.eye.is-still) .load-fill::after { animation-play-state: paused; }
.aster-home .eye.is-still .eye-ring, .aster-home:has(.eye.is-still) .load-fill { transition: none; }
@keyframes aster-eye-breathe { 50% { transform: translateY(4%) scale(1.05, .95); } }
.aster-home .eye-note.eye-snore { fill: none; stroke-width: 3; stroke-linecap: round; color: #cdd6ff; animation-duration: 4.5s; }
.aster-home .is-near .eye-face { animation: aster-eye-dance 1s ease-in-out infinite; }
.aster-home .eye-note { position: absolute; left: 50%; top: 50%; width: ${rem(2)}; height: ${rem(2)}; margin: ${rem(-1)}; fill: currentColor; stroke: currentColor; stroke-width: 1.6; stroke-linejoin: round; color: var(--aster-accent); opacity: 0; animation: aster-note 2.4s ease-out infinite; }
.aster-home .note-0 { --aster-x: ${rem(5.6)}; --aster-y: ${rem(0.4)}; }
.aster-home .note-1 { --aster-x: ${rem(4.2)}; --aster-y: ${rem(4.2)}; animation-delay: .6s; color: #fff; }
.aster-home .note-2 { --aster-x: ${rem(-3.4)}; --aster-y: ${rem(4.4)}; animation-delay: 1.2s; color: #9fb0ff; }
.aster-home .note-3 { --aster-x: ${rem(0.4)}; --aster-y: ${rem(5.6)}; animation-delay: 1.8s; }
@keyframes aster-eye-dance {
  0%, 100% { transform: none; } 15%, 65% { transform: translateY(6%) scale(1.08, .9); }
  32% { transform: translateY(-2%) rotate(-10deg) scale(.98, 1.05); } 82% { transform: translateY(-2%) rotate(10deg) scale(.98, 1.05); }
}
@keyframes aster-note {
  0% { opacity: 0; transform: translate(calc(var(--aster-x) * .6), calc(var(--aster-y) * .45)) scale(.4); } 18% { opacity: 1; }
  45% { transform: translate(calc(var(--aster-x) * .8), calc(var(--aster-y) * .7)) rotate(-16deg) scale(1); }
  70% { opacity: 1; transform: translate(calc(var(--aster-x) * .95), calc(var(--aster-y) * .85)) rotate(14deg) scale(1.05); }
  100% { opacity: 0; transform: translate(var(--aster-x), var(--aster-y)) rotate(-8deg) scale(.9); }
}
@keyframes aster-eye-load { from { opacity: 0; transform: rotate(-200deg) scale(.7); } }
.aster-home .hero {
  position: absolute; left: ${rem(4.5)}; top: ${rem(8)}; width: ${rem(74)};
  display: flex; flex-direction: column; justify-content: center; align-items: flex-start;
}
/* The box ends as far from the chosen cover as it starts from the eye, so its middle is the middle. */
.aster-home:not(.is-page) .hero::before, .aster-home:not(.is-page) .hero::after { content: ""; flex: 1; }
.aster-home .hero > * { flex-shrink: 0; }
.aster-home .hero > * { animation: aster-item-in var(--aster-t-page) var(--aster-rail) both; }
.aster-home .hero > :nth-child(2) { animation-delay: 45ms; }
.aster-home .hero > :nth-child(3) { animation-delay: 90ms; }
.aster-home .hero-layer { transition: opacity var(--aster-t-cover) ease, transform var(--aster-t-cover) ease; }
.aster-home .hero-layer.is-leaving { opacity: 0; transform: translateX(-16px); }
/* Beside the eye, as one heading. */
.aster-home .hero-eyebrow { position: absolute; left: ${rem(15.4)}; top: ${rem(-4.9)}; height: ${rem(2.8)}; font-size: ${txt(1.4)}; font-weight: 650; letter-spacing: .12em; text-transform: uppercase; color: var(--aster-ink-2); }
.aster-home .hero-title { margin-bottom: ${rem(2.8)}; }
.aster-home .hero-logo { display: block; max-height: min(${rem(20)}, 28vh); max-width: min(${rem(62)}, 52vw); object-fit: contain; }
/* Little is known about the game: its logo takes the room. */
.aster-home .hero.is-sparse .hero-logo { max-height: min(${rem(25)}, 42vh); max-width: min(${rem(68)}, 58vw); }
.aster-home .hero.is-sparse .hero-name { font-size: ${txt(7.5)}; max-width: 60vw; }
/* A high screen has the room, so all of it grows. */
@container aster (min-height: 78em) { .aster-home:not(.is-page) .hero > :is(.hero-title, .hero-stats) { ${smaller(1.2)} } }
/* There the words lie on the film, which may be white. */
@container aster (min-height: 78em) and (min-width: 71em) { .aster-home:not(.is-page) .bg-shade::after { content: ""; position: absolute; inset: 0; background: radial-gradient(78% 36% at 24% 46%, rgb(var(--aster-base) / .74) 30%, transparent); } }
@container aster (min-height: 95em) { .aster-home:not(.is-page) .hero > .hero-title { ${smaller(1.5)} } }
.aster-home .hero-name { font-size: ${txt(5)}; font-weight: 700; line-height: 1.05; letter-spacing: -.03em; }
.aster-home .hero-stats { display: flex; position: relative; isolation: isolate; width: fit-content; }
/* A bright trailer would swallow the numbers: a soft shade only behind them. A game's page scrolls and would cut it off, so there the letters carry it. */
.aster-home.is-page .hero-stats { text-shadow: 0 0 .25em rgb(var(--aster-base)), 0 0 .7em rgb(var(--aster-base)), 0 0 1.4em rgb(var(--aster-base)); }
.aster-home:not(.is-page) .hero-stats::before { content: ""; position: absolute; z-index: -1; inset: 0 ${rem(-0.4)} 0 ${rem(-1)}; border-radius: ${rem(1)}; background: rgb(var(--aster-base) / .72); box-shadow: 0 0 ${rem(3.4)} ${rem(1.3)} rgb(var(--aster-base) / .72); }
.aster-home .stat { padding-right: ${rem(2.8)}; }
.aster-home .stat + .stat { padding-left: ${rem(2.8)}; box-shadow: inset 1px 0 0 rgb(244 244 241 / .18); }
.aster-home .stat-value { font-size: ${txt(2.5)}; font-weight: 380; letter-spacing: -.03em; line-height: 1; white-space: nowrap; font-variant-numeric: tabular-nums; }
.aster-home .stat-value svg { width: .72em; height: .72em; margin-right: .32em; vertical-align: -.04em; color: var(--aster-ink-3); }
.aster-home .stat-label { margin-top: ${rem(0.6)}; font-size: ${txt(0.95)}; font-weight: 650; letter-spacing: .12em; text-transform: uppercase; white-space: nowrap; color: var(--aster-ink-3); }

.aster-home.is-page .hero-eyebrow { left: ${rem(5.2)}; top: ${rem(-4.85)}; }
.aster-home.is-page .hero { top: ${rem(7)}; bottom: ${rem(35)}; }
.aster-home.is-page .hero-logo { max-height: ${rem(13)}; max-width: ${rem(44)}; }
.aster-home.is-page .hero.is-sparse .hero-logo { max-height: ${rem(14.5)}; max-width: ${rem(52)}; }
.aster-home.is-page .hero.is-sparse .hero-name { font-size: ${txt(5.5)}; }
.aster-home.is-page .hero.is-bare .hero-logo { max-height: ${rem(18)}; max-width: ${rem(60)}; }
.aster-home.is-page .hero.is-bare .hero-name { font-size: ${txt(7)}; }
.aster-home.is-page .hero.is-bare { bottom: ${rem(31)}; }
.aster-home.is-page .hero-title { margin-bottom: ${rem(1.8)}; }
.aster-home .pad { position: absolute; inset: 0; outline: none; }
.aster-home.is-page .shelf { opacity: 0; transform: translateY(${rem(3)}); pointer-events: none; }

.aster-home .page-actions { position: absolute; left: ${rem(4.5)}; bottom: ${rem(27.4)}; transition: transform var(--aster-t-page) var(--aster-rail); display: flex; gap: ${rem(0.8)}; animation: aster-rise var(--aster-t-page) var(--aster-rail) .08s both; }
.aster-home .btn {
  position: relative; display: flex; align-items: center; justify-content: center; gap: ${rem(0.75)}; height: ${rem(4.6)};
  border-radius: ${round(0.9)}; font-size: ${txt(1.3)}; font-weight: 650; white-space: nowrap; color: var(--aster-ink); background: rgb(var(--aster-panel) / calc(.78 * var(--aster-glass)));
  box-shadow: inset 0 0 0 1px rgb(244 244 241 / .18); transition: transform var(--aster-t-focus) var(--aster-rail), background .15s, color .15s;
}
.aster-home .btn svg { width: ${rem(1.8)}; height: ${rem(1.8)}; }
.aster-home .btn-play { min-width: ${rem(16)}; padding: 0 ${rem(2.4)}; }
.aster-home .btn-round { width: ${rem(4.6)}; }
.aster-home .btn.is-focused { transform: scale(1.05); background: var(--aster-ink); color: #0b0b0c; box-shadow: 0 0 ${rem(1.1)} color-mix(in oklab, var(--aster-accent) 30%, transparent); }
.aster-home .btn-load { width: ${rem(36)}; padding: 0 ${rem(1.8)}; justify-content: flex-start; }
.aster-home .btn-load.is-focused { transform: scale(1.02); background: rgb(var(--aster-panel) / calc(.9 * var(--aster-glass))); color: var(--aster-ink); box-shadow: 0 0 0 2px var(--aster-accent), 0 0 ${rem(1.4)} color-mix(in oklab, var(--aster-accent) 30%, transparent); }
.aster-home .load-bar { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; }
.aster-home .load-fill { position: absolute; inset: 0; transform-origin: 0 50%; background: linear-gradient(90deg, #3a4cb8, #4d64e0); transition: transform 1s linear, filter .3s ease; overflow: hidden; }
.aster-home .load-fill::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, rgb(255 255 255 / .28), transparent); animation: aster-sheen 2.2s ease-in-out infinite; }
.aster-home .is-held .load-fill { filter: grayscale(1); }
.aster-home .is-held .load-fill::after { display: none; }
.aster-home .btn-load > :not(.load-bar, .load-note) { position: relative; }
.aster-home .load-percent { margin-left: auto; font-size: ${txt(1.7)}; font-variant-numeric: tabular-nums; }
.aster-home .load-note { position: absolute; left: ${rem(0.3)}; top: calc(100% + var(--aster-r) * .7); font-size: ${txt(1.05)}; font-weight: 600; color: var(--aster-ink-2); font-variant-numeric: tabular-nums; }
@keyframes aster-sheen { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
.aster-home .btn-tip { position: absolute; top: calc(100% + var(--aster-r) * .5); font-size: ${txt(1)}; font-weight: 600; color: var(--aster-ink); }
.aster-home .page-info { position: absolute; left: ${rem(4.5)}; bottom: ${rem(14.4)}; transition: opacity var(--aster-t-cover) ease, transform var(--aster-t-page) var(--aster-rail); width: ${rem(58)}; max-width: 62vw; animation: aster-rise var(--aster-t-page) var(--aster-rail) both; }
.aster-home .page-about { margin: 0 0 ${rem(0.9)}; font-size: ${txt(1.25)}; line-height: 1.4; color: var(--aster-ink); display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }
.aster-home .page-facts { display: flex; gap: ${rem(1.8)}; margin-bottom: ${rem(0.8)}; font-size: ${txt(1.1)}; font-weight: 600; color: var(--aster-ink-2); white-space: nowrap; }
.aster-home .page-features { display: flex; gap: ${rem(0.6)}; }
.aster-home .page-features span { padding: ${rem(0.35)} ${rem(0.8)}; border-radius: ${round(0.5)}; font-size: ${txt(1)}; white-space: nowrap; color: var(--aster-ink-2); background: rgb(244 244 241 / .09); }
.aster-home .shots { position: absolute; left: 0; right: 0; bottom: ${rem(3)}; transform-origin: 0 100%; transition: transform var(--aster-t-page) var(--aster-rail), bottom var(--aster-t-page) var(--aster-rail); display: flex; gap: ${rem(1)}; padding: ${rem(0.8)} ${rem(4.5)}; overflow: hidden; animation: aster-rise var(--aster-t-page) var(--aster-rail) .06s both; }
/* The pictures come up and grow once they are chosen. */
.aster-home .on-shots .shots { right: 40%; transform: translateY(${rem(-3)}) scale(1.6667); }
.aster-home .on-shots .page-info { opacity: 0; transform: translateY(${rem(-2)}); }
.aster-home .page.is-bare .shots { bottom: ${rem(12.4)}; }
.aster-home .shot { position: relative; flex: none; height: ${rem(9)}; aspect-ratio: 16 / 9; overflow: hidden; border-radius: ${round(0.9)}; opacity: .62; transition: transform var(--aster-t-focus) var(--aster-rail), opacity var(--aster-t-focus), box-shadow var(--aster-t-focus); }
.aster-home .shot img { display: block; width: 100%; height: 100%; object-fit: cover; }
.aster-home .shot.is-focused { opacity: 1; transform: scale(1.06); box-shadow: 0 0 0 ${rem(0.25)} var(--aster-accent), 0 ${rem(1.25)} ${rem(3)} ${rem(-1)} rgb(0 0 0 / .7); }
.aster-home .shot-play { position: absolute; inset: 0; margin: auto; width: ${rem(3.2)}; height: ${rem(3.2)}; border-radius: 50%; display: grid; place-items: center; background: rgb(var(--aster-base) / .66); box-shadow: inset 0 0 0 1px rgb(244 244 241 / .3); }
.aster-home .shot-play svg { width: ${rem(1.5)}; height: ${rem(1.5)}; }
.aster-home .shot-title { position: absolute; inset: auto ${rem(0.7)} ${rem(0.5)}; font-size: ${txt(0.95)}; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; text-shadow: 0 1px 3px #000; }
.aster-home .options { position: absolute; left: ${rem(4.5)}; bottom: ${rem(35)}; min-width: ${rem(26)}; padding: ${rem(0.8)}; border-radius: ${round(1.4)}; background: #161619; box-shadow: inset 0 0 0 1px rgb(244 244 241 / .14), 0 ${rem(2)} ${rem(5)} rgb(0 0 0 / .6); animation: aster-rise var(--aster-t-pop) var(--aster-rail) both; }
.aster-home .options-title { padding: ${rem(0.6)} ${rem(1.2)} ${rem(0.8)}; font-size: ${txt(1)}; font-weight: 650; letter-spacing: .12em; text-transform: uppercase; color: var(--aster-ink-3); }
.aster-home .option { padding: ${rem(1.1)} ${rem(1.2)}; border-radius: ${round(0.9)}; font-size: ${txt(1.35)}; font-weight: 550; color: var(--aster-ink); }
.aster-home .option.is-focused { background: var(--aster-ink); color: #0b0b0c; }
.aster-home iframe.youtube {
  position: absolute; left: 50%; top: 50%;
  border: 0; pointer-events: none; opacity: 0; transition: opacity 1.1s cubic-bezier(.45, 0, .25, 1);
}
.aster-home iframe.youtube.is-shown { opacity: 1; }
.aster-home iframe.song { display: none; }
.aster-home .viewer { position: absolute; inset: 0; background: rgb(0 0 0 / .94); animation: aster-fade-in var(--aster-t-pop) ease both; }
.aster-home .viewer > * { animation: aster-grow var(--aster-t-pop) var(--aster-rail) both; }
/* See motion.tsx. */
.aster-home .presence { position: absolute; inset: 0; pointer-events: none; transition: opacity var(--aster-t-cover) ease, translate var(--aster-t-cover) ease; }
.aster-home .presence > * { pointer-events: auto; }
.aster-home .presence.is-gone { opacity: 0; translate: 0 1.6vh; }
.aster-home .bg .presence.is-gone { translate: none; }
.aster-home .presence.is-gone * { pointer-events: none; }
.aster-home .dive { position: absolute; z-index: 5; overflow: hidden; border-radius: ${round(1.1)}; pointer-events: none; will-change: transform, opacity; }
.aster-home .viewer > img { width: 100%; height: 100%; object-fit: contain; }

.aster-home .shelf { transition: opacity var(--aster-t-cover) ease, transform var(--aster-t-page) var(--aster-rail); position: absolute; left: ${rem(4.5)}; right: 0; bottom: ${rem(1.5)}; height: ${rem(21)}; outline: none; }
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
/* AsterStore Decky's label: clear of the round corner, in the cover's own scale so its words fit, and the store's mark makes way for it. */
.aster-home .cover-art > .avh-cap-badge { left: ${rem(0.6)}; bottom: ${rem(0.6)}; max-width: calc(100% - ${rem(1.2)}); font-size: ${txt(0.78)}; line-height: 1.5; letter-spacing: 0; }
.aster-home .cover-art > .avh-cap-badge img { height: ${rem(0.9)}; }
.aster-home .cover-frame:has(.avh-cap-badge) .lib-from { top: ${rem(0.6)}; bottom: auto; }
.aster-home .cover-gloss { position: absolute; inset: 0; opacity: 0; transition: opacity .4s ease; background: linear-gradient(145deg, rgb(255 255 255 / .26) 0%, rgb(255 255 255 / .06) 22%, transparent 40%), linear-gradient(0deg, rgb(0 0 0 / .28), transparent 26%); }
.aster-home .is-focused .cover-gloss { opacity: .55; }
.aster-home .cover-placeholder { position: absolute; inset: 0; display: flex; align-items: flex-end; padding: ${rem(1)}; font-size: ${txt(1.1)}; font-weight: 600; line-height: 1.15; }
.aster-home .hero-eyebrow { display: flex; width: max-content; gap: ${rem(2.4)}; transform-origin: 0 50%; white-space: nowrap; }
.aster-home .hero-eyebrow b { font-weight: inherit; }
.aster-home .hero-eyebrow.is-signs { gap: ${rem(1.4)}; }
.aster-home .hero-eyebrow.is-signs b { display: none; }
.aster-home .hero-eyebrow span { display: flex; align-items: center; gap: ${rem(0.9)}; }
.aster-home .hero-eyebrow svg { width: ${rem(2.6)}; height: ${rem(2.6)}; color: var(--aster-ink); }

/* Glass, after rust-glass: what is behind it blurred and brightened, with light caught on the upper edge. */
.aster-home :is(.btn, .options) {
  -webkit-backdrop-filter: blur(${rem(1.4)}) saturate(1.7) brightness(1.08); backdrop-filter: blur(${rem(1.4)}) saturate(1.7) brightness(1.08);
  background: linear-gradient(180deg, rgb(255 255 255 / .16), rgb(255 255 255 / .05) 45%, rgb(255 255 255 / .09)), rgb(24 24 28 / .42);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .34), inset 0 0 0 1px rgb(255 255 255 / .1), inset 0 ${rem(-0.6)} ${rem(1)} ${rem(-0.6)} rgb(255 255 255 / .16), 0 ${rem(0.6)} ${rem(1.8)} rgb(0 0 0 / .32);
}
.aster-home .btn.is-focused:not(.btn-load) { background: var(--aster-ink); }
/* The main button stands apart in a colour of its own: green starts the game, blue gets it. */
/* The small ones have no frame either: an icon on the picture, lit when chosen. */
.aster-home .btn.btn-round, .aster-home .btn.btn-round.is-focused:not(.btn-load) { -webkit-backdrop-filter: none; backdrop-filter: none; background: none; box-shadow: none; }
.aster-home .btn-round::before { content: ""; position: absolute; z-index: -1; inset: ${rem(-0.6)}; background: radial-gradient(closest-side, rgb(125 149 244 / .7), rgb(125 149 244 / .22) 55%, transparent); opacity: 0; scale: .6; transition: opacity var(--aster-t-focus) ease, scale var(--aster-t-focus) var(--aster-rail); }
.aster-home .btn-round.is-focused { color: var(--aster-accent); }
.aster-home .btn-round.is-focused::before { opacity: 1; scale: 1; }
.aster-home .btn-round svg { width: ${rem(2.2)}; height: ${rem(2.2)}; filter: drop-shadow(0 0 ${rem(0.4)} rgb(0 0 0 / .6)); transition: transform .4s cubic-bezier(.3, 1.6, .5, 1); }
.aster-home .btn-round.is-focused svg { transform: scale(1.3); }
.aster-home .btn:is(.btn-play, .btn-load) {
  --aster-main: #17864a; --aster-main-lit: #1a9150; margin-right: ${rem(1.6)}; color: #fff;
  -webkit-backdrop-filter: none; backdrop-filter: none; background: var(--aster-main);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .3), 0 ${rem(0.6)} ${rem(1.8)} rgb(0 0 0 / .32);
}
.aster-home .btn:is(.is-fetch, .btn-load) { --aster-main: #4459cf; --aster-main-lit: #4d64e0; }
.aster-home .btn.btn-load { background: #1b2350; }
.aster-home .btn.btn-load.is-held { background: #2a2b31; }
.aster-home .btn.btn-play.is-focused:not(.btn-load) { background: var(--aster-main-lit); }
.aster-home .btn:is(.btn-play, .btn-load).is-focused { color: #fff; box-shadow: inset 0 1px 0 rgb(255 255 255 / .3), 0 0 0 ${rem(0.22)} #fff, 0 0 ${rem(1.8)} var(--aster-main-lit); }

.aster-home.is-library .hero-layer, .aster-home.is-library .shelf { opacity: 0 !important; pointer-events: none; }
.aster-home .bg::after { content: ""; position: absolute; inset: 0; background: rgb(var(--aster-base) / .8); opacity: 0; transition: opacity .4s ease; }
.aster-home.is-library .bg::after { opacity: 1; }
.aster-home .library {
  --aster-gap: ${rem(1.4)}; --aster-card: calc((100cqw - var(--aster-side, ${rem(9)}) - var(--aster-gap) * (var(--aster-columns, 8) - 1)) / var(--aster-columns, 8));
  --aster-column: calc(var(--aster-card) + var(--aster-gap)); --aster-row: calc(var(--aster-card) * 1.5 + var(--aster-gap));
  position: absolute; inset: 0; overflow: hidden;
}
.aster-home .lib-strip { position: absolute; inset: 0; animation: aster-rise-far var(--aster-t-page) var(--aster-rail) both; }
.aster-home .lib-grid { position: absolute; inset: ${rem(9.2)} 0 0 ${rem(4.5)}; transition: transform var(--aster-t-cover) var(--aster-rail); will-change: transform; }
.aster-home .lib-rows { position: absolute; inset: 0; transition: transform .42s var(--aster-rail); will-change: transform; }
.aster-home .lib-card { position: absolute; width: var(--aster-card); transition: transform .3s var(--aster-rail); }
.aster-home .lib-card.is-focused { z-index: 1; transform: scale(1.07); }
.aster-home .lib-card .cover-frame { border-radius: ${round(1.1)}; }
.aster-home .lib-get { position: absolute; inset: 0; margin: auto; width: ${rem(3.6)}; height: ${rem(3.6)}; display: grid; place-items: center; border-radius: 50%; background: rgb(var(--aster-base) / .72); box-shadow: inset 0 0 0 1px rgb(255 255 255 / .3); }
.aster-home .lib-get svg { width: ${rem(2)}; height: ${rem(2)}; }
.aster-home .lib-from { position: absolute; right: ${rem(0.6)}; bottom: ${rem(0.6)}; display: grid; place-items: center; width: ${rem(2.1)}; height: ${rem(2.1)}; border-radius: 50%; background: rgb(var(--aster-base) / .72); }
.aster-home .lib-from svg { width: ${rem(1.4)}; height: ${rem(1.4)}; }
.aster-home .lib-head { position: absolute; left: 0; right: 0; top: 0; height: ${rem(8)}; padding: ${rem(1.6)} 0 0 ${rem(16)}; display: flex; align-items: flex-start; gap: ${rem(0.8)}; background: linear-gradient(180deg, rgb(var(--aster-base) / .94) 60%, transparent); animation: aster-drop .45s var(--aster-rail) both; }
.aster-home .lib-key { align-self: flex-start; margin-top: ${rem(1)}; padding: ${rem(0.2)} ${rem(0.6)}; border-radius: ${round(0.5)}; font-size: ${txt(0.9)}; font-weight: 700; color: var(--aster-ink-2); box-shadow: inset 0 0 0 1px rgb(244 244 241 / .4); }
.aster-home .lib-tabs { position: relative; display: flex; gap: var(--aster-between); padding: ${rem(0.4)}; --aster-between: ${rem(1.1)}; }
.aster-home .lib-tab { position: relative; display: grid; place-items: center; width: ${rem(3.4)}; height: ${rem(3.4)}; border-radius: 50%; cursor: pointer; color: var(--aster-ink-2); transition: color .25s; }
.aster-home .lib-tab[aria-selected=true] { color: #fff; }
.aster-home .lib-tab svg { width: ${rem(1.95)}; height: ${rem(1.95)}; transition: transform .45s cubic-bezier(.3, 1.6, .5, 1); }
.aster-home .lib-tab[aria-selected=true] svg { transform: scale(1.3); }
.aster-home .is-active .lib-tab[aria-selected=true] svg { transform: scale(1.45); }
/* No frame: the icons stand on the picture, and a soft light slides to the chosen one. */
.aster-home .lib-blob { position: absolute; left: 0; width: ${rem(3.4)}; top: ${rem(0.4)}; height: ${rem(3.4)}; transition: transform .5s cubic-bezier(.3, 1.45, .5, 1); }
.aster-home .lib-blob::before { content: ""; position: absolute; inset: ${rem(-0.9)}; background: radial-gradient(closest-side, rgb(125 149 244 / .62), rgb(125 149 244 / .2) 55%, transparent); transition: scale .3s var(--aster-rail); }
.aster-home .is-active .lib-blob::before { scale: 1.3; }
.aster-home .is-active .lib-tab[aria-selected=true] { color: var(--aster-accent); }
.aster-home .lib-head .lib-key { padding: 0 ${rem(0.3)}; margin-top: ${rem(1.45)}; box-shadow: none; opacity: .6; }
/* The bar itself is the eye's lid (the shape "field"); here is only what stands on it. */
.aster-home .search-bar { position: absolute; z-index: 3; left: ${rem(7.7)}; top: ${rem(2.33)}; width: ${rem(36.9)}; height: ${rem(3)}; display: grid; align-items: center; color: #1b2036; font-size: ${txt(1.45)}; font-weight: 600; letter-spacing: .01em; text-align: center; cursor: text; border-radius: ${round(1.5)}; box-shadow: 0 ${rem(0.5)} ${rem(2.4)} rgb(91 120 238 / .45); animation: aster-search-in .3s .3s ease-out backwards; }
/* Light from above on the white, and a soft blue under it, as the dot has. */
.aster-home .search-bar::before { content: ""; position: absolute; inset: 0; border-radius: 0 ${rem(1.5)} ${rem(1.5)} 0; background: linear-gradient(180deg, transparent 40%, rgb(125 149 244 / .2)); mask-image: linear-gradient(90deg, transparent, #000 12%); pointer-events: none; }
@keyframes aster-search-in { from { opacity: 0; } }
/* What the search finds shows in the dot: a tick and a hop, or a red cross and a shake of the whole bar. */
.aster-home .eye-sign { fill: none; stroke: #fff; stroke-width: 6.5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; transform-origin: 50px 50px; }
.aster-home.is-hit .eye-tick { animation: aster-tick 1.5s ease-out; }
.aster-home.is-hit .eye-mark > .eye-dot { animation: aster-hop .62s ease-out; }
.aster-home.is-hit .eye-mark > .eye-dot:not(.eye-pupil) { animation: aster-hop .62s ease-out, aster-glint 1.5s ease; }
.aster-home.is-miss .eye { --aster-iris: #f2455f !important; }
.aster-home.is-miss .eye :is(.iris, .iris-light, .iris-dark), .aster-home.is-miss .eye::after { transition-duration: .22s; }
.aster-home.is-miss .eye-cross { opacity: 1; stroke-dashoffset: 0; transition: stroke-dashoffset .3s ease-out, opacity .1s; }
.aster-home.is-miss .eye-mark > .eye-dot:not(.eye-pupil) { opacity: 0; }
.aster-home.is-miss .search-bar { color: #b3203a; }
.aster-home.is-miss .search-bar > b { background: #e23a55; }
.aster-home .search-bar, .aster-home .search-bar > b { transition: color .25s ease, background-color .25s ease; }
.aster-home.miss-0 :is(.eye, .search-bar) { animation: aster-no-0 .42s ease-in-out; }
.aster-home.miss-1 :is(.eye, .search-bar) { animation: aster-no-1 .42s ease-in-out; }
${[0, 1].map((i) => `@keyframes aster-no-${i} { 20% { translate: ${rem(-0.55)} 0; } 45% { translate: ${rem(0.45)} 0; } 70% { translate: ${rem(-0.25)} 0; } }`).join("\n")}
@keyframes aster-hop { 25% { translate: 0 -11px; scale: .96 1.05; } 50% { translate: 0 0; scale: 1.08 .93; } 72% { translate: 0 -4px; scale: 1; } }
@keyframes aster-glint { 12%, 78% { opacity: 0; } }
@keyframes aster-tick { 0% { opacity: 0; stroke-dashoffset: 1; translate: 0 -8px; } 14% { opacity: 1; stroke-dashoffset: 1; translate: 0 -10px; } 34% { translate: 0 0; } 40%, 78% { opacity: 1; stroke-dashoffset: 0; } 100% { opacity: 0; stroke-dashoffset: 0; } }
.aster-home .search-bar > * { grid-area: 1 / 1; min-width: 0; padding: 0 ${rem(4)}; white-space: nowrap; overflow: hidden; }
.aster-home .search-bar :is(div, label) { margin: 0 !important; width: 100%; box-sizing: border-box; background: none; border: 0; box-shadow: none; }
.aster-home .search-bar input { width: 100% !important; min-height: 0 !important; height: ${rem(3)} !important; line-height: ${rem(3)} !important; text-align: center !important; margin: 0 !important; padding: 0 !important; border: 0 !important; outline: 0; background: none !important; box-shadow: none !important; color: inherit !important; font: inherit !important; caret-color: #3d5bd9; }
.aster-home .search-bar .search-hint { opacity: .42; pointer-events: none; }
.aster-home .search-bar > b { justify-self: end; min-width: ${rem(2)}; margin-right: ${rem(0.5)}; padding: 0 ${rem(0.6)}; line-height: ${rem(2)}; border-radius: ${round(1)}; background: #4a67e0; color: #fff; font-size: ${txt(1.1)}; font-variant-numeric: tabular-nums; box-sizing: border-box; pointer-events: none; }
.aster-home .lib-strip { transition: opacity .35s ease, scale .45s var(--aster-rail); }
.aster-home .is-searching .lib-strip { opacity: .45; }
.aster-home .is-found .lib-strip { opacity: 0; scale: .96; pointer-events: none; }
.aster-home .lib-found { position: absolute; inset: 0; animation: aster-rise-far .45s var(--aster-rail) both; }
.aster-home .lib-none { position: absolute; left: ${rem(8.2)}; top: ${rem(10)}; font-size: ${txt(1.6)}; color: var(--aster-ink-2); }
.aster-home .lib-head > * { transition: opacity .25s ease; }
.aster-home .is-searching .lib-head > * { opacity: 0; pointer-events: none; }
.aster-home .lib-sort { display: flex; align-items: center; gap: ${rem(0.8)}; font-size: ${txt(1.2)}; color: var(--aster-ink-2); cursor: pointer; }
.aster-home .lib-sort .lib-key { align-self: center; margin: 0; }
.aster-home .lib-name { display: flex; justify-content: space-between; align-items: center; position: absolute; left: 0; right: 0; bottom: 0; padding: ${rem(3)} ${rem(4.5)} ${rem(1.2)}; font-size: ${txt(1.5)}; font-weight: 650; background: linear-gradient(0deg, rgb(var(--aster-base) / .92) 30%, transparent); }

.aster-home .library-card { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${rem(1.1)}; color: var(--aster-ink-2); font-size: ${txt(0.9)}; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; }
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
.aster-launch .launch-wait { position: absolute; left: 0; right: 0; bottom: 9vh; text-align: center; font-size: ${txt(1.5)}; font-weight: 600; color: var(--aster-ink); text-shadow: 0 0 1vw #000; animation: aster-fade-in .6s ease 5s both; }
.aster-launch .launch-wait i { display: inline-block; width: .3em; height: .3em; margin-left: .35em; border-radius: 50%; background: currentColor; animation: aster-dot 1.2s ease-in-out infinite; }
.aster-launch .launch-wait i:nth-child(2) { animation-delay: .2s; }
.aster-launch .launch-wait i:nth-child(3) { animation-delay: .4s; }
.aster-launch .launch-name { font-size: ${txt(5)}; font-weight: 700; color: var(--aster-ink); text-shadow: 0 .3vw 1.2vw #000; }

@keyframes aster-dot { 0%, 100% { opacity: .25; } 50% { opacity: 1; } }
@keyframes aster-rise { from { opacity: 0; transform: translateY(24px); } }
@keyframes aster-rise-far { from { opacity: 0; transform: translateY(12vh); } }
@keyframes aster-drop { from { opacity: 0; transform: translateY(-20px); } }
@keyframes aster-grow { from { transform: scale(.94); } }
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
/* Downloads: the picture stays free on the right, everything to read stands on the left. */
.aster-home .bg-layer.is-ready { animation: none; }
.aster-home.is-downloads .eye-button { transform: scale(1.12); }
.aster-home .dl-head { position: absolute; left: ${rem(12.6)}; top: ${rem(1.8)}; height: ${rem(6)}; display: flex; align-items: center; gap: ${rem(2.2)}; animation: aster-rise .4s var(--aster-rail) both; }
.aster-home .dl-head i { width: 1px; height: ${rem(3.8)}; background: rgb(244 244 241 / .42); }
.aster-home .dl-head h1 { margin: 0; font-size: ${txt(2.9)}; font-weight: 420; letter-spacing: -.01em; text-shadow: 0 1px 8px rgb(0 0 0 / .5); }
.aster-home .dl-shade { position: absolute; inset: 0; background: linear-gradient(rgb(var(--aster-base) / .72), transparent 24%),
  linear-gradient(90deg, rgb(var(--aster-base) / .94) 0%, rgb(var(--aster-base) / .84) 36%, rgb(var(--aster-base) / .58) 62%, rgb(var(--aster-base) / 0) 88%),
  linear-gradient(0deg, rgb(var(--aster-base) / .92) 0%, rgb(var(--aster-base) / .5) 24%, rgb(var(--aster-base) / 0) 46%); }
.aster-home .dl-main { position: absolute; left: ${rem(4.5)}; top: 0; bottom: ${rem(16.6)}; padding-top: ${rem(9.6)}; display: flex; align-items: center; gap: ${rem(3.2)}; }
.aster-home .dl-cover { flex: none; width: ${rem(22)}; aspect-ratio: 2 / 3; animation: aster-rise .4s var(--aster-rail) both; }
.aster-home .dl-cover .cover-frame { position: relative; width: 100%; height: 100%; }
.aster-home .dl-column { width: ${rem(52)}; display: flex; flex-direction: column; animation: aster-rise .4s var(--aster-rail) .05s both; }
.aster-home .dl-logo { align-self: flex-start; max-width: ${rem(37.5)}; max-height: ${rem(10.5)}; margin-bottom: ${rem(2)}; object-fit: contain; object-position: 0 100%; filter: drop-shadow(0 ${rem(0.2)} ${rem(1)} rgb(0 0 0 / .6)); }
.aster-home .dl-name { margin: 0 0 ${rem(1.6)}; font-size: ${txt(4)}; line-height: 1.12; font-weight: 700; letter-spacing: -.02em; text-wrap: balance; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
.aster-home .dl-name.is-long { font-size: ${txt(2.7)}; -webkit-line-clamp: 3; }
/* The name stands right beside it: here a game without a cover shows its first letter. */
.aster-home.is-downloads .cover-placeholder { display: block; padding: 0; text-align: center; font-size: 0; line-height: 0; background: linear-gradient(160deg, rgb(125 149 244 / .3), rgb(125 149 244 / .06)); }
.aster-home.is-downloads .cover-placeholder::first-letter { font-size: ${txt(9)}; line-height: ${rem(33)}; font-weight: 700; color: rgb(244 244 241 / .8); }
.aster-home.is-downloads .dl-card .cover-placeholder::first-letter { font-size: ${txt(2.4)}; line-height: ${rem(7.6)}; }
.aster-home .dl-note { margin: 0 0 ${rem(2)}; font-size: ${txt(1.65)}; color: var(--aster-ink-2); }
.aster-home .dl-line { display: flex; align-items: flex-end; justify-content: space-between; gap: ${rem(2)}; }
.aster-home .dl-state { display: flex; align-items: center; gap: ${rem(0.8)}; padding-bottom: ${rem(0.7)}; font-size: ${txt(1.65)}; font-weight: 600; }
.aster-home .dl-state > i { width: ${rem(0.8)}; height: ${rem(0.8)}; border-radius: 50%; background: #6d86ff; }
.aster-home .dl-state svg { width: ${rem(1.8)}; height: ${rem(1.8)}; }
.aster-home .dl-state.is-done { color: #7fe0a0; }
.aster-home .is-failed { color: #ff9a86 !important; }
.aster-home .dl-percent { font-size: ${txt(5.8)}; line-height: 1; font-weight: 600; letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
.aster-home .dl-percent small { margin-left: .06em; font-size: .46em; font-weight: 600; letter-spacing: 0; color: var(--aster-ink-2); }
.aster-home .dl-bar { position: relative; height: ${rem(1.6)}; margin-top: ${rem(1)}; border-radius: 99px; overflow: hidden; background: rgb(244 244 241 / .16); box-shadow: inset 0 1px 2px rgb(0 0 0 / .45); }
.aster-home .dl-bar > div { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; background: linear-gradient(180deg, rgb(255 255 255 / .34), rgb(255 255 255 / 0) 55%), linear-gradient(90deg, #3f55d8, #7d95f4); transition: transform 1s linear, filter .3s ease; }
.aster-home .dl-bar.is-held > div { filter: grayscale(1) brightness(1.15); }
.aster-home .dl-stats { display: flex; flex-wrap: wrap; gap: ${rem(0.4)} ${rem(2.2)}; min-height: ${rem(1.8)}; margin-top: ${rem(1.2)}; font-size: ${txt(1.5)}; font-weight: 500; color: rgb(244 244 241 / .86); font-variant-numeric: tabular-nums; }
.aster-home .dl-stats span { display: flex; align-items: center; gap: ${rem(0.5)}; }
.aster-home .dl-stats svg { width: ${rem(1.7)}; height: ${rem(1.7)}; }
.aster-home .dl-actions { display: flex; gap: ${rem(1)}; margin-top: ${rem(2)}; }
.aster-home .dl-actions .btn { border-radius: 99px; }
.aster-home .dl-actions .dl-said { width: auto; padding: 0 ${rem(2.2)}; }
.aster-home .dl-actions .btn:is(.btn-round, .dl-said) { background: linear-gradient(180deg, rgb(255 255 255 / .2), rgb(255 255 255 / .07)); box-shadow: inset 0 1px 0 rgb(255 255 255 / .3), inset 0 0 0 1px rgb(244 244 241 / .13); }
.aster-home .dl-actions .btn:is(.btn-round, .dl-said).is-focused:not(.btn-load) { background: var(--aster-ink); color: #0b0b0c; }
.aster-home .dl-actions :is(.btn-round, .dl-said)::before { display: none; }
.aster-home .dl-actions .btn-round svg { filter: none; }
.aster-home .btn.dl-go, .aster-home .btn.dl-go.is-focused:not(.btn-load) { background: linear-gradient(180deg, #5b75f0, #3f55d8); color: #fff; }
.aster-home .btn.dl-go.is-focused { box-shadow: 0 0 0 ${rem(0.22)} var(--aster-ink), 0 0 ${rem(2)} rgb(91 117 240 / .55); }
.aster-home .dl-next { position: absolute; left: 0; right: 0; bottom: ${rem(2.6)}; }
.aster-home .dl-title { display: flex; align-items: center; gap: ${rem(0.9)}; margin: 0 ${rem(4.5)} ${rem(0.4)}; font-size: ${txt(1.75)}; font-weight: 500; }
.aster-home .dl-title span { min-width: ${rem(2)}; padding: 0 ${rem(0.6)}; border-radius: 99px; font-size: ${txt(1.2)}; line-height: ${rem(2)}; font-weight: 600; text-align: center; background: rgb(244 244 241 / .15); }
.aster-home .dl-row { display: flex; gap: ${rem(1.2)}; padding: ${rem(0.8)} ${rem(4.5)}; overflow: auto hidden; scrollbar-width: none; }
.aster-home .dl-card { flex: none; display: flex; align-items: center; gap: ${rem(1.3)}; width: ${rem(28.8)}; height: ${rem(10)}; padding: ${rem(0.8)}; border-radius: ${round(1.4)}; background: linear-gradient(160deg, rgb(255 255 255 / .13), rgb(255 255 255 / .02) 58%), rgb(var(--aster-panel) / calc(.6 * var(--aster-glass))); box-shadow: inset 0 1px 0 rgb(255 255 255 / .2), inset 0 0 0 1px rgb(244 244 241 / .1); transition: transform .16s var(--aster-rail), box-shadow .16s ease, background .16s ease; }
.aster-home .dl-card.is-focused { transform: scale(1.04); background: rgb(48 50 62 / .92); box-shadow: inset 0 0 0 ${rem(0.2)} var(--aster-ink), 0 ${rem(0.6)} ${rem(1.8)} rgb(0 0 0 / .45); }
.aster-home .dl-card .cover-frame { position: relative; flex: none; height: 100%; width: auto; aspect-ratio: 2 / 3; border-radius: ${round(0.6)}; }
.aster-home .dl-about { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: ${rem(0.4)}; font-size: ${txt(1.25)}; font-weight: 480; color: var(--aster-ink-2); }
.aster-home .dl-about > * { overflow: hidden; text-overflow: ellipsis; }
.aster-home .dl-about b { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; font-size: ${txt(1.55)}; line-height: 1.22; font-weight: 560; color: var(--aster-ink); }
.aster-home .dl-about em { height: ${rem(0.45)}; margin-top: ${rem(0.3)}; border-radius: 99px; background: rgb(244 244 241 / .16); }
.aster-home .dl-about em i { display: block; height: 100%; border-radius: inherit; background: #7d95f4; transform-origin: 0 50%; }
.aster-home .dl-card.is-focused .cover-frame { box-shadow: none; }
.aster-home .dl-tick { position: absolute; right: ${rem(0.4)}; bottom: ${rem(0.4)}; display: grid; place-items: center; width: ${rem(1.9)}; height: ${rem(1.9)}; border-radius: 50%; color: #08240f; background: #7fe0a0; }
.aster-home .dl-tick svg { width: ${rem(1.4)}; height: ${rem(1.4)}; }
.aster-home.is-downloads .options { right: auto; bottom: ${rem(16.6)}; width: ${rem(28.8)}; }
@media (max-aspect-ratio: 3 / 2) { .aster-home .dl-column { width: ${rem(46)}; } }
@media (prefers-reduced-motion: reduce) {
  .aster-home *, .aster-home, .aster-launch *, .aster-launch { animation: none !important; transition: none !important; }
}
/* Asked for in the settings: fades stay, nothing travels. */
:is(.aster-home, .aster-launch).is-calm, :is(.aster-home, .aster-launch).is-calm :not(.film, .bg-layer, .hero-layer) { animation: none !important; transition-property: opacity, background, color, box-shadow !important; transition-duration: .12s !important; }
.aster-home.is-light * { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
.aster-home.is-light :is(.options, .lib-tabs, .search-bar) { background-color: rgb(24 24 28 / .96) !important; }
/* Behind a game nothing moves. */
.aster-home.is-covered-up, .aster-home.is-covered-up * { animation-play-state: paused !important; }
/* A guest in the header of Steam's own screens. */
.aster-home.is-visitor { position: fixed; inset: 0 auto auto 0; z-index: 7000; width: 0; height: 0; overflow: visible; background: none; pointer-events: none; }
.aster-home.is-visitor .eye-button { left: 14px; top: 3px; transform: scale(.52); }
.aster-home.is-visitor.is-waiting .eye-button > * { transform-origin: 50% 50%; animation: aster-turn 1.4s linear infinite; }
@keyframes aster-turn { to { rotate: 1turn; } }
.aster-home.is-covered :is(.hero-layer, .shelf, .page) { opacity: 0; }
.aster-home .waking { position: absolute; inset: 0; z-index: 9; width: 100%; height: 100%; }
.aster-home .hero-live { color: #6fe08a; }
.aster-home .hero-live i { width: ${rem(0.7)}; height: ${rem(0.7)}; margin-right: ${rem(0.7)}; border-radius: 50%; background: currentColor; box-shadow: 0 0 ${rem(0.8)} currentColor; }
.aster-home .hero-resume { display: flex; align-items: center; gap: ${rem(0.9)}; align-self: center; font-size: ${txt(1.35)}; font-weight: 650; }
.aster-home .hero-resume b { display: grid; place-items: center; width: ${rem(2.6)}; height: ${rem(2.6)}; border-radius: 50%; background: var(--aster-ink); color: #0b0b0c; font-weight: 750; }
.aster-home .is-live .cover-frame::after { content: ""; position: absolute; right: ${rem(0.7)}; top: ${rem(0.7)}; width: ${rem(0.9)}; height: ${rem(0.9)}; border-radius: 50%; background: #6fe08a; box-shadow: 0 0 0 ${rem(0.25)} rgb(var(--aster-base) / .7), 0 0 ${rem(1)} #6fe08a; }
.aster-home .library-card span { padding: 0 ${rem(0.6)}; text-align: center; line-height: 1.4; }
.aster-home .trophies { --aster-trophy: ${rem(7)}; position: absolute; inset: 0; padding: ${rem(7)} ${rem(4.5)} 0; background: linear-gradient(rgb(var(--aster-base) / .8), rgb(var(--aster-base) / .94) 30%); animation: aster-rise .35s var(--aster-rail) both; }
.aster-home .trophies-head { display: flex; justify-content: space-between; align-items: flex-end; }
.aster-home .trophies-head small { display: block; font-size: ${txt(1.2)}; font-weight: 650; letter-spacing: .12em; text-transform: uppercase; color: var(--aster-ink-3); }
.aster-home .trophies-head > div:first-child b { font-size: ${txt(3)}; font-weight: 600; letter-spacing: -.02em; }
.aster-home .trophies-count { display: flex; align-items: baseline; gap: ${rem(0.6)}; font-size: ${txt(1.8)}; color: var(--aster-ink-2); font-variant-numeric: tabular-nums; }
.aster-home .trophies-count svg { align-self: center; width: ${rem(2.6)}; height: ${rem(2.6)}; color: var(--aster-accent); }
.aster-home .trophies-count b { font-size: ${txt(3.4)}; font-weight: 600; color: var(--aster-ink); }
.aster-home .trophies-count em { margin-left: ${rem(1)}; font-style: normal; font-size: ${txt(1.35)}; }
.aster-home :is(.trophies-bar, .trophy-bar) { display: block; height: ${rem(0.5)}; border-radius: ${round(0.25)}; background: rgb(244 244 241 / .14); overflow: hidden; }
.aster-home :is(.trophies-bar, .trophy-bar) i { display: block; height: 100%; border-radius: inherit; background: var(--aster-accent); transform-origin: 0 50%; transition: transform .9s var(--aster-rail) .15s; }
.aster-home .trophies-bar { margin: ${rem(1.2)} 0 ${rem(1.8)}; }
.aster-home .trophies-sides { display: grid; grid-template-columns: 1fr 1fr; gap: ${rem(3)}; }
.aster-home .trophies-side h3 { margin: 0 0 ${rem(1)}; font-size: ${txt(1.5)}; font-weight: 600; }
.aster-home .trophies-side h3 span { margin-left: ${rem(0.7)}; color: var(--aster-ink-3); }
.aster-home .trophies-window { position: relative; height: calc(var(--aster-trophy) * 5.6); margin: 0 ${rem(-0.6)}; padding: 0 ${rem(0.6)}; overflow: hidden; -webkit-mask-image: linear-gradient(#000 88%, transparent); }
.aster-home .trophies-list { position: absolute; inset: ${rem(0.4)} ${rem(0.6)} auto; transition: transform .32s var(--aster-rail); }
.aster-home .trophy-place { position: absolute; left: 0; right: 0; height: calc(var(--aster-trophy) - var(--aster-r) * .8); }
.aster-home .trophy { display: flex; align-items: center; gap: ${rem(1.3)}; height: 100%; padding: 0 ${rem(1.3)}; border-radius: ${round(1.2)}; background: rgb(244 244 241 / .06); transition: background .2s ease, color .2s ease, transform .25s var(--aster-rail); }
.aster-home .trophy.is-focused { background: var(--aster-ink); color: #0b0b0c; transform: scale(1.015); }
.aster-home .trophy-picture { flex: none; display: grid; place-items: center; width: ${rem(4.2)}; height: ${rem(4.2)}; border-radius: ${round(0.7)}; overflow: hidden; background: rgb(127 127 127 / .22); }
.aster-home .trophy-picture img { width: 100%; height: 100%; object-fit: cover; }
.aster-home .trophy-picture svg { width: ${rem(2)}; height: ${rem(2)}; }
.aster-home .is-locked .trophy-picture img { filter: grayscale(1); opacity: .7; }
.aster-home .trophy-words { flex: 1; min-width: 0; }
.aster-home .trophy-words > * { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.aster-home .trophy-words b { font-size: ${txt(1.4)}; font-weight: 600; }
.aster-home .trophy-words small { margin-top: ${rem(0.3)}; font-size: ${txt(1.15)}; opacity: .7; }
.aster-home .trophy-bar { height: ${rem(0.35)}; margin-top: ${rem(0.6)}; }
.aster-home .is-focused .trophy-bar { background: rgb(var(--aster-base) / .18); }
.aster-home .is-focused .trophy-bar i { background: #b98f00; }
.aster-home .trophy-side { flex: none; display: flex; flex-direction: column; align-items: flex-end; gap: ${rem(0.4)}; font-size: ${txt(1.1)}; opacity: .7; }
.aster-home .trophies-wait { display: flex; justify-content: center; gap: ${rem(0.8)}; padding-top: ${rem(14)}; }
.aster-home .trophies-wait i { width: ${rem(1)}; height: ${rem(1)}; border-radius: 50%; background: var(--aster-ink); animation: aster-wait 1s ease-in-out infinite alternate; }
.aster-home .trophies-wait i:nth-child(2) { animation-delay: .2s; }
.aster-home .trophies-wait i:nth-child(3) { animation-delay: .4s; }
@keyframes aster-wait { from { opacity: .2; } }
.aster-home .tonight { position: absolute; inset: 0; background: rgb(var(--aster-base) / .9); text-align: center; }
.aster-home .tonight-title { padding-top: ${rem(9)}; font-size: ${txt(3.4)}; font-weight: 600; letter-spacing: -.02em; animation: aster-rise .4s var(--aster-rail) both; }
.aster-home .reel { position: absolute; left: 0; right: 0; top: ${rem(12)}; height: ${rem(32)}; -webkit-mask-image: linear-gradient(90deg, transparent, #000 24%, #000 76%, transparent); }
.aster-home .reel-strip { position: absolute; width: max-content; left: 50%; top: ${rem(6.4)}; display: flex; gap: ${rem(1.6)}; margin-left: ${rem(-6.4)}; will-change: transform; }
.aster-home .reel-card { position: relative; flex: none; width: ${rem(12.8)}; height: ${rem(19.2)}; transition: transform .5s cubic-bezier(.3, 1.5, .5, 1), opacity .4s ease; }
.aster-home .reel-card .cover-frame { position: absolute; inset: 0; border-radius: ${round(1.2)}; overflow: hidden; }
.aster-home .tonight.is-landed .reel-card { opacity: .22; transform: scale(.92); }
.aster-home .tonight.is-landed .reel-card.is-past { visibility: hidden; }
.aster-home .tonight.is-landed .reel-card.is-chosen { opacity: 1; transform: scale(1.12); }
.aster-home .tonight.is-landed .is-chosen .cover-frame { box-shadow: 0 0 0 ${rem(0.25)} var(--aster-accent), 0 0 ${rem(3)} color-mix(in oklab, var(--aster-accent) 45%, transparent); }
.aster-home .tonight-answer { position: absolute; left: 0; right: 0; top: ${rem(41.5)}; opacity: 0; transform: translateY(${rem(1.5)}); transition: opacity .3s ease, transform .4s var(--aster-rail); }
.aster-home .tonight.is-landed .tonight-answer { opacity: 1; transform: none; transition-delay: .15s; }
.aster-home .tonight-answer > b { display: block; font-size: ${txt(2.6)}; font-weight: 600; }
.aster-home .tonight-answer > span { display: block; margin-top: ${rem(0.5)}; font-size: ${txt(1.35)}; color: var(--aster-ink-2); }
.aster-home .tonight-buttons { display: flex; justify-content: center; gap: ${rem(1.2)}; margin-top: ${rem(2)}; }
.aster-home .tonight-buttons .btn { min-width: ${rem(16)}; padding: 0 ${rem(2.4)}; }
.aster-home { touch-action: none; user-select: none; -webkit-user-select: none; }
.aster-home input { user-select: text; -webkit-user-select: text; }
.aster-home :is(.dl-row, .lab) { touch-action: auto; }
.aster-home { --aster-tap: 44px; }
.aster-home .hand-keys { position: absolute; z-index: 8; right: max(${rem(4.2)}, var(--cut-r, 0px)); bottom: max(${rem(1.4)}, env(safe-area-inset-bottom, 0px)); display: flex; gap: ${rem(1)}; animation: aster-hand-rest .6s ease 4s forwards; }
@keyframes aster-hand-rest { to { opacity: .55; } }
/* Covers and rows reach the bottom there; beside the tabs and the title there is room. */
.aster-home.is-covered .hand-keys { right: auto; bottom: auto; left: ${rem(11.5)}; top: ${rem(0.5)}; }
/* Back ends the Library's bottom line, after the sorting. */
.aster-home.is-library .hand-keys { right: ${rem(4.5)}; bottom: ${rem(1)}; }
.aster-home.is-library .hand-key { position: relative; width: ${rem(12)}; height: max(${rem(3.8)}, 34px); }
/* Looks slim beside the text and is still as tall as a finger needs. */
.aster-home.is-library .hand-key::after { content: ""; position: absolute; inset: calc((max(${rem(3.8)}, 34px) - max(${rem(3.8)}, var(--aster-tap))) / 2) 0; }
.aster-home[data-hand].is-library .lib-name { min-height: calc(${rem(4)} + max(${rem(3.8)}, 34px)); padding-bottom: ${rem(1)}; padding-right: calc(${rem(4.5)} + max(${rem(12)}, var(--aster-tap)) + ${rem(2.4)}); }
.aster-home.is-downloads:has(.dl-next) .hand-keys { bottom: ${rem(15.2)}; }
${low(TINY)} { .aster-home.is-downloads:has(.dl-next) .hand-keys { bottom: ${rem(9.6)}; } }
${narrow(84)} { .aster-home:is(.is-library, .is-covered) .hand-keys { top: auto; right: auto; left: 50%; bottom: ${rem(1.4)}; transform: translateX(-50%); } .aster-home[data-hand].is-library .lib-name { min-height: 0; padding-right: ${rem(2.5)}; } [data-hand].is-library :is(.corner-place:first-child, .corner-place.is-here) { display: none; } [data-hand].is-library .library, [data-hand].is-covered .pad { bottom: calc(var(--aster-tap) + var(--aster-r) * 2.4); } }
.aster-home .hand-key { display: grid; place-items: center; min-width: max(${rem(9)}, var(--aster-tap)); height: max(${rem(4.6)}, var(--aster-tap)); padding: 0 ${rem(2)}; border-radius: 99px; background: linear-gradient(165deg, rgb(var(--aster-panel) / .9), rgb(var(--aster-base) / .94)); box-shadow: inset 0 0 0 1px rgb(244 244 241 / .16), 0 8px 24px rgb(0 0 0 / .4); color: var(--aster-ink); font-size: ${txt(1.6)}; cursor: pointer; }
.aster-home .hand-key:is(:hover, :active) { background: var(--aster-ink); color: #0b0b0c; }
.aster-home .lib-key.is-turn { cursor: pointer; }
.aster-home .corner-quick { display: none; }
/* For a hand: what is drawn small is pressed on as much as a fingertip covers, never on its neighbour. */
.aster-home[data-hand] .corner-quick { display: flex; }
.aster-home[data-hand] .corner-places { gap: 0; top: calc(100% - var(--aster-r) * .6); right: calc((max(var(--aster-tap), var(--aster-r) * 3.8) - var(--aster-r) * 2.1) / -2); }
.aster-home[data-hand] .corner-place { width: max(var(--aster-tap), ${rem(3.8)}); height: var(--aster-tap); align-items: center; justify-content: center; }
.aster-home[data-hand] .corner-place::before { inset: ${rem(0.2)}; }
.aster-home[data-hand] :is(.corner-net, .corner-battery, .lib-key, .lib-sort, .btn, .eye-button, .lib-tab)::after { content: ""; position: absolute; left: 50%; top: 50%; width: max(100%, var(--aster-tap)); height: max(100%, var(--aster-tap)); transform: translate(-50%, -50%); }
.aster-home[data-hand] :is(.lib-key, .lib-sort, .btn) { position: relative; }
.aster-home[data-hand].is-library .eye-button::after { width: calc(var(--aster-tap) / .75); height: calc(var(--aster-tap) / .75); }
.aster-home[data-hand]:is(.is-page, .is-settings, .is-covered) .eye-button::after { width: calc(var(--aster-tap) / .65); height: calc(var(--aster-tap) / .65); }
.aster-home[data-hand] .corner { gap: max(${rem(1.5)}, 14px); }
.aster-home[data-hand] :is(.option, .set-row, .side-item) { min-height: var(--aster-tap); }
${fitCss}`;
