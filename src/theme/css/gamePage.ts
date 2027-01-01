// CSS: game page.
// Class names used here are set in: ../../pages/GamePage.tsx
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { rem, round, txt } from "../../core/unit.ts";

export const gamePageCss = `.aster-home .pad { position: absolute; inset: 0; outline: none; }
.aster-home.is-page .shelf { opacity: 0; transform: translateY(${rem(3)}); pointer-events: none; }

.aster-home .page-actions { position: absolute; left: ${rem(4.5)}; bottom: ${rem(27.4)}; transition: transform var(--aster-t-page) var(--aster-rail); display: flex; gap: ${rem(0.8)}; animation: aster-rise var(--aster-t-page) var(--aster-rail) .08s both; }
.aster-home .btn {
  position: relative; display: flex; align-items: center; justify-content: center; gap: ${rem(0.75)}; height: ${rem(4.6)};
  border-radius: ${round(0.9)}; font-size: ${txt(1.3)}; font-weight: 650; white-space: nowrap; color: var(--aster-ink); background: rgb(var(--aster-panel) / calc(.78 * var(--aster-glass)));
  box-shadow: inset 0 0 0 1px rgb(244 244 241 / .18); transition: transform var(--aster-t-focus) var(--aster-rail), background .15s, color .15s;
}
.aster-home .btn svg { width: ${rem(1.8)}; height: ${rem(1.8)}; }
.aster-home .cloud-sign svg { fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; animation: aster-appear .34s ease-out backwards; }
.aster-home .cloud-sign.is-saved svg { color: #5fe08c; } .aster-home .cloud-sign.is-unsynced svg { color: #ff5c5c; } .aster-home .cloud-sign.is-trouble svg { color: #ffd23f; }
.aster-home .cloud-sign.is-focused.is-saved svg { color: #0f7a37; } .aster-home .cloud-sign.is-focused.is-unsynced svg { color: #c01f1f; } .aster-home .cloud-sign.is-focused.is-trouble svg { color: #8a6100; }
.aster-home .cloud-sign.is-saving path:last-of-type { animation: aster-saving 1s ease-in-out infinite alternate; }
@keyframes aster-saving { from { transform: translateY(1.5px); } to { transform: translateY(-1.5px); } }
/* On the right, under the row of Library, search and downloads. */
.aster-home .friends-here { position: absolute; z-index: 2; right: ${rem(4.6)}; top: ${rem(10.4)}; display: flex; gap: ${rem(0.5)}; pointer-events: none; }
/* The Library's covers reach up there: its foot has room. */
.aster-home.is-library .friends-here { right: auto; left: 50%; top: auto; bottom: ${rem(2.6)}; }
.aster-home .friends-here span { position: relative; width: ${rem(2.2)}; height: ${rem(2.2)}; border-radius: 50%; overflow: hidden; background: #333; box-shadow: 0 0 0 2px #7ec8ff88; }
.aster-home.is-library .friends-here span { width: ${rem(1.9)}; height: ${rem(1.9)}; }
.aster-home .friends-here img { width: 100%; height: 100%; object-fit: cover; }
.aster-home .friends-here .is-more img { filter: grayscale(1) brightness(.4); }
.aster-home .friends-here b { position: absolute; inset: 0; display: grid; place-items: center; color: #fff; font-size: ${rem(1.05)}; }
.aster-home .btn-play { min-width: ${rem(16)}; padding: 0 ${rem(2.4)}; }
.aster-home .btn-round { width: ${rem(4.6)}; }
/* The two answers part from where the stop button was. */
.aster-home .btn-round.is-word { width: auto; padding: 0 ${rem(1.8)}; gap: ${rem(0.7)}; white-space: nowrap; animation: aster-part .36s cubic-bezier(.3, 1.35, .45, 1) backwards; }
.aster-home .btn-round.is-word + .is-word { color: #ff7a7a; } .aster-home .btn-round.is-word + .is-word.is-focused { background: #c62828; color: #fff; }
/* The building site: a line along the top of the button, everything standing on the front of the download. */
.aster-home .btn > .load-crew { position: absolute; left: 0; right: 0; top: 0; height: 0; z-index: 2; pointer-events: none; }
.aster-home .crew-front { position: absolute; top: 0; width: 0; height: 0; transition: left 1s linear; }
.aster-home .crew-crab, .aster-home .crew-eye { position: absolute; bottom: 0; transform-origin: 50% 100%; }
/* Opening: the crab walks on, the pupil drops in, their hats land, then the lid comes. Work starts at 3s. */
.aster-home .crew-crab { animation: aster-crew-walk .9s .5s ease-out backwards, aster-crew-lift 1.3s 3.1s cubic-bezier(.5, 0, .5, 1) infinite; }
.aster-home .crew-eye { animation: aster-crew-drop .8s 1.1s cubic-bezier(.45, 0, .6, 1) backwards, aster-crew-lift 1.3s 3.1s cubic-bezier(.5, 0, .5, 1) infinite; }
.aster-home .crew-crab { right: ${rem(1.5)}; width: ${rem(3)}; }
.aster-home .load-crew .crew-crab > svg:first-child { display: block; width: 100%; height: auto; overflow: visible; fill: #d97757; stroke: none; }
.aster-home .crew-crab .crab-eyes { fill: #14100f; }
.aster-home .crew-eye { left: ${rem(1.6)}; width: ${rem(1.8)}; height: ${rem(1.8)}; }
.aster-home .crew-ball { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 32% 30%, #fff9, transparent 30%), var(--aster-accent); }
.aster-home .load-crew svg.crew-hat { position: absolute; height: auto; left: 14%; width: 72%; bottom: calc(100% - ${rem(0.25)}); overflow: visible; fill: #f6f6f2; stroke: #0006; stroke-width: 1.2; animation: aster-crew-hat .45s 1.7s cubic-bezier(.4, 0, .6, 1.4) backwards; }
.aster-home .load-crew .crew-eye svg.crew-hat { left: -6%; width: 112%; bottom: calc(100% - ${rem(0.5)}); fill: #ffc928; }
/* The white lid comes down from its corner, is pulled straight, and becomes their rammer. */
.aster-home .load-crew svg.crew-beam { position: absolute; z-index: 1; left: ${rem(-2.6)}; bottom: ${rem(-0.36)}; width: ${rem(5.2)}; height: ${rem(2.08)}; filter: drop-shadow(0 1px 2px #000a); overflow: visible; animation: aster-crew-hide .1s 2.2s backwards, aster-crew-ram 1.3s 3.1s cubic-bezier(.5, 0, .9, .4) infinite; }
.aster-home .crew-bar { fill: none; stroke: #fff; stroke-width: 10; stroke-linecap: round; animation: aster-crew-straighten .8s 2.2s cubic-bezier(.3, 1.5, .5, 1) backwards; }
.aster-home .crew-head { fill: #fff; animation: aster-appear .3s 2.8s backwards; }
/* What each blow does: the front lights up, dust flies, and the button takes the knock. */
.aster-home .crew-flash { position: absolute; left: ${rem(-0.5)}; top: 2px; width: ${rem(1)}; height: ${rem(4.4)}; border-radius: 50%; background: radial-gradient(closest-side, #fff, #fff6 45%, transparent); opacity: 0; animation: aster-crew-flash 1.3s 3.1s ease-out infinite; }
.aster-home .crew-dust i { position: absolute; left: ${rem(-0.2)}; bottom: 0; width: ${rem(0.45)}; height: ${rem(0.45)}; border-radius: 50%; background: #e8dcc0; opacity: 0; animation: aster-crew-dust 1.3s 3.1s ease-out infinite; --aster-x: ${rem(-1.9)}; --aster-y: ${rem(-0.7)}; }
.aster-home .crew-dust i:nth-child(2) { --aster-x: ${rem(-1)}; --aster-y: ${rem(-1.3)}; } .aster-home .crew-dust i:nth-child(3) { --aster-x: ${rem(1.1)}; --aster-y: ${rem(-1.4)}; } .aster-home .crew-dust i:nth-child(4) { --aster-x: ${rem(2)}; --aster-y: ${rem(-0.6)}; }
.aster-home .btn-load:has(> .load-crew:not(.is-held)) .load-bar { animation: aster-crew-knock 1.3s 3.1s linear infinite; }
.aster-home .load-crew.is-held :is(.crew-crab, .crew-eye, .crew-beam, .crew-flash, .crew-dust i) { animation: none; }
.aster-home .load-crew.is-held .crab-eyes { transform: scaleY(.2); transform-box: fill-box; transform-origin: 50% 60%; }
/* Ending: they throw the lid and their hats in the air, jump twice and walk off. Stopped early, they only fade. */
.aster-home .load-crew.is-done :is(.crew-crab, .crew-eye) { animation: aster-crew-bye 2.6s ease-in-out forwards; }
.aster-home .load-crew.is-done .crew-hat { animation: aster-crew-toss 2.2s .2s ease-in-out forwards; }
.aster-home .load-crew.is-done svg.crew-beam { animation: aster-crew-away 1s ease-in forwards; }
.aster-home .load-crew.is-done :is(.crew-flash, .crew-dust i), .aster-home .load-crew.is-quit :is(.crew-flash, .crew-dust i) { animation: none; }
.aster-home .load-crew.is-quit .crew-front { animation: aster-crew-quit .6s forwards; }
/* The place is fixed in pixels now: sliding there would swing them with the shrinking button. */
.aster-home .load-crew.is-done .crew-front { transition: none; }
@keyframes aster-crew-walk { from { transform: translateX(${rem(-6)}); opacity: 0; } 25% { transform: translate(${rem(-4.5)}, -4px); opacity: 1; } 50% { transform: translateX(${rem(-3)}); } 75% { transform: translate(${rem(-1.5)}, -4px); } }
@keyframes aster-crew-drop { from { transform: translateY(${rem(-9)}); opacity: 0; } 20% { opacity: 1; } 60% { transform: scale(1.25, .7); } 80% { transform: translateY(${rem(-1.2)}) scale(.92, 1.1); } }
@keyframes aster-crew-hat { from { transform: translateY(${rem(-5)}) rotate(-40deg); opacity: 0; } 30% { opacity: 1; } }
@keyframes aster-crew-hide { from { opacity: 0; } to { opacity: 0; } }
@keyframes aster-crew-bye { 15%, 40% { transform: translateY(${rem(-1.8)}) scale(.94, 1.08); } 27%, 55%, 65% { transform: scale(1.08, .9); } 100% { transform: translateX(${rem(5)}); opacity: 0; } }
@keyframes aster-crew-toss { 35% { transform: translateY(${rem(-4.5)}) rotate(220deg); } 65% { transform: translateY(0) rotate(360deg); opacity: 1; } 100% { transform: rotate(360deg); opacity: 0; } }
@keyframes aster-crew-away { to { transform: translateY(${rem(-7)}) rotate(50deg); opacity: 0; } }
@keyframes aster-crew-quit { to { opacity: 0; transform: translateY(${rem(0.8)}); } }
@keyframes aster-crew-lift { 0%, 12% { transform: scale(1.08, .9); } 55%, 70% { transform: translateY(-3px) rotate(0); } 82% { transform: scale(1.1, .86); } 100% { transform: scale(1.08, .9); } }
@keyframes aster-crew-ram { 0%, 10% { transform: translateY(0); } 55%, 70% { transform: translateY(${rem(-2.3)}); } 82%, 100% { transform: translateY(0); } }
@keyframes aster-crew-straighten { from { d: path("M4 20Q50 -34 96 20"); transform: translate(-40px, -90px) rotate(-50deg); transform-box: fill-box; transform-origin: 50% 50%; } 55% { d: path("M4 20Q50 -30 96 20"); transform: none; } }
@keyframes aster-crew-flash { 0%, 80% { opacity: 0; } 83% { opacity: 1; } 100%, 30% { opacity: 0; } }
@keyframes aster-crew-dust { 0%, 81% { opacity: 0; transform: none; } 83% { opacity: 1; } 99% { opacity: 0; transform: translate(var(--aster-x), var(--aster-y)); } 100% { opacity: 0; } }
@keyframes aster-crew-knock { 0%, 81%, 95%, 100% { transform: none; } 84% { transform: translateY(3px); } 89% { transform: translateY(-1px); } }
/* Tea under the cover, clear of every word; beside the facts when a queue fills the bottom. */
.aster-home .tea-party { position: absolute; z-index: 1; left: ${rem(4.5)}; bottom: ${rem(2.4)}; width: ${rem(19)}; pointer-events: none; --aster-from-x: -116px; --aster-from-y: -600px; }
.aster-home .tea-party.is-beside { left: auto; right: ${rem(3)}; bottom: auto; top: ${rem(32)}; --aster-from-x: -1150px; --aster-from-y: -350px; }
.aster-home .tea-party svg { display: block; width: 100%; overflow: visible; }
.aster-home .tea-party svg svg { fill: #d97757; } .aster-home .tea-party .crab-eyes { fill: #14100f; }
.aster-home .tea-mat { fill: #8b3a4a; opacity: 0; animation: aster-tea-fade .5s 4.2s forwards; }
.aster-home .tea-crab { animation: aster-tea-walk 2.6s linear backwards; }
/* Sitting, it is never quite still: it breathes, blinks, glances over, lifts a claw to its cup and swings its legs. */
.aster-home .tea-crab .crab-leg.leg-0 { animation: aster-crew-step .32s 8 ease-in-out, aster-tea-kick 3.2s 7s ease-in-out infinite; } .aster-home .tea-crab .crab-leg.leg-1 { animation: aster-crew-step .32s .16s 8 ease-in-out, aster-tea-kick 3.2s 8.6s ease-in-out infinite; }
.aster-home .tea-crab .crab-body { animation: aster-tea-breathe 1.8s 6s ease-in-out infinite; }
.aster-home .tea-crab .crab-claw.claw-1 { fill: #bd6144; }
.aster-home .tea-crab .crab-claw.claw-1 { animation: aster-tea-reach 9s 8s ease-in-out infinite; }
.aster-home .tea-crab .crab-claw.claw-0 { animation: aster-tea-wave 6s 10s ease-in-out infinite; }
.aster-home .tea-crab .crab-eyes { transform-box: fill-box; transform-origin: 50% 50%; animation: aster-tea-blink 4s 5s ease-in-out infinite; }
.aster-home .tea-hop { animation: aster-tea-hop .5s 3.5s 2 ease-out; }
.aster-home .tea-pocket { fill: #a8553c; opacity: 0; animation: aster-tea-fade .3s 4.1s forwards; }
.aster-home .tea-ball { fill: var(--aster-accent); }
.aster-home .tea-eye { transform-box: fill-box; transform-origin: 50% 100%; animation: aster-tea-jump 1.1s 2.4s cubic-bezier(.35, 0, .6, 1) backwards, aster-tea-lively 4.5s 7s ease-in-out infinite; }
.aster-home .tea-set { transform-box: fill-box; transform-origin: 50% 100%; animation: aster-tea-out .55s cubic-bezier(.3, 1.4, .5, 1) backwards; animation-delay: 4.6s; }
.aster-home .tea-pot { animation-delay: 5.8s; } .aster-home .tea-cake { animation-delay: 6.3s; }
.aster-home .tea-cup.cup-0 { animation: aster-tea-out .55s 5.1s cubic-bezier(.3, 1.4, .5, 1) backwards, aster-tea-sip 9s 8s ease-in-out infinite; }
.aster-home .tea-cup.cup-1 { animation: aster-tea-out .55s 5.4s cubic-bezier(.3, 1.4, .5, 1) backwards, aster-tea-sip-back 9s 12.5s ease-in-out infinite; }
.aster-home .tea-party .tea-cake { animation: aster-tea-out .55s 6.3s cubic-bezier(.3, 1.4, .5, 1) backwards, aster-tea-bite 19s 16s ease-in-out infinite; }
.aster-home .tea-steam { fill: none; stroke: #fff; stroke-width: 1.4; stroke-linecap: round; opacity: 0; animation: aster-tea-steam 2.4s 6.6s ease-in infinite; }
.aster-home .tea-steam.late { animation-delay: 7.8s; }
/* The ending: a clink, everything into the crab's pocket, the pupil back to its corner and the crab off home. */
.aster-home .tea-party.is-over .tea-steam { animation: none; opacity: 0; }
.aster-home .tea-party.is-over .tea-cup.cup-0 { animation: aster-tea-clink-0 1.9s ease-in-out forwards; }
.aster-home .tea-party.is-over .tea-cup.cup-1 { animation: aster-tea-clink-1 1.9s ease-in-out forwards; }
.aster-home .tea-party.is-over .tea-pot { animation: aster-tea-pack .5s 1.5s ease-in forwards; }
.aster-home .tea-party.is-over .tea-cake { animation: aster-tea-pack .5s 1.3s ease-in forwards; }
.aster-home .tea-party.is-over .tea-table { animation: aster-tea-pack .5s 1.9s ease-in forwards; }
.aster-home .tea-party.is-over .tea-mat { opacity: 1; animation: aster-tea-roll .6s 2.2s ease-in forwards; }
.aster-home .tea-party.is-over .tea-hop { animation: aster-tea-bye .45s 2.2s ease-out 2; }
.aster-home .tea-party.is-over .tea-eye { animation: aster-tea-leap 1.1s 2.4s cubic-bezier(.35, 0, .6, 1) forwards; }
.aster-home .tea-party.is-over .tea-crab { animation: aster-tea-leave 1.5s 3s linear forwards; }
.aster-home .tea-party.is-over .crab-leg.leg-0 { animation: aster-crew-step .3s 2.9s 6 ease-in-out; } .aster-home .tea-party.is-over .crab-leg.leg-1 { animation: aster-crew-step .3s 3.05s 6 ease-in-out; }
.aster-home .tea-party.is-over .crab-claw.claw-1 { animation: aster-tea-goodbye .9s 2.1s ease-in-out; }
@keyframes aster-tea-clink-0 { 25% { transform: translate(15px, -22px) rotate(14deg); } 34% { transform: translate(11px, -20px); } 42% { transform: translate(16px, -22px) rotate(16deg); } 65% { transform: none; opacity: 1; } 100% { transform: translate(-45px, 0) scale(.1); opacity: 0; } }
@keyframes aster-tea-clink-1 { 25% { transform: translate(-15px, -22px) rotate(-14deg); } 34% { transform: translate(-11px, -20px); } 42% { transform: translate(-16px, -22px) rotate(-16deg); } 65% { transform: none; opacity: 1; } 100% { transform: translate(-80px, 0) scale(.1); opacity: 0; } }
@keyframes aster-tea-pack { 35% { transform: translateY(-12px); } to { transform: translate(-55px, 4px) scale(.1); opacity: 0; } }
@keyframes aster-tea-roll { from { opacity: 1; } to { opacity: 0; transform: translateX(-50px) scaleX(.2); } }
@keyframes aster-tea-bye { 45% { transform: translateY(-14px); } }
@keyframes aster-tea-leap { 12% { transform: translate(0, 0) scale(1.2, .8); } 55% { transform: translate(calc(var(--aster-from-x) * .3), -90px); opacity: 1; } 100% { transform: translate(var(--aster-from-x), var(--aster-from-y)) scale(.7); opacity: 0; } }
@keyframes aster-tea-leave { 15%, 45%, 75% { translate: 0 -7px; } 30%, 60% { translate: 0 0; } 80% { opacity: 1; } to { transform: translateX(-200px); opacity: 0; } }
@keyframes aster-tea-breathe { 50% { transform: translateY(7px); } }
@keyframes aster-tea-reach { 10%, 22% { transform: translate(-53px, 28px); } 34% { transform: none; } }
@keyframes aster-tea-wave { 55%, 100% { transform: none; } 62%, 74% { transform: translate(-6px, -34px); } 68%, 80% { transform: translate(-6px, -12px); } 88% { transform: none; } }
@keyframes aster-tea-goodbye { 20%, 60% { transform: translate(8px, -44px); } 40%, 80% { transform: translate(8px, -16px); } }
@keyframes aster-tea-blink { 40%, 50% { transform: translateX(16px) scaleY(1); } 45% { transform: translateX(16px) scaleY(.1); } 62% { transform: translateX(16px); } 70%, 100% { transform: none; } }
@keyframes aster-tea-kick { 10%, 30% { transform: translateY(-14px); } 20%, 40% { transform: none; } }
@keyframes aster-tea-lively { 8% { transform: scale(1.18, .82); } 18% { transform: translateY(-16px) scale(.92, 1.1); } 28% { transform: scale(1.15, .86); } 36% { transform: none; } 55% { transform: translateX(-7px) rotate(-14deg); } 70% { transform: translateX(3px) rotate(10deg); } 82% { transform: none; } }
@keyframes aster-tea-fade { to { opacity: 1; } }
@keyframes aster-tea-walk { from { transform: translateX(-130px); opacity: 0; } 15% { opacity: 1; } }
@keyframes aster-tea-hop { 45% { transform: translateY(-14px); } }
@keyframes aster-tea-jump { from { transform: translate(var(--aster-from-x), var(--aster-from-y)) scale(.7); } 60% { transform: translate(calc(var(--aster-from-x) * .3), -90px); } 88% { transform: translate(0, 0) scale(1.2, .8); } 94% { transform: translate(0, -8px); } }
@keyframes aster-tea-out { from { opacity: 0; transform: translate(-40px, 6px) scale(.15); } }
@keyframes aster-tea-sip { 10%, 22% { transform: translate(-38px, 6px) rotate(-25deg); } 34% { transform: none; } }
@keyframes aster-tea-sip-back { 10%, 22% { transform: translate(28px, 10px) rotate(25deg); } 34% { transform: none; } }
@keyframes aster-tea-bite { 6% { transform: translate(-46px, -6px); } 12% { transform: translate(-53px, 5px); } 16% { transform: translate(-53px, 5px) scale(.55); } 20% { transform: translate(-54px, 5px) scale(0); opacity: 0; } 45% { transform: scale(0); opacity: 0; } 52% { transform: none; opacity: 1; } }
@keyframes aster-tea-steam { 0% { opacity: 0; transform: translateY(4px); } 40% { opacity: .7; } 100% { opacity: 0; transform: translateY(-9px); } }
/* Asked to keep still: neither scene is drawn. */
.aster-home.is-calm :is(.load-crew, .tea-party) { display: none; }
@keyframes aster-part { from { opacity: 0; width: ${rem(4.6)}; padding: 0; overflow: hidden; } }
.aster-home .btn.is-focused { transform: scale(1.05); background: var(--aster-ink); color: #0b0b0c; box-shadow: 0 0 ${rem(1.1)} color-mix(in oklab, var(--aster-accent) 30%, transparent); }
.aster-home .btn-load { width: ${rem(36)}; padding: 0 ${rem(1.8)}; justify-content: flex-start; }
.aster-home .btn-load.is-focused { transform: scale(1.02); background: rgb(var(--aster-panel) / calc(.9 * var(--aster-glass))); color: var(--aster-ink); box-shadow: 0 0 0 2px var(--aster-accent), 0 0 ${rem(1.4)} color-mix(in oklab, var(--aster-accent) 30%, transparent); }
.aster-home .load-bar { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; }
.aster-home .load-fill { position: absolute; inset: 0; transform-origin: 0 50%; background: linear-gradient(90deg, #3a4cb8, #4d64e0); transition: transform 1s linear, filter .3s ease; overflow: hidden; }
.aster-home .load-fill::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, rgb(255 255 255 / .28), transparent); animation: aster-sheen 2.2s ease-in-out infinite; }
.aster-home .is-held .load-fill { filter: grayscale(1); }
.aster-home .is-held .load-fill::after { display: none; }
.aster-home .btn-load > :not(.load-bar, .load-note, .load-crew) { position: relative; }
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
`;
