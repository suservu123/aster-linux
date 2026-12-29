// Controller Lab: the same navy, light and pearl as the settings around it. Each task lays its numbers around the pad in its own way.
import { LOW, low, narrow, rem, round, smaller, THIN, TINY, txt, upright, WIDE_EDGE } from "./unit";

const S = ".aster-home.is-settings .lab";
/** The class of the lab with one of its tabs open. */
const on = (tab: string) => `${S}.is-${tab} .lab-side`;
export const labCss = `
${S} { position: absolute; inset: ${rem(9.2)} ${WIDE_EDGE} ${rem(1.6)}; outline: none; --ok: #63e6af; --care: #ffcf6a; --bad: #ff7a8a; --mute: #b9c6df; --aster-ink-2: #c3cee3; --aster-ink-3: #a3b1cb; }
/* On a Steam Deck there is more to fit than in the rest of Aster: the unit may go below its usual 12px. */
${narrow(112)} { ${S} > * { ${smaller(0.89)} } }
/* The aurora stays on its shelf above: under the tabs and the numbers it is dimmed. */
${S}::before { content: ""; position: absolute; inset: ${rem(-3)} -100vw ${rem(-1.6)}; background: linear-gradient(180deg, transparent, rgb(5 12 28 / .74) ${rem(4)}, rgb(5 12 28 / .66) ${rem(16)}, rgb(5 12 28 / .3) 62%, transparent); pointer-events: none; }
${S}-in { position: absolute; inset: 0; animation: lab-in .32s var(--aster-settle) both; }
@keyframes lab-in { from { opacity: 0; transform: translateY(${rem(1.2)}); } }
${S} h2, ${S} h3, ${S} h4, ${S} p, ${S} dl, ${S} dd, ${S} ul, ${S} figure { margin: 0; padding: 0; }
${S}-tabs { position: absolute; left: 0; right: 0; top: 0; height: ${rem(4.6)}; box-sizing: border-box; padding: ${rem(0.3)}; display: flex; align-items: center; gap: ${rem(0.4)}; border-radius: ${round(2.3)}; background: rgb(6 13 28 / .7); box-shadow: inset 0 0 0 1px var(--aster-line); }
${S}-tabs span { flex: 1 1 auto; height: 100%; display: grid; place-items: center; padding: 0 ${rem(0.9)}; border-radius: ${round(2)}; font-size: ${txt(1.6)}; font-weight: 480; white-space: nowrap; color: #d3dcee; transition: background-color var(--aster-t-focus) ease, color var(--aster-t-focus) ease; }
${S}-tabs span.is-here { color: #fff; background: rgb(150 180 235 / .2); box-shadow: inset 0 0 0 1px rgb(190 210 250 / .26); }
${S}-tabs span.is-focused { color: var(--set-dark); background: var(--pearl); box-shadow: 0 0 ${rem(1.8)} rgb(214 230 255 / .34); }
${S}-tabs kbd { flex: none; margin: 0 ${rem(0.6)}; padding: ${rem(0.3)} ${rem(0.9)}; border: ${rem(0.11)} solid rgb(214 226 250 / .5); border-radius: ${round(0.7)}; font-family: inherit; font-size: ${txt(1.4)}; font-weight: 600; line-height: 1.3; color: var(--aster-ink-2); }
${S}.is-running .lab-tabs span:not(.is-here), ${S}.is-running .lab-tabs kbd { opacity: .5; }

${S}-stage { position: absolute; left: 0; right: 0; top: ${rem(4.6)}; bottom: ${rem(6)}; transition: opacity .4s ease; }
${S}-stage.is-gone { opacity: .3; }
${S}-stage canvas { position: absolute; inset: 0; width: 100%; height: 100%; color: var(--aster-accent); opacity: 0; transition: opacity .3s ease; }
${S}-stage canvas.is-there { opacity: 1; }
${S}-flat { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; transition: transform .52s cubic-bezier(.2, .8, .2, 1); }
${S}-flat .pad-stage { flex: none; width: auto; height: 86%; aspect-ratio: 1.45; }
${S}-mark { position: absolute; left: ${rem(-0.9)}; top: ${rem(-0.9)}; width: ${rem(1.8)}; height: ${rem(1.8)}; border-radius: 50%; background: var(--ok); box-shadow: 0 0 0 ${rem(0.2)} rgb(5 12 28 / .8); }
${S}-mark svg { display: block; } ${S}-mark path { fill: none; stroke: #06251a; stroke-width: 2.8; stroke-linecap: round; stroke-linejoin: round; }
${S}-waves { position: absolute; left: 0; top: 0; }
${S}-waves i { position: absolute; left: ${rem(-9)}; top: ${rem(-9)}; width: ${rem(18)}; height: ${rem(18)}; box-sizing: border-box; border-radius: 50%; border: ${rem(0.35)} solid var(--aster-accent); opacity: 0; animation: lab-wave .9s linear infinite; }
${S}-waves i:nth-child(2) { animation-delay: .3s; } ${S}-waves i:nth-child(3) { animation-delay: .6s; }
@keyframes lab-wave { from { transform: scale(.18); opacity: .95; } to { transform: scale(1); opacity: 0; } }
${S}-axes { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
${S}-axes line { stroke-width: ${rem(0.24)}; stroke-linecap: round; } ${S}-axes text { font-size: ${txt(1.8)}; font-weight: 650; stroke: none; text-anchor: middle; dominant-baseline: central; }

${S}-side { position: absolute; left: 0; right: 0; top: ${rem(5.8)}; bottom: ${rem(6.6)}; display: grid; grid-template-columns: ${rem(29)} minmax(0, 1fr) ${rem(29)}; grid-template-rows: minmax(0, 1fr) auto; gap: ${rem(1.6)}; animation: lab-in .3s var(--aster-settle) both; }
${S} .at-left { grid-column: 1; grid-row: 1; align-self: center; } ${S} .at-right { grid-column: 3; grid-row: 1; align-self: center; } ${S} .at-foot { grid-column: 1 / -1; grid-row: 2; }
${S}-card { min-width: 0; min-height: 0; max-height: 100%; box-sizing: border-box; padding: ${rem(1.8)} ${rem(2)}; display: flex; flex-direction: column; gap: ${rem(1.3)}; border-radius: ${round(2)}; background: rgb(6 14 30 / .66); box-shadow: inset 0 0 0 1px var(--aster-line); overflow: hidden; }
${S} h2 { font-size: ${txt(3)}; font-weight: 450; line-height: 1.15; }
${S} h3 { font-size: ${txt(2.1)}; font-weight: 500; line-height: 1.25; } ${S} h3 small { margin-left: ${rem(1.2)}; font-size: ${txt(1.6)}; font-weight: 450; color: var(--aster-ink-2); }
${S} h4 { display: flex; align-items: center; justify-content: space-between; gap: ${rem(1)}; font-size: ${txt(1.6)}; font-weight: 550; white-space: nowrap; color: var(--aster-ink); }
${S}-dim { font-size: ${txt(1.5)}; line-height: 1.4; color: var(--aster-ink-2); }
${S}-on { display: flex; align-items: center; gap: ${rem(0.8)}; font-size: ${txt(1.8)}; color: var(--ok); } ${S}-on i { width: ${rem(0.9)}; height: ${rem(0.9)}; border-radius: 50%; background: currentColor; }
${S}-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(${rem(14)}, 1fr)); gap: ${rem(1.2)} ${rem(2)}; }
${S}-fact { min-width: 0; } ${S}-fact.is-wide { grid-column: 1 / -1; }
${S}-fact small, ${S}-gap small { display: block; font-size: ${txt(1.45)}; color: var(--aster-ink-3); }
${S}-fact b { display: block; margin-top: ${rem(0.2)}; min-height: 1.3em; font-size: ${txt(1.9)}; font-weight: 500; white-space: pre-wrap; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
${S}-keys { display: flex; flex-wrap: wrap; gap: ${rem(0.7)}; }
${S}-keys span { min-width: ${rem(3.6)}; height: ${rem(3.6)}; box-sizing: border-box; padding: 0 ${rem(0.9)}; display: grid; place-items: center; border-radius: ${round(1)}; border: ${rem(0.12)} dashed rgb(190 210 250 / .44); font-size: ${txt(1.5)}; font-weight: 550; color: var(--aster-ink-2); }
${S}-keys .is-seen { border-style: solid; border-color: color-mix(in oklab, var(--ok) 60%, transparent); color: var(--ok); }
${S}-keys .is-now { border-color: transparent; background: var(--aster-accent); color: #05101f; }
${S}-ways { position: relative; width: ${rem(12)}; height: ${rem(12)}; flex: none; align-self: center; }
${S}-ways i { position: absolute; left: calc(50% - var(--aster-r) * 1); top: calc(50% - var(--aster-r) * 1); width: ${rem(2)}; height: ${rem(2)}; box-sizing: border-box; border-radius: 50%; border: ${rem(0.12)} dashed rgb(190 210 250 / .5); transform: rotate(var(--turn)) translateY(${rem(-4.9)}); }
${S}-ways i.is-seen { border: 0; background: var(--ok); } ${S}-ways i.is-now { border: 0; background: var(--aster-accent); box-shadow: 0 0 ${rem(1)} var(--aster-accent); }
${S}-ways b { position: absolute; inset: 0; display: grid; place-items: center; font-size: ${txt(1.9)}; font-weight: 550; }
${S}-tube { position: relative; flex: 1; min-height: ${rem(8)}; width: ${rem(6.4)}; border-radius: ${round(1.6)}; overflow: hidden; background: rgb(3 9 22 / .8); box-shadow: inset 0 0 0 ${rem(0.12)} rgb(214 226 250 / .34); }
${S}-tube i { position: absolute; inset: 0; background: linear-gradient(0deg, color-mix(in oklab, var(--tone) 50%, #16306e), var(--tone)); transform-origin: 50% 100%; transform: scaleY(var(--pull)); }
${S}-tube u { position: absolute; left: 0; right: 0; bottom: calc(var(--most) * 100% - 2px); height: ${rem(0.24)}; background: #fff; }
${S}-big { font-size: ${txt(3)}; font-weight: 480; font-variant-numeric: tabular-nums; }
${S} dl { width: 100%; display: grid; grid-template-columns: auto 1fr; gap: ${rem(0.4)} ${rem(1)}; font-size: ${txt(1.5)}; font-variant-numeric: tabular-nums; }
${S} dt { color: var(--aster-ink-2); } ${S} dd { text-align: right; font-weight: 550; white-space: nowrap; }
${S}-axis { --far: 0; display: grid; grid-template-columns: ${rem(6.4)} 1fr ${rem(7.4)}; align-items: center; gap: ${rem(1)}; font-size: ${txt(1.6)}; }
${S}-axis b { text-align: right; font-weight: 550; font-variant-numeric: tabular-nums; }
${S}-axis div { position: relative; height: ${rem(0.9)}; border-radius: ${round(0.45)}; overflow: hidden; background: rgb(190 210 250 / .16); }
${S}-axis i { position: absolute; left: 50%; top: 0; bottom: 0; width: 50%; background: var(--aster-accent); transform-origin: 0 50%; transform: scaleX(var(--far)); }
${S}-plot { display: block; width: 100%; aspect-ratio: 1; color: var(--aster-accent); }
${S}-chart { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: ${rem(0.6)}; } ${S}-chart canvas { flex: 1; min-height: 0; width: 100%; height: 0; }
${S}-chart figcaption { display: flex; align-items: center; gap: ${rem(1.6)}; font-size: ${txt(1.5)}; font-weight: 550; } ${S}-chart figcaption b { font-size: ${txt(1.8)}; font-weight: 500; } ${S}-chart em { margin-left: auto; font-style: normal; font-weight: 450; color: var(--aster-ink-3); }
${S}-chart figcaption span { display: flex; align-items: center; gap: ${rem(0.5)}; } ${S}-chart figcaption i { width: ${rem(1.4)}; height: ${rem(0.3)}; border-radius: ${round(0.15)}; background: currentColor; }
${S}-badge { flex: none; padding: ${rem(0.25)} ${rem(1)}; border-radius: ${round(1.2)}; font-size: ${txt(1.4)}; font-weight: 600; white-space: nowrap; color: var(--tone); background: color-mix(in oklab, var(--tone) 17%, transparent); }
${S} .is-passed { --tone: var(--ok); } ${S} .is-warning { --tone: var(--care); } ${S} .is-failed { --tone: var(--bad); } ${S} .is-skipped { --tone: #9db8ff; } ${S} .is-untested { --tone: var(--mute); } ${S} .is-unsupported { --tone: #8593ad; } ${S} .is-todo { --tone: rgb(190 210 250 / .22); }
${S} .lab-badge.is-unsupported { color: var(--mute); }
${S}-ring { position: relative; aspect-ratio: 1; flex: none; } ${S}-ring > svg { display: block; width: 100%; transform: rotate(-90deg); }
${S}-ring > svg circle { fill: none; stroke: var(--tone); stroke-width: 6; transition: stroke .3s ease; } ${S}-ring > svg circle.is-now { stroke: var(--aster-accent); }
${S}-ring > div { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; } ${S}-ring b { font-size: ${txt(3.4)}; font-weight: 500; line-height: 1.3; } ${S}-ring > div small { font-size: ${txt(1.6)}; color: var(--ok); }

${S}.is-overview .lab-card { grid-column: 3; } ${on("overview")} { grid-template-columns: minmax(0, 1fr) 0 47%; } ${on("overview")} .lab-card { padding: ${rem(2.4)} ${rem(2.8)}; gap: ${rem(1.8)}; }

${on("buttons")} .at-foot { flex-direction: row; align-items: center; padding: ${rem(1.1)} ${rem(2)}; mask-image: linear-gradient(90deg, #000 88%, transparent); }
${S}-history p { flex: none; display: flex; gap: ${rem(0.7)}; padding: ${rem(0.5)} ${rem(1.1)}; border-radius: ${round(1.2)}; font-size: ${txt(1.5)}; white-space: nowrap; color: var(--aster-ink-2); background: rgb(150 180 235 / .1); font-variant-numeric: tabular-nums; } ${S}-history p b { color: var(--aster-ink); font-weight: 600; }
${S}-history p.is-down { background: color-mix(in oklab, var(--aster-accent) 26%, transparent); } ${S}-history p.is-none { background: none; }

${on("analog")} { grid-template-columns: minmax(${rem(14)}, 1fr) min(${rem(29)}, 27vw) minmax(0, ${rem(13)}) min(${rem(29)}, 27vw) minmax(${rem(14)}, 1fr); } ${on("analog")} .lab-plot { align-self: center; grid-row: 1; } ${on("analog")} .lab-plot:nth-of-type(1) { grid-column: 2; } ${on("analog")} .lab-plot ~ .lab-plot { grid-column: 4; }
${S}-numbers { display: flex; flex-direction: column; gap: ${rem(0.9)}; } ${S}-numbers.at-right { grid-column: 5; text-align: right; } ${S}-numbers .lab-fact b { font-size: ${txt(2)}; line-height: 1.3; white-space: pre; }
${on("analog")} .at-foot { text-align: center; text-wrap: balance; } ${on("analog")} .at-foot b { font-weight: 550; color: var(--care); }
${S}-dead { display: inline-flex; align-items: center; gap: ${rem(0.6)}; margin-right: ${rem(1.4)}; color: var(--care); } ${S}-dead i { width: ${rem(1.2)}; height: ${rem(1.2)}; border-radius: 50%; box-sizing: border-box; border: ${rem(0.14)} solid; background: rgb(255 207 106 / .2); }

${on("triggers")} { grid-template-columns: ${rem(20)} minmax(0, 1fr) ${rem(20)}; grid-template-rows: minmax(0, 1fr) 42%; } ${on("triggers")} .at-foot { grid-column: 2; }
${S}-pull { --pull: 0; --most: 0; --tone: #63e6af; grid-row: 1 / -1 !important; height: 100%; align-items: center; } ${S}-pull.at-right { --tone: #d8a2ff; }

${S}-motor { align-items: center; text-align: center; transition: box-shadow .2s ease; } ${S}-motor.is-on { box-shadow: inset 0 0 0 ${rem(0.16)} var(--aster-accent); } ${S}-motor .lab-big { font-size: ${txt(2.4)}; }
${S}-meter, ${S}-progress { width: 100%; height: ${rem(0.8)}; border-radius: ${round(0.4)}; overflow: hidden; background: rgb(190 210 250 / .16); } ${S}-meter i, ${S}-progress i { display: block; height: 100%; background: var(--aster-accent); transform: scaleX(0); transform-origin: 0 50%; }
${on("vibration")} { grid-template-columns: ${rem(22)} minmax(0, 1fr) ${rem(22)}; } ${on("vibration")} p.at-foot { text-align: center; }

${on("advanced")} { grid-template-columns: minmax(0, 1fr) ${rem(33)}; grid-template-rows: minmax(0, 1fr) auto; } ${on("advanced")} .at-left, ${on("advanced")} .at-foot { grid-column: 1; align-self: stretch; } ${on("advanced")} .at-right { grid-column: 2; grid-row: 1 / -1; align-self: end; max-height: 70%; gap: ${rem(0.8)}; padding-block: ${rem(1.4)}; }
${on("advanced")} .at-foot { display: grid; grid-template-columns: 1.4fr 1fr; gap: ${rem(0.9)} ${rem(2.4)}; } ${on("advanced")} .at-foot .lab-dim { grid-column: 1 / -1; } ${on("advanced")} .at-foot .lab-facts { grid-template-columns: repeat(3, auto); } ${S}-gap { display: flex; flex-direction: column; gap: ${rem(0.4)}; } ${S}-gaps { flex: 1; min-height: ${rem(2.6)}; height: 0; width: 100%; color: var(--aster-accent); }
${S}-touch { position: relative; flex: none; width: 100%; height: ${rem(5)}; border-radius: ${round(1.2)}; background: rgb(3 9 22 / .7); box-shadow: inset 0 0 0 ${rem(0.12)} rgb(214 226 250 / .34); } ${S}-touch i { position: absolute; width: ${rem(1.8)}; height: ${rem(1.8)}; margin: ${rem(-0.9)} 0 0 ${rem(-0.9)}; border-radius: 50%; background: var(--aster-accent); opacity: 0; }
${S}-light { flex: none; width: 100%; height: ${rem(2)}; border-radius: ${round(1)}; box-shadow: inset 0 0 0 ${rem(0.12)} rgb(214 226 250 / .34); }

${on("diagnostics")} { grid-template-columns: minmax(0, 1fr) 0 49%; } ${on("diagnostics")} .at-right { align-self: stretch; }
${S}-guide { align-items: center; justify-content: center; text-align: center; } ${S}-guide .lab-ring { width: ${rem(12.5)}; } ${S}-guide .lab-face { width: 56%; --face: var(--aster-accent); } ${S}-guide .lab-keys { justify-content: center; } ${S}-guide .lab-plot { width: ${rem(14)}; } ${S}-guide .lab-ways { width: ${rem(12)}; }
${S}-step { padding: ${rem(0.3)} ${rem(1.4)}; border-radius: ${round(1.4)}; font-size: ${txt(1.7)}; font-weight: 600; color: var(--aster-accent); background: color-mix(in oklab, var(--aster-accent) 15%, transparent); } ${S}-progress { width: 70%; }
${S}-sum { align-self: end !important; display: flex; align-items: center; justify-content: center; gap: ${rem(3)}; } ${S}-sum .lab-ring { width: ${rem(19)}; } ${S}-sum ul { list-style: none; display: grid; gap: ${rem(0.7)}; font-size: ${txt(1.6)}; } ${S}-sum li { color: var(--tone); } ${S}-sum li.is-unsupported { color: var(--mute); } ${S}-sum li b { display: inline-block; width: ${rem(2.6)}; font-size: ${txt(2)}; font-weight: 550; }
${S}-report { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; gap: ${rem(0.2)}; overflow: hidden auto; scrollbar-width: none; } ${S}-report > * { flex: none; }
${S}-line { display: flex; align-items: center; justify-content: space-between; gap: ${rem(1.5)}; font-size: ${txt(1.6)}; } ${S}-line > span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } ${S}-line small { margin-left: ${rem(1)}; font-size: ${txt(1.4)}; color: var(--aster-ink-3); }

${S}-foot { position: absolute; left: 0; bottom: ${rem(0.4)}; min-height: ${rem(5)}; display: flex; align-items: center; gap: ${rem(1)}; }
${S}-act { height: ${rem(4.4)}; padding: 0 ${rem(2)}; display: grid; place-items: center; border-radius: ${round(2.2)}; font-size: ${txt(1.6)}; font-weight: 480; white-space: nowrap; background: rgb(30 48 84 / .8); box-shadow: inset 0 0 0 1px rgb(190 210 250 / .2); transition: background-color var(--aster-t-focus) ease, color var(--aster-t-focus) ease; }
${S}-act.is-main { box-shadow: inset 0 0 0 ${rem(0.12)} color-mix(in oklab, var(--aster-accent) 70%, transparent); }
${S}-act.is-focused { color: var(--set-dark); background: var(--pearl); box-shadow: 0 0 ${rem(1.8)} rgb(214 230 255 / .34); }
${S}-act.is-off { opacity: .42; }
${S}-hold { position: relative; height: ${rem(4.4)}; padding: 0 ${rem(2)}; display: grid; place-items: center; border-radius: ${round(2.2)}; overflow: hidden; font-size: ${txt(1.6)}; white-space: nowrap; background: rgb(6 14 30 / .7); box-shadow: inset 0 0 0 1px rgb(190 210 250 / .24); }
${S}-hold i { --hold: 0; position: absolute; inset: 0; background: color-mix(in oklab, var(--aster-accent) 42%, transparent); transform: scaleX(var(--hold)); transform-origin: 0 50%; }
${S}-holds { position: absolute; right: 0; bottom: ${rem(0.9)}; max-width: 46%; text-align: right; text-wrap: balance; font-size: ${txt(1.4)}; line-height: 1.35; color: var(--aster-ink-2); }
${S} .set-keys { right: 0; bottom: ${rem(1.6)}; }
@media (max-aspect-ratio: 5/4) {
  ${S}.is-advanced .lab-stage { visibility: hidden; }
  ${S}.is-overview .lab-card > .lab-dim:last-child { display: none; }
  ${S}-tabs span { padding: 0 ${rem(0.3)}; font-size: ${txt(1.3)}; } ${S}-tabs kbd { display: none; } ${S}-stage { bottom: ${rem(10)}; }
  ${S}-side { top: 42% !important; bottom: ${rem(11.5)}; gap: ${rem(1)}; } ${S}-dim { font-size: ${txt(1.4)}; }
  ${on("advanced")} { top: ${rem(5.8)} !important; grid-template-columns: minmax(0, 1fr) ${rem(35)}; } ${on("advanced")} .at-foot { grid-template-columns: 1fr; } ${S}-foot { right: 0; bottom: ${rem(5.6)}; flex-wrap: wrap; } ${S}-holds { max-width: 100%; bottom: ${rem(1)}; }
  ${S}.is-overview .lab-card, ${on("diagnostics")} .lab-guide { grid-column: 1 / -1; } ${on("vibration")}, ${on("motion")}, ${on("buttons")} { grid-template-columns: 1fr 0 1fr; }
}
@media (max-height: 660px) { ${S}-card { padding: ${rem(1.2)} ${rem(1.6)}; gap: ${rem(0.8)}; } ${S}.is-overview .lab-dim, ${on("advanced")} .lab-dim, ${on("analog")} .at-foot, ${S}-gap, ${on("diagnostics")} .at-right > .lab-dim { display: none; } ${S}-line { font-size: ${txt(1.4)}; } }

${narrow(104)} {
  ${on("motion")} { grid-template-columns: ${rem(24)} minmax(0, 1fr) ${rem(24)}; } ${on("buttons")} { grid-template-columns: ${rem(25)} minmax(0, 1fr) ${rem(20)}; }
  ${S}-foot { max-width: calc(100% - ${rem(24)}); overflow: auto hidden; scrollbar-width: none; padding: ${rem(0.6)}; margin: ${rem(-0.6)}; } ${S}-foot > * { flex: none; }
}
${narrow(100)} { ${S}.is-analog .lab-stage { visibility: hidden; } ${on("motion")} { grid-template-columns: ${rem(22)} minmax(0, 1fr) ${rem(22)}; } }
${narrow(80)} {
  ${S}-tabs { overflow: auto hidden; scrollbar-width: none; } ${S}-tabs span { flex: none; padding: 0 ${rem(1.3)}; font-size: ${txt(1.5)}; }
  ${S}-tabs kbd { display: none; }
}
/* Stop stays in sight however far the buttons before it reach. */
${S}.is-vibration .lab-foot { scroll-padding-right: ${rem(9)}; } ${S}.is-vibration .lab-foot .is-main { position: sticky; right: 0; z-index: 1; } ${S}.is-vibration .lab-foot .is-main:not(.is-focused) { background: rgb(18 32 62); }
/* Upright, the buttons for vibration take two lines. */
@container aster (max-width: 80em) and (max-aspect-ratio: 5/4) { ${on("vibration")} { bottom: ${rem(16.5)}; } }
/* Numbers before pictures: the controller itself is in the player's hands. */
${low(LOW)} {
  ${S} { inset: ${rem(8.4)} ${rem(2.5)} ${rem(1)}; }
  ${S}:is(.is-buttons, .is-analog, .is-triggers, .is-advanced) .lab-stage, ${S}:has(.lab-report) .lab-stage { visibility: hidden; }
  ${S}-side { top: ${rem(5.4)}; bottom: ${rem(5.4)}; gap: ${rem(1)}; } ${S}-stage { bottom: ${rem(5)}; } ${S}-foot { bottom: 0; }
  ${S} :is(.lab-card, .lab-side) { overflow: hidden auto; scrollbar-width: none; } ${S}-card { justify-content: safe center; }
  ${S} .at-left, ${S} .at-right { align-self: stretch; }
  ${on("motion")}, ${on("vibration")} { grid-template-columns: ${rem(21)} minmax(0, 1fr) ${rem(21)}; } ${on("vibration")} .lab-motor { align-self: center; }
  ${on("buttons")} { grid-template-columns: minmax(0, 1.5fr) 0 minmax(0, 1fr); }
  ${on("analog")} { grid-template-columns: minmax(${rem(13)}, 1fr) ${rem(17)} 0 ${rem(17)} minmax(${rem(13)}, 1fr); }
  ${S}-numbers { justify-content: safe center; gap: ${rem(0.3)}; overflow: hidden auto; scrollbar-width: none; } ${S}-numbers .lab-fact b { font-size: ${txt(1.6)}; line-height: 1.15; } ${S}-numbers h3 { line-height: 1.1; }
  ${on("triggers")} .at-foot { grid-row: 1 / -1; }
  ${on("advanced")} { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); grid-template-rows: minmax(${rem(11)}, 1fr) auto; } ${on("advanced")} .at-right { max-height: none; } ${on("advanced")} .at-foot { grid-template-columns: 1fr; }
  ${S}-guide:has(.lab-plot, .lab-ways, .lab-face) .lab-ring { display: none; } ${S}-guide .lab-ring { width: ${rem(9)}; }
  ${on("diagnostics")}:has(.lab-report) { grid-template-columns: ${rem(27)} 0 minmax(0, 1fr); } ${S}-sum { align-self: center !important; gap: ${rem(1.4)}; } ${S}-sum .lab-ring { width: ${rem(13)}; } ${S}-sum ul { font-size: ${txt(1.4)}; gap: ${rem(0.3)}; } ${S}-sum li { white-space: nowrap; }
  ${S}-card:has(.lab-report) { justify-content: flex-start; } ${S}-report { flex: none; gap: ${rem(0.8)}; }
}
/* One column; each stick has a tab of its own. */
${upright(THIN)} {
  ${S} { inset: ${rem(9.2)} ${rem(2)} ${rem(1)}; }
  ${S}:is(.is-buttons, .is-analog, .is-advanced) .lab-stage, ${S}:has(.lab-report) .lab-stage { visibility: hidden; }
  ${S}-side { overflow: hidden auto; scrollbar-width: none; bottom: ${rem(10.5)}; } ${S}-foot { left: 0; right: 0; max-width: none; bottom: ${rem(4.4)}; flex-wrap: nowrap; } ${S}-stage { bottom: ${rem(10)}; }
  ${S}.is-running .lab-foot { flex-wrap: wrap; } ${S}-card { overflow: hidden auto; scrollbar-width: none; justify-content: safe center; }
  ${S}:is(.is-buttons, .is-advanced) .lab-side, ${on("diagnostics")}:has(.lab-report) { top: ${rem(5.8)} !important; grid-template-columns: minmax(0, 1fr); grid-template-rows: none; grid-auto-rows: max-content; align-content: start; }
  ${S}:is(.is-buttons, .is-advanced) .lab-side > *, ${on("diagnostics")}:has(.lab-report) > * { grid-column: 1 !important; grid-row: auto !important; max-height: none !important; align-self: auto !important; }
  ${S}-numbers, ${S}-numbers.at-right { display: grid; grid-template-columns: 1fr 1fr; text-align: left; } ${S}-numbers h3 { grid-column: 1 / -1; }
  ${on("triggers")} { grid-template-columns: 1fr 1fr; grid-template-rows: minmax(0, 1fr) 28%; top: 33% !important; } ${on("triggers")} .at-right { grid-column: 2; } ${S}-pull { grid-row: 1 !important; } ${on("triggers")} .at-foot { grid-column: 1 / -1; grid-row: 2; }
  ${on("motion")}, ${on("vibration")} { grid-template-columns: 1fr 1fr; } ${S}:is(.is-motion, .is-vibration) .at-right { grid-column: 2; }
  ${on("motion")} .lab-card { padding: ${rem(1.2)}; } ${on("motion")} .lab-axis { grid-template-columns: auto 1fr; } ${on("motion")} .lab-axis > :nth-child(2) { grid-column: 1 / -1; order: 1; }
  ${on("advanced")} .lab-card:has(.lab-chart) { height: ${rem(22)}; } ${on("advanced")} .at-foot { grid-template-columns: 1fr; } ${on("advanced")} .at-foot .lab-facts { grid-template-columns: repeat(2, auto); }
  ${S}-report { flex: none; gap: ${rem(0.9)}; } ${S}-sum .lab-ring { width: ${rem(16)}; } ${S}-sum li { white-space: nowrap; }
}
/* Ultra compact: tabs, page and buttons are rows of one grid, so no number here has to know how high the others are; 100cqh is what the page really has. */
${low(TINY)} {
  ${S} { inset: ${rem(5.8)} ${rem(2)} ${rem(0.7)}; }
  ${S}-in { display: grid; grid-template: auto minmax(0, 1fr) auto / minmax(0, 1fr) auto; gap: ${rem(0.8)} ${rem(1.2)}; }
  ${S}-tabs { position: relative; z-index: 2; grid-column: 1 / -1; height: ${rem(3.9)}; }
  ${S}-stage { grid-area: 2 / 1 / 3 / -1; inset: 0; }
  ${S}-side { position: static; z-index: 1; grid-area: 2 / 1 / 3 / -1; container-type: size; overflow: hidden auto; scrollbar-width: thin; }
  ${S}-foot { position: static; grid-area: 3 / 1; min-height: 0; max-width: none; margin: 0; padding: 0; overflow: auto hidden; scrollbar-width: none; } ${S}-foot > * { flex: none; }
  ${S} :is(.lab-act, .lab-hold) { height: ${rem(3.9)}; padding: 0 ${rem(1.6)}; }
  ${S} .set-keys, ${S}-holds { position: static; grid-area: 3 / 2; align-self: center; } ${S}-holds { max-width: min(${rem(26)}, 34cqw); font-size: 10.5px; line-height: 1.2; } /* Stop comes first, whatever is cut off behind it. */ ${S}.is-running .lab-foot .lab-act { order: -1; }
  ${S} :is(.lab-card, .lab-numbers) { scrollbar-width: thin; } ${S}-card { padding: ${rem(1)} ${rem(1.4)}; gap: ${rem(0.6)}; }
  ${on("advanced")} .at-right { align-self: stretch; max-height: 100cqh; }
  ${on("analog")} { grid-template-columns: minmax(0, 1fr) auto auto minmax(0, 1fr); gap: ${rem(1.4)}; }
  ${on("analog")} .lab-plot { width: min(100cqh, 23cqw); } ${on("analog")} .lab-plot ~ .lab-plot { grid-column: 3; }
  ${S}-numbers, ${S}-numbers.at-right { display: grid; grid-template-columns: 1.3fr 1fr; align-content: safe center; gap: ${rem(0.5)} ${rem(0.8)}; } ${S}-numbers.at-right { grid-column: 4; } ${S}-numbers :is(h3, .lab-fact:last-child) { grid-column: 1 / -1; }
}
@container aster (max-width: ${THIN}em) and (max-height: ${TINY}em) {
  ${S} .set-keys span:first-child { display: none; }
  ${on("motion")}, ${on("vibration")} { grid-template-columns: minmax(0, 1fr) 39% minmax(0, 1fr); gap: ${rem(0.4)}; } ${on("vibration")} .lab-card { padding: ${rem(0.8)} ${rem(0.4)}; } ${on("motion")} .lab-axis { grid-template-columns: 1fr auto; } ${on("motion")} .lab-axis > :nth-child(2) { display: none; }
}
/* The sticks go by the shape of the window: a square one has the numbers under the circles, and the circles get the height that is left. */
@container aster (aspect-ratio <= 5/4) and (height > ${TINY}em) {
  ${S}.is-analog .lab-stage { visibility: hidden; }
  ${on("analog")} { top: ${rem(5.8)} !important; container-type: size; grid-template: auto auto auto / 1fr 1fr; align-content: safe center; gap: ${rem(1.4)} ${rem(3)}; overflow: hidden auto; scrollbar-width: thin; }
  ${on("analog")} .lab-plot.lab-plot { grid-row: 1; grid-column: 1; justify-self: center; width: clamp(${rem(12)}, 100cqh - ${rem(31)}, min(${rem(44)}, 42cqw)); } ${on("analog")} .lab-plot ~ .lab-plot.lab-plot { grid-column: 2; }
  ${on("analog")} .lab-numbers.lab-numbers { display: grid; grid-template-columns: 1fr 1fr; gap: ${rem(0.7)} ${rem(1.4)}; grid-row: 2; grid-column: 1; align-self: start; text-align: left; overflow: visible; } ${on("analog")} .lab-numbers.at-right.at-right { grid-column: 2; } ${S}.is-analog .lab-numbers :is(h3, .lab-fact:last-child) { grid-column: 1 / -1; }
  ${on("analog")} .at-foot { display: block; grid-row: 3; grid-column: 1 / -1; }
}
/* One stick at a time in a thin window. */
@container aster (max-width: ${THIN}em) {
  ${S}.is-analog:not(.is-right) :is(.lab-numbers.at-right, .lab-plot ~ .lab-plot), ${S}.is-analog.is-right :is(.lab-numbers.at-left, .lab-plot:not(.lab-plot ~ .lab-plot)) { display: none !important; }
}
@container aster (max-width: ${THIN}em) and (aspect-ratio <= 4/5) and (height > ${TINY}em) {
  ${on("analog")} { grid-template-columns: minmax(0, 1fr); } ${on("analog")} .lab-plot.lab-plot.lab-plot { grid-column: 1; width: clamp(${rem(12)}, 100cqh - ${rem(18)}, min(${rem(30)}, 74cqw)); } ${on("analog")} .lab-numbers.lab-numbers.lab-numbers { grid-column: 1; }
}
@container aster (max-width: ${THIN}em) and (aspect-ratio > 4/5) {
  ${on("analog")} { container-type: size; grid-template: minmax(0, 1fr) / auto minmax(0, 1fr); gap: ${rem(2.4)}; } ${on("analog")} .lab-plot.lab-plot.lab-plot { grid-column: 1; width: min(100cqh, 46cqw); }
  ${on("analog")} .lab-numbers.lab-numbers.lab-numbers { display: grid; grid-template-columns: 1fr 1fr; align-content: safe center; align-self: center; grid-column: 2; grid-row: 1; text-align: left; } ${on("analog")} .at-foot { display: none; }
}
/* The names of six signals need more than a line. */
${narrow(80)} { ${S} :is(h4, figcaption) { flex-wrap: wrap; white-space: normal; row-gap: ${rem(0.3)}; } }
`;
