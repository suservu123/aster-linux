// The settings in Aster Aurora: midnight navy, one light, thin lines, and pearl for what is chosen.
import { LOW, low, narrow, rem, round, smaller, txt, THIN, TINY, WIDE_EDGE } from "./unit";

const S = ".aster-home.is-settings";
const SPRING = "cubic-bezier(.25, 1.18, .4, 1)";
const glow = (share: number) => `color-mix(in oklab, var(--aster-accent) ${share}%, transparent)`;
export const auroraCss = `
${S} { --aster-ink: #f5f7ff; --aster-ink-2: #aab6cc; --aster-ink-3: #8a98b3; --aster-line: rgb(170 190 230 / .13); --pearl: linear-gradient(180deg, #fff, #dfe8f7); --set-dark: #0b1628; background: rgb(var(--aster-base)); }
${S} .aurora { position: absolute; inset: 0; background: var(--aurora) 100% 0 / cover no-repeat; }
${S} .aurora-tint { position: absolute; inset: 0; background: radial-gradient(30% 17% at 90% 4%, rgb(3 10 26 / .5), transparent), radial-gradient(46% 60% at 62% 104%, ${glow(9)}, transparent); }
${S}[data-theme="midnight"] .aurora { filter: hue-rotate(42deg); }
${S}[data-theme="oled"] .aurora { filter: contrast(1.25) brightness(.86); mask-image: linear-gradient(#000, transparent 34%); }
${S}[data-theme="mono"] .aurora { filter: grayscale(1); }
${S} .eye-button { left: ${rem(4)}; top: ${rem(2)}; transform: scale(.92); }
${S} .set-title { position: absolute; left: ${rem(11.2)}; top: ${rem(2)}; height: ${rem(5)}; display: flex; align-items: center; gap: ${rem(2.4)}; }
${S} .set-title i { flex: none; width: 1px; height: ${rem(4)}; background: rgb(214 226 250 / .5); }
${S} .set-title h1 { margin: 0; font-size: ${txt(2.9)}; font-weight: 420; letter-spacing: -.01em; }
${S} .corner { transform: translateY(${rem(-0.9)}); }
${S} .corner-date { font-size: ${txt(1.45)}; font-weight: 450; letter-spacing: 0; text-transform: none; color: var(--aster-ink); }
${S} .corner-battery { font-size: ${txt(1.45)}; font-weight: 450; }
${S} .corner-place:not(.is-focused) { opacity: .8; }
${S} .corner-time { font-size: ${txt(2)}; }
${S} .pad { position: absolute; inset: ${rem(10.2)} ${WIDE_EDGE} ${rem(6.2)} max(${rem(2)}, 50cqw - ${rem(61)}); display: grid; grid-template-columns: ${rem(23.5)} minmax(0, 1fr); gap: ${rem(3)}; }
${S} .set-keys { position: absolute; right: max(${rem(4.2)}, 50cqw - ${rem(58.8)}); bottom: ${rem(2)}; display: flex; gap: ${rem(3)}; font-size: ${txt(1.6)}; font-weight: 430; }
${S} .set-keys span { display: flex; align-items: center; gap: ${rem(1)}; padding: ${rem(1)}; margin: ${rem(-1)}; border-radius: 99px; cursor: pointer; }
${S} .keep { position: absolute; z-index: 9; left: 50%; bottom: calc(${rem(3)} + var(--aster-tap)); transform: translateX(-50%); max-width: 90cqw; padding: ${rem(1.2)} ${rem(2.4)}; border-radius: 99px; background: var(--aster-ink); color: #0b0b0c; font-size: ${txt(1.6)}; box-shadow: 0 10px 30px rgb(0 0 0 / .5); }
${S} .set-keys span { min-height: var(--aster-tap); }
${S} .set-keys span:hover { background: rgb(255 255 255 / .12); }
${S} .set-keys i { display: grid; place-items: center; width: ${rem(2.5)}; height: ${rem(2.5)}; border: ${rem(0.13)} solid var(--aster-ink); border-radius: 50%; font-style: normal; font-size: ${txt(1.25)}; font-weight: 600; line-height: 1; }

${S} .side { position: relative; overflow: hidden auto; scrollbar-width: none; padding: ${rem(0.6)}; margin: ${rem(-0.6)}; mask-image: linear-gradient(transparent, #000 ${rem(0.8)}, #000 calc(100% - var(--aster-r) * .8), transparent); }
${S} .side-lines, ${S} .pane-lines { position: relative; }
${S} .side-item { position: relative; display: flex; align-items: center; gap: ${rem(1.7)}; height: ${rem(5)}; padding: 0 ${rem(2)}; font-size: ${txt(1.85)}; font-weight: 430; color: #e6ecf8; cursor: pointer; transition: color var(--aster-t-focus) ease; }
${S} .side-item svg { flex: none; width: ${rem(2.7)}; height: ${rem(2.7)}; stroke-width: 1.5; }
${S} .side-item span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
${S} .side-item.is-here { color: var(--aster-ink); font-weight: 480; }
${S} .side-item.is-here svg { color: var(--aster-accent); }
${S} .side-item.is-focused, ${S} .side-item.is-focused svg { color: var(--set-dark); }
${S} .side-pill, ${S} .set-pill { position: absolute; left: 0; right: 0; top: 0; border-radius: ${round(2.6)}; transition: transform .15s ${SPRING}, opacity var(--aster-t-focus) ease; }
${S} .side-pill { height: ${rem(5)}; transform: translateY(calc(var(--at) * var(--aster-r) * 5)); background: rgb(150 180 235 / .13); box-shadow: inset 0 0 0 1px rgb(190 210 250 / .16); }
${S} .side-pill::before, ${S} .set-pill::before { content: ""; position: absolute; inset: 0; border-radius: inherit; background: var(--pearl); box-shadow: 0 0 ${rem(1.8)} rgb(214 230 255 / .34), inset 0 -1px 0 rgb(120 150 200 / .5); opacity: 0; transition: opacity var(--aster-t-focus) ease; }
${S} .side.is-active .side-pill::before, ${S} .set-pill::before { opacity: 1; }

${S} .pane { position: relative; min-width: 0; min-height: 0; display: flex; flex-direction: column; animation: set-in var(--aster-t-tab) var(--aster-settle) both; }
@keyframes set-in { from { opacity: 0; transform: translateX(calc(var(--aster-r) * 1.4)); } }
${S}.is-calm .pane { animation-name: aster-fade-in; }
${S} .pane-art { position: relative; flex: 0 0 56%; min-height: 0; display: flex; align-items: center; justify-content: center; }
${S} .pane-art > * { position: relative; width: 100%; height: 100%; }
${S} .pane-rows { position: relative; flex: 1 1 0; min-height: 0; margin: ${rem(1)} ${rem(-1)} 0; padding: ${rem(0.4)} ${rem(1)} ${rem(0.4)}; overflow: hidden auto; scrollbar-width: none; mask-image: linear-gradient(transparent, #000 ${rem(0.5)}, #000 calc(100% - var(--aster-r) * 1.6), transparent); }
${S} .pane-note { position: absolute; left: ${rem(1.4)}; right: ${rem(27)}; bottom: ${rem(-4.2)}; margin: 0; height: ${rem(2.5)}; font-size: ${txt(1.35)}; line-height: ${rem(2.5)}; color: var(--aster-ink-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; animation: aster-fade-in .3s ease both; }
@keyframes aster-fade-in { from { opacity: 0; } }

${S} .set-row { position: relative; display: flex; align-items: center; height: ${rem(5)}; padding: 0 ${rem(1.4)}; font-size: ${txt(1.8)}; cursor: pointer; color: var(--aster-ink); transition: color var(--aster-t-focus) ease; }
${S} [data-line]:not(:last-child) .set-row:not(.is-focused)::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 1px; background: rgb(190 210 245 / .26); }
${S} .set-pill { height: ${rem(5)}; transform: translateY(calc(var(--at) * var(--aster-r) * 5)); }
${S} .set-pill.is-away { opacity: 0; }
${S} .set-label { flex: 1; min-width: 0; font-weight: 430; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
${S} .set-value { display: flex; align-items: center; justify-content: flex-end; gap: ${rem(0.9)}; min-width: ${rem(6)}; font-size: ${txt(1.7)}; font-weight: 430; color: var(--aster-ink); font-variant-numeric: tabular-nums; }
${S} .set-row.is-off > * { opacity: .38; }
${S} .set-row.is-focused, ${S} .set-row.is-focused .set-value { color: var(--set-dark); }
${S} .set-arrow { width: ${rem(0.95)}; height: ${rem(1.6)}; fill: none; stroke: currentColor; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; transition: opacity .12s; }
${S} .set-arrow.is-dim { opacity: .2; }
${S} .set-switch { position: relative; flex: none; width: ${rem(4.6)}; height: ${rem(2.6)}; margin-left: ${rem(1.2)}; border-radius: 99px; background: rgb(150 175 220 / .24); box-shadow: inset 0 0 0 1px rgb(200 215 245 / .16); transition: background var(--aster-t-focus) ease; }
${S} .set-switch i { position: absolute; left: ${rem(0.25)}; top: ${rem(0.25)}; width: ${rem(2.1)}; height: ${rem(2.1)}; border-radius: 50%; background: #fff; box-shadow: 0 1px 4px rgb(0 0 0 / .4); transition: transform .2s ${SPRING}; }
${S} .set-switch.is-on { background: color-mix(in oklab, var(--aster-accent) 74%, #07111f); }
${S} .set-switch.is-on i { transform: translateX(${rem(2)}); }
${S} .is-focused .set-switch.is-on { background: color-mix(in oklab, var(--aster-accent) 52%, #07111f); }
${S} .is-focused .set-switch:not(.is-on) { background: rgb(60 80 120 / .42); }
${S} .set-track { position: relative; width: 45%; height: ${rem(3)}; touch-action: none; }
${S} .set-track::before, ${S} .set-fill { content: ""; position: absolute; left: 0; right: 0; top: calc(50% - var(--aster-r) * .2); height: ${rem(0.4)}; border-radius: 99px; background: rgb(150 175 220 / .22); }
${S} .set-fill { background: var(--aster-accent); transform-origin: 0 50%; }
${S} .set-track i { position: absolute; top: 50%; width: ${rem(1.8)}; height: ${rem(1.8)}; margin: ${rem(-0.9)}; border-radius: 50%; background: #fff; box-shadow: 0 1px 6px rgb(0 0 0 / .5); }
${S} .is-focused .set-track::before { background: rgb(40 60 100 / .28); }
${S} .is-focused .set-fill { background: color-mix(in oklab, var(--aster-accent) 55%, #0a4d86); }
${S} .is-focused .set-track i { box-shadow: 0 0 0 ${rem(0.25)} color-mix(in oklab, var(--aster-accent) 55%, #0a4d86); }
${S} .set-choice { display: flex; align-items: center; gap: ${rem(0.6)}; }
${S} .set-choice b { display: flex; padding: ${rem(0.8)}; }
${S} .set-name { display: flex; align-items: center; justify-content: center; gap: ${rem(0.8)}; min-width: ${rem(11)}; font-weight: 430; white-space: nowrap; animation: aster-fade-in .16s ease; }
${S} .set-dot { width: ${rem(1.3)}; height: ${rem(1.3)}; border-radius: 50%; box-shadow: 0 0 0 1.5px rgb(255 255 255 / .6), 0 0 0 3px rgb(10 22 40 / .3); }

${S} .set-swatches { display: flex; align-items: center; gap: ${rem(1.5)}; margin-left: ${rem(1.6)}; }
${S} .set-swatches i { position: relative; width: ${rem(2.7)}; height: ${rem(2.7)}; border-radius: 50%; background: radial-gradient(circle at 36% 28%, rgb(255 255 255 / .42), transparent 46%), var(--dot); box-shadow: 0 0 ${rem(1)} color-mix(in oklab, var(--dot) 34%, transparent); transition: transform .16s ${SPRING}; }
${S} .set-swatches i.is-chosen { transform: scale(1.08); box-shadow: 0 0 0 ${rem(0.2)} #0a1628, 0 0 0 ${rem(0.42)} #fff, 0 0 ${rem(1.6)} var(--dot); }
${S} .is-focused .set-swatches i:not(.is-chosen) { box-shadow: inset 0 0 0 1.5px rgb(11 22 40 / .24); }
${S} .is-focused .set-swatches i.is-chosen { box-shadow: 0 0 0 ${rem(0.2)} #fff, 0 0 0 ${rem(0.46)} var(--set-dark); }
${S} .view-side { min-width: 0; }
${S} :is(.view-side, .pad-about, .read-view) h2 { margin: 0; font-size: ${txt(3.8)}; font-weight: 400; letter-spacing: -.02em; line-height: 1.12; text-wrap: balance; }
${S} h2 small { font-size: .52em; font-weight: 500; color: var(--aster-ink-2); letter-spacing: 0; }
${S} .view-side p { margin: ${rem(0.7)} 0 0; font-size: ${txt(1.6)}; color: var(--aster-ink-2); }
${S} .view-side p.is-tight { color: #ffca68; }
${S} .set-facts { display: flex; gap: ${rem(3)}; margin: ${rem(2)} 0 0; }
${S} .set-facts dt { font-size: ${txt(1.35)}; color: var(--aster-ink-3); }
${S} .set-facts dd { margin: ${rem(0.2)} 0 0; font-size: ${txt(2)}; font-weight: 480; font-variant-numeric: tabular-nums; }
${S} .stage-light { position: absolute; z-index: -1; left: 50%; bottom: 0; width: 74%; height: 26%; transform: translateX(-50%); background: radial-gradient(50% 50% at 50% 50%, ${glow(62)}, ${glow(16)} 46%, transparent); pointer-events: none; }

${S} .mini { overflow: hidden; container-type: size; border-radius: ${rem(1.7)}; background: rgb(var(--aster-base)); box-shadow: inset 0 0 0 1.5px rgb(214 228 255 / .5), 0 ${rem(1.6)} ${rem(4)} ${rem(-1)} rgb(0 0 0 / .7); transition: background .25s ease, box-shadow .15s ease; }
${S} .mini::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 1.5px rgb(200 218 255 / .46); pointer-events: none; }
${S} .mini.is-steered { box-shadow: 0 0 0 ${rem(0.24)} #fff, 0 0 ${rem(2.4)} rgb(214 230 255 / .34); }
${S} .mini :is(.mini-art, .mini-art img, .mini-shade) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 24%; }
${S} .mini :is(.mini-art img, .mini-logo) { animation: aster-fade-in .35s ease both; }
${S} .mini-art { filter: brightness(var(--aster-bright)); }
${S} .theme-mono .mini-art { filter: grayscale(.9) brightness(var(--aster-bright)); }
${S} .mini-shade { opacity: var(--aster-shade); background: linear-gradient(90deg, rgb(var(--aster-base) / .82), rgb(var(--aster-base) / .3) 36%, transparent 58%), linear-gradient(0deg, rgb(var(--aster-base) / .86) 2%, rgb(var(--aster-base) / .34) 34%, transparent 58%); }
${S} .mini-view { position: absolute; inset: var(--edge); font-size: calc(min(3.15cqh, 1.42cqw) * var(--mini)); }
${S} .mini-eye { position: absolute; left: 3%; top: 7%; height: 3.6em; }
${S} .mini-logo { position: absolute; left: 3%; bottom: 47%; max-width: 30%; max-height: 27%; object-fit: contain; object-position: 0 100%; filter: drop-shadow(0 2px 12px rgb(0 0 0 / .6)); }
${S} .mini-name { position: absolute; left: 3%; bottom: 47%; max-width: 50%; font-size: 2.6em; line-height: 1.1; font-weight: 600; }
${S} .mini-shelf { position: absolute; left: 3%; bottom: 7%; display: flex; align-items: flex-end; gap: 1.1em; }
${S} .mini-shelf > div { position: relative; width: 7.6em; aspect-ratio: 3 / 4; overflow: hidden; border-radius: calc(.8em * var(--aster-round)); background: rgb(var(--aster-panel)); box-shadow: 0 .4em 1em rgb(0 0 0 / .4); transition: width .2s var(--aster-rail), box-shadow .2s ease; cursor: pointer; }
${S} .mini-shelf .is-chosen { width: 9em; box-shadow: 0 0 0 .24em var(--aster-accent), 0 0 1.4em ${glow(50)}; }
${S} .is-ring .is-chosen { box-shadow: 0 0 0 .4em var(--aster-accent); }
${S} .is-lift .is-chosen { translate: 0 -.5em; box-shadow: 0 1.4em 1.8em -.4em #000; }
${S} .mini-live { position: absolute; right: ${rem(1.8)}; top: ${rem(1.5)}; display: flex; align-items: center; gap: ${rem(0.9)}; padding: ${rem(0.6)} ${rem(1.2)}; border-radius: 99px; font-size: ${txt(1.35)}; font-weight: 450; background: rgb(var(--aster-panel) / calc(.62 * var(--aster-glass))); box-shadow: inset 0 0 0 1px rgb(214 228 255 / .32); }
${S} .mini-live i { width: ${rem(0.95)}; height: ${rem(0.95)}; border-radius: 50%; background: var(--aster-accent); box-shadow: 0 0 ${rem(0.9)} var(--aster-accent); }
${S} :is(.mini-shelf, .moves-card) :is(img, .cover-img) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }

${S} .pad-view { display: flex; align-items: center; gap: ${rem(2.5)}; }
${S} .pad-stage { position: relative; flex: 1 1 62%; min-width: 0; height: 100%; display: flex; align-items: center; justify-content: center; transition: opacity .4s ease, filter .4s ease; }
${S} .pad-stage::before { content: ""; position: absolute; left: 12%; right: 12%; bottom: ${rem(-1)}; height: 34%; background: radial-gradient(50% 42% at 50% 50%, color-mix(in oklab, var(--aster-accent) 88%, #fff), ${glow(66)} 34%, ${glow(18)} 66%, transparent); }
${S} .pad-stage.is-gone { opacity: .42; filter: saturate(.2); }
${S} .pad-stage svg { position: relative; height: 108%; max-width: 100%; overflow: visible; animation: pad-in .4s var(--aster-settle) both; }
@keyframes pad-in { from { opacity: 0; transform: translateY(5%) scale(.95); } }
${S} .pad-rim { fill: none; stroke-width: 1.3; }
${S} .pk { fill: transparent; transition: fill .12s ease; }
${S} .pk.is-held { fill: var(--aster-accent); filter: drop-shadow(0 0 7px var(--aster-accent)); transition-duration: .03s; }
${S} .pk-stick.is-held { fill: ${glow(72)}; }
${S} .stick-ring { fill: none; stroke: var(--aster-accent); stroke-width: 2.2; opacity: 0; transition: opacity .12s ease; }
${S} .is-l .stick-ring { opacity: var(--lm, 0); } ${S} .is-r .stick-ring { opacity: var(--rm, 0); }
${S} .pad-stick.is-l { transform: translate(var(--lx, 0px), var(--ly, 0px)); }
${S} .pad-stick.is-r { transform: translate(var(--rx, 0px), var(--ry, 0px)); }
${S} .pad-sign { font-weight: 500; text-anchor: middle; pointer-events: none; filter: drop-shadow(0 .6px .6px rgb(20 30 50 / .55)); }
${S} .is-held + .pad-sign { fill: #fff; }
${S} .pad-pull { fill: var(--aster-accent); }
${S} .pad-pull.is-l { opacity: var(--l2, 0); } ${S} .pad-pull.is-r { opacity: var(--r2, 0); }
${S} .pad-about { flex: 0 0 ${rem(27)}; }
${S} .pad-about h2 { font-size: ${txt(4.6)}; letter-spacing: -.03em; }
${S} .pad-on { display: flex; align-items: center; gap: ${rem(1.1)}; margin: ${rem(1.2)} 0 0; font-size: ${txt(1.9)}; font-weight: 450; color: #7dffb0; }
${S} .pad-on i { width: ${rem(1.4)}; height: ${rem(1.4)}; border-radius: 50%; background: #7dffb0; box-shadow: 0 0 ${rem(1.2)} rgb(125 255 176 / .6); }
${S} .pad-line { display: flex; align-items: center; gap: ${rem(1)}; margin: ${rem(1.2)} 0 0; font-size: ${txt(1.65)}; font-weight: 430; white-space: nowrap; font-variant-numeric: tabular-nums; }
${S} .pad-line svg { width: ${rem(2.1)}; height: ${rem(2.1)}; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
${S} .pad-line em { width: 1px; height: ${rem(2.4)}; margin: 0 ${rem(0.6)}; background: rgb(214 226 250 / .4); }
${S} .pad-cell { position: relative; width: ${rem(3)}; height: ${rem(1.6)}; padding: ${rem(0.28)}; border: ${rem(0.14)} solid currentColor; border-radius: ${rem(0.45)}; }
${S} .pad-cell::after { content: ""; position: absolute; left: calc(100% + var(--aster-r) * .22); top: 28%; bottom: 28%; width: ${rem(0.22)}; border-radius: 99px; background: currentColor; }
${S} .pad-cell i { display: block; height: 100%; border-radius: ${rem(0.12)}; background: var(--charge); transform-origin: 0 50%; }
${S} .pad-small { margin: ${rem(0.8)} 0 0; font-size: ${txt(1.35)}; color: var(--aster-ink-2); }

${S} .pane.is-companion .pane-art { flex-basis: 61%; }
${S} .stage-eye { position: absolute; left: 50%; top: 45%; transform: translate(-50%, -50%) scale(var(--stage-eye, 1)); transition: transform .2s ${SPRING}; }
${S} .stage-eye .eye { width: ${rem(15)}; height: ${rem(15)}; }
${S} .stage-eye .eye-note { zoom: 2.2; }
${S} .stage-eye .stage-light { bottom: ${rem(-4.6)}; width: ${rem(30)}; height: ${rem(5)}; background: radial-gradient(50% 50% at 50% 50%, color-mix(in oklab, var(--face, var(--aster-accent)) 70%, transparent), transparent); }
${S} .is-companion .stage { border-radius: ${rem(1.7)}; overflow: hidden; isolation: isolate; background: radial-gradient(44% 90% at 34% 40%, color-mix(in oklab, var(--face) 46%, transparent), transparent), linear-gradient(115deg, color-mix(in oklab, var(--face) 16%, #081326), #081326 70%); box-shadow: inset 0 0 0 1.5px rgb(214 228 255 / .4); }
${S} .is-companion .stage-eye { left: 34%; top: 37%; }
${S} .stage-rings { position: absolute; z-index: -1; left: 34%; top: 37%; width: ${rem(60)}; aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%; background: repeating-radial-gradient(closest-side, transparent 0 ${rem(4.9)}, color-mix(in oklab, var(--face) 38%, transparent) ${rem(5)} ${rem(5.08)}, transparent ${rem(5.16)}); mask-image: radial-gradient(closest-side, transparent 34%, #000 42%, transparent); }
${S} .stage-about { position: absolute; left: 56%; right: 3%; top: 37%; transform: translateY(-50%); animation: aster-fade-in .3s ease both; }
${S} .stage-about h2 { margin: 0; font-size: ${txt(5)}; font-weight: 400; letter-spacing: -.03em; line-height: 1.05; }
${S} .stage-about p { margin: ${rem(0.8)} 0 0; font-size: ${txt(1.7)}; color: var(--aster-ink-2); }
${S} .faces { position: absolute; left: ${rem(1.6)}; right: ${rem(1.6)}; bottom: ${rem(1.3)}; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: ${rem(0.6)}; }
${S} .face { display: flex; flex-direction: column; align-items: center; gap: ${rem(0.3)}; padding: ${rem(0.6)} 0 ${rem(0.7)}; border-radius: ${round(1.1)}; background: rgb(6 14 28 / .5); font-size: ${txt(1.15)}; font-weight: 450; color: var(--aster-ink-2); cursor: pointer; transition: transform .16s ${SPRING}, background .15s ease, color .15s ease; }
${S} .face svg { width: 84%; max-width: ${rem(5.6)}; }
${S} .face.is-chosen { color: var(--aster-ink); background: color-mix(in oklab, var(--face) 26%, rgb(10 22 44 / .8)); box-shadow: inset 0 0 0 1.5px color-mix(in oklab, var(--face) 60%, #fff); }
${S} .is-steered .face.is-chosen { transform: translateY(${rem(-0.5)}) scale(1.07); box-shadow: 0 0 0 ${rem(0.26)} #fff, 0 0 ${rem(2)} color-mix(in oklab, var(--face) 60%, transparent); }
${S} .faces.is-off { opacity: .4; }

${S} .moves { display: flex; align-items: center; justify-content: center; }
${S} .moves-line { display: flex; align-items: center; gap: ${rem(1.8)}; }
${S} .moves-card { position: relative; width: ${rem(12)}; aspect-ratio: 2 / 3; overflow: hidden; border-radius: ${round(1)}; background: rgb(var(--aster-panel)); opacity: .55; transition: transform var(--moves) var(--aster-rail), opacity var(--moves) ease, box-shadow var(--moves) ease; }
${S} .moves-card.is-chosen { opacity: 1; transform: translateY(-6%) scale(1.24); z-index: 1; box-shadow: 0 0 0 ${rem(0.22)} var(--aster-accent), 0 ${rem(1.6)} ${rem(3)} ${rem(-0.6)} #000, 0 0 ${rem(2.4)} ${glow(40)}; }
${S} .is-steered .moves-card.is-chosen { box-shadow: 0 0 0 ${rem(0.4)} #fff, 0 0 ${rem(2.6)} rgb(214 230 255 / .5); }
${S} .moves-tag { position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); font-size: ${txt(1.35)}; color: var(--aster-ink-2); }
${S} .moves-floor { position: absolute; z-index: -1; left: 10%; right: 10%; bottom: 2%; height: 22%; background: radial-gradient(50% 50% at 50% 50%, ${glow(40)}, transparent); }

${S} .film-view { overflow: hidden; border-radius: ${rem(1.7)}; background: #000; box-shadow: 0 0 0 1px rgb(200 220 255 / .24), 0 0 ${rem(5)} ${glow(20)}; }
${S} .film-view > img:not(.film-logo), ${S} .film-after, ${S} .film-after video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
${S} .film-view .film-before { clip-path: inset(0 calc(100% - var(--split)) 0 0); }
${S} .film-view .film-logo { position: absolute; left: 4%; bottom: 10%; max-width: 30%; max-height: 34%; filter: drop-shadow(0 2px 10px rgb(0 0 0 / .7)); }
${S} .film-line { position: absolute; top: 0; bottom: 0; left: var(--split); width: 2px; background: #fff; box-shadow: 0 0 ${rem(1)} rgb(0 0 0 / .8); }
${S} .phones .film-view { position: absolute; inset: 0; z-index: 2; }
${S} .film-view.is-split { cursor: ew-resize; touch-action: none; }
${S} .film-line { transform: translateX(-50%); }
${S} .film-line u { position: absolute; left: 50%; top: 50%; width: ${rem(4.4)}; height: ${rem(4.4)}; border-radius: 50%; transform: translate(-50%, -50%); background: #fff; box-shadow: 0 0 ${rem(1.4)} rgb(0 0 0 / .6); transition: transform .2s; }
${S} .film-line u::before, ${S} .film-line u::after { content: ""; position: absolute; top: 50%; border: ${rem(0.7)} solid transparent; transform: translateY(-50%); }
${S} .film-line u::before { right: 58%; border-right-color: #0b1626; } ${S} .film-line u::after { left: 58%; border-left-color: #0b1626; }
${S} .film-view.is-steered .film-line u { transform: translate(-50%, -50%) scale(1.18); box-shadow: 0 0 0 ${rem(0.35)} var(--aster-accent), 0 0 ${rem(2.4)} var(--aster-accent); }
${S} .film-tag { position: absolute; top: 5%; left: 4%; padding: ${rem(0.4)} ${rem(1)}; border-radius: 99px; font-size: ${txt(1.1)}; background: rgb(7 17 31 / .8); }
${S} .film-tag.is-after { left: auto; right: 4%; }

${S} .phones { display: flex; align-items: center; justify-content: center; }
${S} .phones svg { position: relative; height: 96%; filter: drop-shadow(0 ${rem(1.4)} ${rem(1.6)} rgb(0 0 0 / .55)); }
${S} .ph-light { filter: drop-shadow(0 0 5px var(--aster-accent)); }
${S} .phones-waves { position: absolute; inset: 22% 6%; display: flex; align-items: center; justify-content: space-between; }
${S} .phones-waves i { width: ${rem(0.5)}; height: 100%; border-radius: 99px; background: linear-gradient(transparent, var(--aster-accent), transparent); transform: scaleY(.06); }

${S} :is(.chip-view, .disk-view, .about) { display: flex; align-items: center; justify-content: center; gap: ${rem(5)}; }
${S} .chip { height: 92%; filter: drop-shadow(0 0 ${rem(2.4)} ${glow(26)}); }
${S} .chip-pin { fill: none; stroke: ${glow(70)}; stroke-width: 3; stroke-linecap: round; animation: chip-pulse 2.4s ease-in-out infinite; }
${S} .chip-core { fill: var(--aster-accent); }
${S} .is-level-0 .chip-pin { animation: none; opacity: .4; }
${S} .is-level-1 .chip-pin { animation-duration: 3.8s; }
@keyframes chip-pulse { 50% { opacity: .25; } }

${S} .net-view { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${rem(1)}; }
${S} .net-line { display: flex; align-items: center; width: 88%; }
${S} .net-node { display: flex; flex-direction: column; align-items: center; gap: ${rem(1)}; font-size: ${txt(1.6)}; color: var(--aster-ink-2); }
${S} .net-node span { display: grid; place-items: center; width: ${rem(10)}; height: ${rem(10)}; border-radius: 50%; background: radial-gradient(circle at 50% 24%, rgb(110 150 220 / .4), rgb(16 29 48 / .75) 70%); box-shadow: inset 0 0 0 1px rgb(200 220 255 / .26), 0 ${rem(1)} ${rem(2.4)} rgb(0 0 0 / .5); }
${S} .net-node svg { width: 58%; fill: none; stroke: #eef3ff; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
${S} .net-node b { font-weight: 540; }
${S} .net-way { position: relative; flex: 1; height: ${rem(0.3)}; margin: 0 ${rem(1.2)} ${rem(2.6)}; border-radius: 99px; overflow: hidden; background: rgb(150 175 220 / .2); }
${S} .is-online .net-way { background: ${glow(34)}; }
${S} .is-online .net-way::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, #fff, transparent) 0 0 / 30% 100% no-repeat; animation: net-run 2.6s linear infinite; }
@keyframes net-run { from { transform: translateX(-30%); } to { transform: translateX(100%); } }
${S} .is-wifi .net-way:not(.is-far) { mask: repeating-linear-gradient(90deg, #000 0 ${rem(0.8)}, transparent ${rem(0.8)} ${rem(1.5)}); }
${S} .net-view .set-facts { margin-top: ${rem(1.2)}; text-align: center; }

${S} .disk { width: 46%; max-height: 88%; filter: drop-shadow(0 ${rem(1.4)} ${rem(1.8)} rgb(0 0 0 / .6)) drop-shadow(0 0 ${rem(2)} ${glow(22)}); }
${S} .disk-view .view-side { flex: 0 0 44%; }
${S} .disk-bar { display: flex; gap: 3px; height: ${rem(1.3)}; margin-top: ${rem(1.8)}; border-radius: 99px; overflow: hidden; background: rgb(150 175 220 / .1); }
${S} .disk-bar i { flex: 0 1 0; min-width: 0; }
${S} .is-games { --part: var(--aster-accent); } ${S} .is-other { --part: #8f7bff; } ${S} .is-free { --part: rgb(170 190 230 / .26); }
${S} .disk-bar i { background: var(--part); }
${S} .disk-key { display: flex; flex-wrap: wrap; gap: ${rem(0.6)} ${rem(2)}; margin: ${rem(1.2)} 0 0; padding: 0; list-style: none; font-size: ${txt(1.45)}; color: var(--aster-ink-2); }
${S} .disk-key li::before { content: ""; display: inline-block; width: ${rem(0.8)}; height: ${rem(0.8)}; margin-right: ${rem(0.6)}; border-radius: 50%; background: var(--part); }
${S} .disk-key b { color: var(--aster-ink); font-weight: 600; }

${S} .read-view { display: flex; align-items: center; justify-content: center; gap: ${rem(4)}; }
${S} .read-view span { font-size: ${txt(15)}; font-weight: 640; letter-spacing: -.05em; line-height: 1; background: linear-gradient(180deg, #fff 20%, var(--aster-accent)); -webkit-background-clip: text; background-clip: text; color: transparent; }
${S} .read-view div { max-width: ${rem(30)}; }
${S} .read-view p { margin: ${rem(0.8)} 0 ${rem(1.6)}; font-size: ${txt(1.4)}; color: var(--aster-ink-2); }
${S} .read-view b { display: inline-block; padding: ${rem(0.9)} ${rem(2.4)}; border-radius: ${round(2)}; font-size: ${txt(1.3)}; color: var(--set-dark); background: var(--pearl); }
${S} .read-view.is-strong p { color: #fff; } ${S} .read-view.is-strong b { outline: 3px solid var(--aster-accent); outline-offset: 3px; }

${S} .layers { perspective: ${rem(90)}; display: flex; align-items: center; justify-content: center; }
${S} .layer { position: absolute; width: 36%; aspect-ratio: 16 / 9; left: calc(3% + var(--i) * 12%); top: calc(10% + var(--i) * 5.500%); overflow: hidden; border-radius: ${rem(0.9)}; background: #101d30; box-shadow: 0 0 0 1px rgb(200 220 255 / .3), 0 ${rem(1)} ${rem(2.4)} rgb(0 0 0 / .6); transform: rotateY(-24deg); opacity: .5; filter: grayscale(1) brightness(.5); transition: opacity .25s ease, filter .25s ease, transform .3s ${SPRING}; }
${S} .layer.is-on { opacity: 1; filter: none; transform: rotateY(-24deg) translateY(-5%); }
${S} .layer img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .55; }
${S} .layer b { position: absolute; left: 6%; bottom: 7%; font-size: ${txt(1.25)}; text-shadow: 0 1px 6px #000; }
@container aster (max-width: ${THIN}em) { ${S} .layer b { display: none; } }

${S} .about .stage { position: relative; flex: 0 0 38%; height: 100%; }
${S} .crab { position: absolute; left: 50%; bottom: ${rem(-6)}; width: ${rem(9)}; margin-left: ${rem(-4.5)}; transform: translate(-125%, 0); animation: aster-crab-way 12s linear infinite; pointer-events: none; }
${S} .crab svg { display: block; width: 100%; overflow: visible; fill: #d97757; }
${S} .crab-eyes { fill: #0b1022; transform-box: fill-box; transform-origin: 50% 50%; animation: aster-crab-eyes 12s linear infinite; }
${S} .crab-body { transform-origin: 135px 120px; animation: aster-crab-body 12s ease-in-out infinite; }
${S} .crab-leg { animation: aster-crab-leg .26s ease-in-out infinite alternate; } ${S} .crab-leg.leg-1 { animation-delay: -.26s; }
${S} .claw-0 { animation: aster-crab-claw-0 12s ease-in-out infinite; } ${S} .claw-1 { animation: aster-crab-claw-1 12s ease-in-out infinite; }
/* In from the left, a greeting; under the eye, a jump against it; over to the right, a dance; and back. */
@keyframes aster-crab-way {
  0% { transform: translate(-160%, 0); } 12%, 26% { transform: translate(-125%, 0); } 34% { transform: translate(0, 0); } 36% { transform: translate(0, 0) scale(1.08, .84); animation-timing-function: cubic-bezier(.2, .7, .4, 1); }
  39% { transform: translate(0, -62%) scale(.95, 1.08); animation-timing-function: cubic-bezier(.6, 0, .8, .3); } 42% { transform: translate(0, 0) scale(1.1, .84); } 44%, 48% { transform: translate(0, 0); }
  58% { transform: translate(125%, 0); } 62% { transform: translate(125%, -26%); } 65% { transform: translate(125%, 0); } 68% { transform: translate(125%, -26%); } 71% { transform: translate(125%, 0); } 74% { transform: translate(125%, -26%); } 77%, 80% { transform: translate(125%, 0); } 100% { transform: translate(-160%, 0); }
}
@keyframes aster-crab-body {
  0%, 12% { transform: rotate(4deg); } 14%, 26% { transform: none; } 28%, 33% { transform: rotate(4deg); } 35%, 48% { transform: none; } 50%, 57% { transform: rotate(4deg); } 59% { transform: none; }
  62% { transform: rotate(-8deg); } 65% { transform: none; } 68% { transform: rotate(8deg); } 71% { transform: none; } 74% { transform: rotate(-8deg); } 77%, 80% { transform: none; } 82%, 99% { transform: rotate(-5deg); } 100% { transform: rotate(4deg); }
}
@keyframes aster-crab-leg { from { transform: translateY(0); } to { transform: translateY(-14px); } }
@keyframes aster-crab-claw-0 { 0%, 36% { transform: none; } 39% { transform: translateY(-72px); } 42%, 60% { transform: none; } 62%, 74% { transform: translateY(-72px); } 77%, 100% { transform: none; } }
@keyframes aster-crab-claw-1 { 0%, 13% { transform: none; } 15% { transform: translateY(-78px); } 17% { transform: translateY(-30px); } 19% { transform: translateY(-78px); } 21% { transform: translateY(-30px); } 23% { transform: translateY(-78px); } 26%, 36% { transform: none; } 39% { transform: translateY(-72px); } 42%, 60% { transform: none; } 62%, 74% { transform: translateY(-72px); } 77%, 100% { transform: none; } }
@keyframes aster-crab-eyes {
  0%, 12% { transform: translateX(8px); } 14%, 15.4% { transform: translateY(-10px); } 16% { transform: translateY(-10px) scaleY(.1); } 16.6%, 25% { transform: translateY(-10px); } 28%, 33% { transform: translateX(8px); } 35%, 46% { transform: translateY(-12px); } 46.6% { transform: translateY(-12px) scaleY(.1); } 47.2% { transform: none; }
  50%, 57% { transform: translateX(8px); } 60%, 77% { transform: translate(-8px, -8px); } 78% { transform: scaleY(.1); } 79%, 80% { transform: none; } 82%, 100% { transform: translateX(-8px); }
}
${S} .about .view-side { flex: 0 0 50%; }
${S} .about h1 { margin: 0; font-size: ${txt(5)}; font-weight: 640; letter-spacing: -.04em; line-height: 1; }
${S} .about small { display: block; margin-top: ${rem(1.4)}; font-size: ${txt(1.3)}; line-height: 1.5; color: var(--aster-ink-3); }
${S}.is-covered-up *, ${S}.is-covered-up *::after { animation-play-state: paused !important; }
${S}.is-calm :is(.chip-pin, .net-way::after) { animation: none; }
/* A window taller than a screen: less beside, and what stood in one line stands in two. */
@media (max-aspect-ratio: 5 / 4) {
  ${S} .pad { grid-template-columns: ${rem(20)} minmax(0, 1fr); gap: ${rem(2)}; right: ${rem(2.5)}; }
  ${S} .pane-art { flex-basis: 48%; }
  ${S} .side-item { padding: 0 ${rem(1.3)}; gap: ${rem(1.3)}; }
  ${S} .set-swatches { gap: ${rem(0.7)}; margin-left: 0; } ${S} .set-swatches i { width: ${rem(2.1)}; height: ${rem(2.1)}; } ${S} .set-value:has(+ .set-swatches) { display: none; }
  ${S} .faces { grid-template-columns: repeat(6, minmax(0, 1fr)); } ${S} .face svg { width: 50%; }
  ${S} :is(.stage-eye, .stage-rings) { top: 31%; } ${S} .is-companion .stage-eye { top: 30%; } ${S} .stage-about { top: 30%; } ${S} .stage-about h2 { font-size: ${txt(3.6)}; }
  ${S} .moves-card { width: ${rem(8)}; } ${S} .moves-line { gap: ${rem(1.4)}; }
  ${S} .pad-view { flex-direction: column; gap: ${rem(1)}; } ${S} .pad-stage { flex: 1 1 0; width: 100%; min-height: 0; } ${S} .pad-about { flex: none; text-align: center; } ${S} .pad-about h2 { font-size: ${txt(3)}; } ${S} :is(.pad-on, .pad-line) { justify-content: center; margin-top: ${rem(0.5)}; }
  ${S} .pane-note { right: ${rem(22)}; }
}
@media (max-aspect-ratio: 1) { ${S} .pane-note { display: none; } }
${S} .set-here { display: none; font-weight: 450; color: var(--aster-ink); text-shadow: 0 1px 8px rgb(4 10 24 / .8); animation: aster-fade-in .2s ease both; }
/* A pane that moves would hold it within itself. */
${S} .pane:has(.is-big) { animation: none; } ${S} .pane-art.is-big { position: fixed; z-index: 20; inset: 0; margin: 0; padding: ${rem(2)} ${rem(2)} ${rem(7)}; background: #070d1c; animation: aster-fade-in .2s ease both; } ${S} .pane-art.is-big > :first-child { position: relative; inset: auto; width: 100%; height: 100%; }
${S} .pane-art > .big-close { position: absolute; inset: auto auto auto 50%; width: auto; height: auto; bottom: ${rem(1.6)}; transform: translateX(-50%); padding: ${rem(0.9)} ${rem(2.4)}; border-radius: ${round(2.2)}; font-size: ${txt(1.6)}; white-space: nowrap; cursor: pointer; color: var(--set-dark); background: var(--pearl); }
/* The list of pages keeps its pictures and gives its words to the page. */
${narrow(100)} {
  ${S} .pad { grid-template-columns: ${rem(6.2)} minmax(0, 1fr); gap: ${rem(2)}; right: ${rem(3)}; }
  ${S} .side-item { justify-content: center; padding: 0; } ${S} .side-item span { display: none; }
  /* One title has room beside the corner: the page, which the pictures do not name. */
  ${S} .set-here { display: block; font-size: ${txt(2.6)}; white-space: nowrap; } ${S} .set-title:has(.set-here) h1 { display: none; }
}
${narrow(80)} { ${S} .view-side { ${smaller(0.84)} } ${S} .pane-note { display: none; } ${S} .set-choice .set-name { min-width: 0; } ${S} .set-track { width: 34%; } }
${narrow(THIN)} {
  ${S} .eye-button { left: ${rem(2)}; transform: scale(.72); }
  ${S} .set-title { left: ${rem(7.4)}; gap: ${rem(1.2)}; max-width: calc(100cqw - ${rem(26)}); } ${S} .set-title :is(h1, .set-here) { font-size: ${txt(2)}; line-height: 1.1; } ${S} .set-title i { display: none; }
  ${S} .pad { left: ${rem(1)}; right: ${rem(1.8)}; gap: ${rem(1)}; grid-template-columns: ${rem(5.4)} minmax(0, 1fr); }
  ${S} .set-swatches i { width: ${rem(2.4)}; height: ${rem(2.4)}; }
  /* The name and the value, and under them what sets it. Rows differ in height, so the light belongs to the row. */
  ${S} .set-pill { display: none; } ${S} .set-row.is-focused { border-radius: ${round(2.2)}; background: var(--pearl); }
  ${S} .set-row:has(.set-track, .set-swatches) { flex-wrap: wrap; align-content: center; height: auto; padding-block: ${rem(1)}; row-gap: ${rem(0.5)}; }
  ${S} .set-row .set-value:has(+ .set-swatches) { display: flex; } ${S} .set-row .set-label { flex: 1; }
  ${S} .set-row :is(.set-track, .set-swatches) { order: 3; flex: 0 0 100%; width: 100%; box-sizing: border-box; margin: 0; } ${S} .set-row .set-swatches { justify-content: space-between; padding: ${rem(0.5)}; }
  ${S} .set-row { font-size: ${txt(1.6)}; } ${S} .set-value { font-size: ${txt(1.5)}; }
  ${S} .set-keys { gap: ${rem(1.6)}; right: ${rem(2.5)}; }
}
${narrow(80)} { ${S} .set-value:has(+ .set-swatches) { display: none; } ${S} .set-swatches { gap: ${rem(1)}; } }
${low(57)} { ${S} .pane-art { flex-basis: 44%; } ${S} .moves-card { width: ${rem(8.4)}; } }
/* The pictures only show what a row does; the rows themselves need the height. */
${low(LOW)} {
  ${S} .pad { top: ${rem(8.6)}; bottom: ${rem(5)}; } ${S} .set-keys { bottom: ${rem(1.4)}; } ${S} .pane-note { bottom: ${rem(-3.6)}; }
  ${S} .pane-art:not(.is-big, :has(.moves-line, .is-focused)) { display: none; }
  ${S} .pane-art:has(.moves-line) { flex-basis: 40%; } ${S} .moves-card { width: ${rem(5.4)}; } ${S} :is(.moves-tag, .moves-floor) { display: none; }
}
${low(TINY)} {
  ${S} .eye-button { top: ${rem(1)}; transform: scale(.58); } ${S} .set-title { left: ${rem(8)}; top: ${rem(0.4)}; height: ${rem(4.6)}; max-width: calc(100cqw - ${rem(41)}); } ${S} .set-title i { display: none; } ${S} .set-title :is(h1, .set-here) { font-size: ${txt(2)}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  ${S} .pad { top: ${rem(5.8)}; bottom: ${rem(4)}; } ${S} .set-keys { bottom: ${rem(0.8)}; }
}
@container aster (max-width: ${THIN}em) and (max-height: ${TINY}em) { ${S} .set-title { left: ${rem(6.8)}; max-width: calc(100cqw - ${rem(39)}); } ${S} .set-title :is(h1, .set-here) { font-size: ${txt(1.8)}; } }
`;
