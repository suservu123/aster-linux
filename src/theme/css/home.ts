// CSS: Home layout.
// Class names used here are set in: ../../home/Home.tsx
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { txt } from "../../core/unit.ts";

export const homeCss = `.aster-launch { position: fixed; inset: 0; z-index: 10000; overflow: hidden; pointer-events: none; transition: opacity .45s ease; }
.aster-launch.is-empty { display: none; }
.aster-launch.is-leaving { opacity: 0; }
.aster-launch .launch-dark { position: absolute; inset: 0; background: #000; animation: aster-fade-in ease-in-out both; }
.aster-launch .launch-art { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 66% 22%; opacity: 0; will-change: transform, opacity; }
.aster-launch .launch-veil { position: absolute; inset: 0; background: radial-gradient(50% 42% at 50% 50%, rgb(0 0 0 / .42), transparent), linear-gradient(0deg, rgb(0 0 0 / .6), transparent 23%); animation: aster-fade-in 1s ease-out both; }
.aster-home :is(.hero-eyebrow, .hero-stats, .pad) { transition: opacity .35s ease-in-out, translate .35s ease-in-out; }
.aster-home[data-launching] :is(.hero-eyebrow, .hero-stats, .pad) { opacity: 0; translate: 0 1vh; }
.aster-home[data-launching] .eye-button { opacity: 0; }
.aster-home[data-launching="logo"] .hero-logo { visibility: hidden; }
.aster-launch .launch-center { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.aster-launch .launch-logo { visibility: hidden; max-width: 40vw; max-height: 30vh; object-fit: contain; will-change: transform; }
.aster-launch .launch-gear { position: absolute; left: 0; right: 0; bottom: 5vh; display: flex; flex-direction: column; align-items: center; gap: .9em; font-size: ${txt(1.5)}; font-weight: 500; font-variant-numeric: tabular-nums; color: var(--aster-ink); text-shadow: 0 .1em .6em #000; }
.aster-launch .launch-gear > :not(.gear, .stage) { animation: aster-fade-in .3s ease .75s both; }
.aster-launch .gear { width: 5.6em; height: 5.6em; overflow: visible; filter: drop-shadow(0 .3em .9em #000a); }
.aster-launch .gear-teeth { transform-origin: 50px 50px; }
.aster-launch .gear-teeth path { transform-origin: 50px 50px; animation: aster-gear 3s linear infinite; }
.aster-launch .gear-lid { opacity: 0; transform-origin: 50px 50px; }
.aster-launch .gear-iris { fill: url(#aster-mix-gear); }
.aster-launch .launch-gear button { pointer-events: auto; cursor: pointer; display: flex; align-items: center; gap: .6em; min-height: var(--aster-tap); margin-top: 0; border: 1px solid #ffffff59; border-radius: 3em; padding: .6em 1.6em; font: inherit; font-weight: 500; letter-spacing: .04em; color: var(--aster-ink); background: #00000059; backdrop-filter: blur(14px); box-shadow: 0 .5em 1.6em #0006; text-shadow: none; transition: background .2s ease, border-color .2s ease; }
.aster-launch .launch-gear button:is(:hover, :active) { background: #ffffff26; border-color: var(--aster-ink); }
.aster-launch .launch-gear button::after { content: "›"; font-size: 1.35em; line-height: .8; translate: 0 -.04em; }
/* With the scene up, keep low and out of the cover's way: the words and the button share one line. */
.aster-launch .launch-gear:has(.stage) { bottom: 1.5vh; flex-flow: row wrap; justify-content: center; align-items: center; gap: .4em 1.2em; font-size: ${txt(1.25)}; }
/* The words wait for the rope to be pulled straight. */
.aster-launch .launch-gear:has(.stage) > :not(.gear, .stage, .is-leaving, .launch-later) { animation-delay: 1s; }
.aster-launch .launch-gear .stage { flex: none; margin-inline: 100%; }
@media (max-height: 460px) { .aster-launch .launch-gear { bottom: 2vh; gap: .4em; } .aster-launch .gear { width: 3.4em; height: 3.4em; } }
@media (prefers-reduced-motion: reduce) { .aster-launch .gear * { animation: none !important; } }
.aster-launch .gear.is-away { display: none; }
.aster-launch .launch-gear .gear { position: relative; }
.aster-launch .launch-gear .gear.is-away { display: none; }
.aster-launch .launch-gear > .peek { position: absolute; top: 1.2em; left: 50%; width: 4.8em; margin-left: -2.4em; filter: drop-shadow(0 .15em .35em #000c); animation: aster-peek-out 5s ease-in-out 1.2s infinite both; }
.aster-launch .peek svg { overflow: visible; }
.aster-launch .peek :is(.crab-body, .crab-leg, .crab-claw) { fill: #d97757; }
.aster-launch .peek .crab-eyes { fill: #14100f; animation: aster-peek-eyes 5s ease-in-out 1.2s infinite both; }
.aster-launch .peek .claw-1 { transform-box: fill-box; transform-origin: 0 100%; animation: aster-hello 5s ease-in-out 1.2s infinite both; }
/* The pupil follows wherever its friend's head comes out. */
.aster-launch .peek ~ .gear .gear-iris { transform-box: fill-box; transform-origin: center; animation: aster-watch 5s ease-in-out 1.2s infinite both; }
@keyframes aster-peek-out { 0%, 5% { transform: scale(.6); opacity: 0; } 7% { opacity: 1; } 14%, 23% { transform: translate(78%, -50%) rotate(16deg); } 29% { transform: scale(.6); } 36%, 45% { transform: translate(-78%, -50%) rotate(-16deg); } 50% { transform: translate(0, -30%); } 57%, 87% { transform: translate(0, -132%); } 95% { transform: scale(.6); opacity: 1; } 97%, 100% { transform: scale(.6); opacity: 0; } }
@keyframes aster-peek-eyes { 0%, 14% { transform: none; } 17% { transform: translateX(-9px); } 20% { transform: translateX(9px); } 23%, 36% { transform: none; } 39% { transform: translateX(9px); } 42% { transform: translateX(-9px); } 45%, 100% { transform: none; } }
@keyframes aster-hello { 0%, 58% { transform: none; } 62%, 70%, 78% { transform: translate(34px, -58px) rotate(-15deg) scale(1.35); } 66%, 74%, 82% { transform: translate(40px, -86px) rotate(35deg) scale(1.35); } 88%, 100% { transform: none; } }
@keyframes aster-watch { 0%, 8% { transform: none; } 14%, 23% { transform: translate(8px, -5px) scale(.74); } 29% { transform: none; } 36%, 45% { transform: translate(-8px, -5px) scale(.74); } 57%, 87% { transform: translate(0, -8px) scale(.74); } 95%, 100% { transform: none; } }
@media (prefers-reduced-motion: reduce) { .aster-launch .launch-gear > .peek { display: none; } .aster-launch .peek ~ .gear .gear-iris { animation: none; } }
.aster-launch .stage { width: min(48vw, 28em); margin-bottom: 0; overflow: visible; filter: drop-shadow(0 .2em .6em #000a); --aster-beat: .9s; --aster-high: 70px; }
.aster-launch .stage svg { overflow: visible; }
.aster-launch .rim { fill: none; stroke: #fff; stroke-width: 8; stroke-linecap: round; stroke-linejoin: round; animation: aster-dim .4s ease 1s forwards; }
.aster-launch .stage .gear-iris { fill: url(#aster-mix-pupil); stroke: #fff; stroke-width: 2.5; }
.aster-launch .stage-fill { fill: url(#aster-mix-bar); transition: width .25s linear; animation: aster-fade-in .3s ease 1s both; }
.aster-launch .pushed { fill: none; stroke: #fff; stroke-width: 6; stroke-linejoin: round; animation: aster-pushed 2.2s linear -.2s both; }
.aster-launch .ring { fill: #fff; transform-origin: 50px 50px; animation: aster-gear 3s linear infinite, aster-fade-in .2s ease 1.9s both; }
.aster-launch .stage.play-solo .ring, .aster-launch .stage.play-meet .ring { animation-delay: 0s, 1.9s; }
.aster-launch .play-solo .pupil-go { translate: 166px 20px; animation: aster-arrive 1.4s ease both; }
.aster-launch .play-meet .pupil-go { transform-origin: 400px 90px; animation: aster-pupil-way 10s ease-in-out both; }
.aster-launch .play-meet .station { transform-origin: 566px 110px; animation: aster-carried 10s ease-in-out both; }
.aster-launch .play-meet .friend { animation: aster-peek 10s ease-in-out both; }
.aster-launch .play-meet .friend { transform-origin: 99px 106px; }
.aster-launch .play-meet .crab-eyes { animation: aster-look 10s ease-in-out both; }
@keyframes aster-look { 0%, 31.2% { transform: none; } 33.6%, 36% { transform: translateX(-1.5px); } 38.4%, 40.8% { transform: translateX(1.5px); } 44.8%, 100% { transform: none; } }
/* Halfway over, the pupil looks from its friend to the place it left, and back, as the corner eye follows a mouse. */
.aster-launch .play-meet .is-pupil .gear-iris { transform-box: fill-box; transform-origin: center; animation: aster-glance 10s ease-in-out both; }
@keyframes aster-glance { 0%, 67% { transform: none; } 69%, 73% { transform: translate(-7px, 0) scale(.74, .86); } 75.5%, 80% { transform: translate(7px, 0) scale(.74, .86); } 82%, 84% { transform: translate(-7px, 0) scale(.74, .86); } 86%, 90% { transform: translate(7px, 1px) scale(.74, .7); } 92%, 100% { transform: none; } }
.aster-launch .play-meet .claw-1 { transform-box: fill-box; transform-origin: 0 100%; animation: aster-raise .25s ease-in-out 5.35s 4 alternate; }
.aster-launch .stage .crab-body, .aster-launch .stage .crab-leg, .aster-launch .stage .crab-claw { fill: #d97757; }
.aster-launch .stage .crab-eyes { fill: #14100f; }
.aster-launch .prop, .aster-launch .racket path { fill: none; stroke: #ffffffcc; stroke-width: 3; stroke-linecap: round; }
.aster-launch .racket ellipse { fill: #ffffff26; stroke: #fff; stroke-width: 3; }
.aster-launch .stage .friend .player { --aster-way: 1; transform-origin: 99px 106px; }
.aster-launch .stage .player.is-pupil { --aster-way: -1; transform-origin: 400px 104px; }
.aster-launch .stage.is-court .player { animation: aster-rally var(--aster-move, 2.5s) ease-in-out infinite; }
.aster-launch .stage.is-court .player.is-pupil { animation-name: aster-rally-back; }
.aster-launch .stage.play-pingpong { --aster-move: 1.25s; }
.aster-launch .stage.is-court { --aster-run: 30px; --aster-jump: 18px; }
.aster-launch .stage.play-volley, .aster-launch .stage.play-basketball { --aster-jump: 32px; }
.aster-launch .stage.play-badminton { --aster-run: 40px; --aster-jump: 28px; }
.aster-launch .stage.play-football { --aster-run: 60px; --aster-jump: 12px; }
.aster-launch .stage.play-pingpong { --aster-run: 12px; --aster-jump: 10px; }
.aster-launch .stage.play-cards { --aster-run: 5px; --aster-jump: 6px; }
.aster-launch .stage.is-court .racket { transform-box: fill-box; transform-origin: 50% 100%; animation: aster-swing var(--aster-move, 2.5s) ease-in-out infinite; }
.aster-launch .stage.is-court .friend .racket { animation-name: aster-swing-back; }
.aster-launch .stage.is-court .is-pupil .racket { animation-name: aster-swing-back; }
.aster-launch .stage:is(.is-court, .play-sumo, .play-armwrestle) .crab-leg { transform-box: fill-box; transform-origin: 50% 0; animation: aster-walk .16s ease-in-out infinite alternate; }
.aster-launch .stage:is(.is-court, .play-sumo, .play-armwrestle) .crab-leg.leg-1 { animation-delay: -.16s; }
.aster-launch .stage.is-court .crab-claw { transform-box: fill-box; transform-origin: 50% 100%; animation: aster-pump .45s ease-in-out infinite alternate; }
.aster-launch .stage.is-court .claw-0 { animation-delay: -.45s; }
.aster-launch .stage:is(.is-court, .play-sumo, .play-armwrestle) .crab-eyes { transform-box: fill-box; transform-origin: 50% 50%; animation: aster-blink 2.3s infinite; }
.aster-launch .play-armwrestle .friend { animation: aster-to-table-crab 5s ease-in-out both; }
.aster-launch .play-armwrestle .pupil-go { animation: aster-to-table-pupil 5s ease-in-out both; }
.aster-launch .play-armwrestle .friend .player { animation: aster-strain-crab 1.7s ease-in-out .6s 2; }
.aster-launch .play-armwrestle .player.is-pupil { animation: aster-strain-pupil 1.7s ease-in-out .6s 2; }
.aster-launch .arms { transform-origin: 268px 87px; animation: aster-arms 1.7s ease-in-out .6s 2, aster-fade-in .2s ease .5s both, aster-fade-out .25s ease 4.1s forwards; }
.aster-launch .arms path { fill: none; stroke-width: 8; stroke-linecap: round; }
.aster-launch .arms .arm-crab { stroke: #d97757; }
.aster-launch .arms .arm-pupil { stroke: var(--aster-accent, #35e0ff); }
.aster-launch .arms circle { fill: #fff; }
.aster-launch .play-sumo .friend { animation: aster-charge-crab 2.5s ease-in-out infinite; }
.aster-launch .play-sumo .pupil-go { transform-origin: 400px 90px; animation: aster-charge-pupil 2.5s ease-in-out infinite; }
.aster-launch .clash { fill: #ffd84a; stroke: #fff; stroke-width: 2; transform-origin: 270px 78px; opacity: 0; animation: aster-clash 2.5s infinite; }
@keyframes aster-rally { 0%, 50%, 100% { transform: none; } 8% { transform: scale(1.18, .8); } 24% { transform: translateY(calc(var(--aster-jump) * -1)); } 42% { transform: scale(1.12, .86); } 64% { transform: translateX(calc(var(--aster-way) * var(--aster-run) * -1)) rotate(calc(var(--aster-way) * -9deg)); } 82% { transform: translate(calc(var(--aster-way) * var(--aster-run) * .4), -9px) rotate(calc(var(--aster-way) * 9deg)); } }
@keyframes aster-rally-back { 0%, 50%, 100% { transform: none; } 14% { transform: translateX(calc(var(--aster-way) * var(--aster-run) * -1)) rotate(calc(var(--aster-way) * -9deg)); } 32% { transform: translate(calc(var(--aster-way) * var(--aster-run) * .4), -9px) rotate(calc(var(--aster-way) * 9deg)); } 58% { transform: scale(1.18, .8); } 74% { transform: translateY(calc(var(--aster-jump) * -1)); } 92% { transform: scale(1.12, .86); } }
@keyframes aster-swing { 0%, 50%, 100% { transform: rotate(0); } 12% { transform: rotate(-90deg); } 30% { transform: rotate(55deg); } 66% { transform: rotate(-60deg); } 82% { transform: rotate(40deg); } }
@keyframes aster-swing-back { 0%, 50%, 100% { transform: rotate(0); } 16% { transform: rotate(60deg); } 32% { transform: rotate(-40deg); } 62% { transform: rotate(90deg); } 80% { transform: rotate(-55deg); } }
@keyframes aster-walk { from { transform: rotate(-24deg); } to { transform: rotate(24deg); } }
@keyframes aster-pump { from { transform: translateY(6px) rotate(-8deg); } to { transform: translateY(-14px) rotate(10deg); } }
@keyframes aster-blink { 0%, 90%, 100% { transform: none; } 94% { transform: scaleY(.1); } }
@keyframes aster-to-table-crab { 0% { transform: none; } 6% { transform: translate(45px, -14px); } 12%, 84% { transform: translate(90px, 0); } 92% { transform: translate(45px, -14px); } 100% { transform: none; } }
@keyframes aster-to-table-pupil { 0% { transform: none; } 6% { transform: translate(-46px, -18px); } 12%, 84% { transform: translate(-94px, 0); } 92% { transform: translate(-46px, -18px); } 100% { transform: none; } }
@keyframes aster-arms { 0%, 100% { transform: skewX(0); } 25% { transform: skewX(-38deg); } 45% { transform: skewX(-34deg); } 70% { transform: skewX(40deg); } 85% { transform: skewX(36deg); } }
@keyframes aster-strain-crab { 0%, 100% { transform: none; } 25%, 45% { transform: rotate(12deg) scale(1.05, .95); } 70%, 85% { transform: rotate(-10deg) translateY(-6px); } }
@keyframes aster-strain-pupil { 0%, 100% { transform: none; } 25%, 45% { transform: translate(6px, -8px) scale(.85, 1.15); } 70%, 85% { transform: translate(-8px, 0) scale(1.25, .8); } }
@keyframes aster-charge-crab { 0%, 100% { transform: none; } 28% { transform: translate(125px, 0); } 42% { transform: translate(64px, -30px) rotate(-18deg); } 56% { transform: translate(128px, 0); } 68% { transform: translate(122px, 0) scale(1); } 82% { transform: translate(50px, 0) rotate(8deg); } }
@keyframes aster-charge-pupil { 0%, 100% { transform: none; } 28% { transform: translate(-118px, 0) scale(.7, 1.3); } 42% { transform: translate(-56px, -26px); } 56% { transform: translate(-116px, 0) scale(.7, 1.3); } 70% { transform: translate(-206px, -74px) rotate(-180deg); } 84% { transform: translate(-70px, 0) scale(1.3, .75); } }
@keyframes aster-clash { 0%, 24%, 36%, 52%, 66%, 100% { opacity: 0; transform: scale(.3); } 29%, 57% { opacity: 1; transform: scale(1.2) rotate(20deg); } }
.aster-launch .fan rect, .aster-launch .dealt { fill: #fff; stroke: #d97757; stroke-width: 2; }
.aster-launch .stage .prop { animation: aster-drop .45s cubic-bezier(.3, 1.4, .5, 1) both; }
.aster-launch .stage :is(.ball, .racket path, .racket ellipse, .fan, .dealt rect) { animation: aster-fade-in .4s ease both; }
@keyframes aster-drop { from { opacity: 0; transform: translateY(-46px); } }
.aster-launch .ball { fill: #fff; }
.aster-launch .play-pingpong .ball { fill: #ffb020; }
.aster-launch .play-basketball .ball { fill: #f07a28; }
.aster-launch .play-badminton { --aster-beat: 1.1s; --aster-high: 84px; }
.aster-launch .play-football { --aster-beat: .8s; --aster-high: 8px; }
.aster-launch .play-basketball { --aster-beat: 1s; --aster-high: 92px; }
.aster-launch .play-pingpong { --aster-beat: .45s; --aster-high: 30px; }
.aster-launch .play-football .ball-x { translate: 0 15px; }
.aster-launch .ball-x { animation: aster-ball-x var(--aster-beat) linear infinite alternate; }
.aster-launch .ball-y { animation: aster-ball-y var(--aster-beat) infinite; }
.aster-launch .stage.play-meet .player, .aster-launch .stage.play-solo .player { animation: none; }
.aster-launch .dealt { transform-box: fill-box; transform-origin: center; animation: aster-deal calc(var(--aster-beat) * 2) ease-in-out infinite; }
.aster-launch .play-bye .stage-bar { animation: aster-fade-out .4s ease 1.5s both; }
.aster-launch .stage.play-bye .station { transform-origin: 566px 110px; animation: aster-leave 2.8s ease-in-out both; }
.aster-launch .stage.play-bye :is(.prop, .ball, .racket path, .racket ellipse, .fan, .dealt, .arms, .clash) { animation: aster-fade-out .45s ease both; }
.aster-launch .launch-gear > .is-leaving { animation: aster-fade-out .7s ease .2s both; pointer-events: none; }
.aster-launch .launch-gear > .launch-later { position: absolute; bottom: 0; animation: aster-fade-in .4s ease 2.8s both; }
.aster-launch .stage.play-bye .player.is-pupil { transform-origin: 400px 90px; animation: aster-home-again 2.8s ease-in-out both; }
.aster-launch .burst { fill: none; stroke: var(--aster-accent, #35e0ff); stroke-width: 3; transform-origin: 300px 76px; opacity: 0; animation: aster-burst .6s ease-out 2.2s forwards; }
.aster-launch .bye-wave .friend .player, .aster-launch .bye-sad .friend .player { animation: none; }
.aster-launch .bye-wave .friend { transform-origin: 99px 106px; animation: aster-goodbye .4s ease-in-out .4s 4 alternate; }
.aster-launch .bye-wave .claw-1 { transform-box: fill-box; transform-origin: 0 100%; animation: aster-raise .3s ease-in-out .2s 12 alternate both; }
.aster-launch .bye-sad .friend { transform-origin: 99px 106px; animation: aster-droop .9s ease-in .6s both; }
.aster-launch .bye-sad .crab-eyes { transform-box: fill-box; transform-origin: 50% 100%; animation: aster-lids .6s ease-in .7s both; }
.aster-launch .tear { fill: #7fd0ff; stroke: #fff; stroke-width: 1.5; transform-box: fill-box; transform-origin: 50% 0; opacity: 0; animation: aster-tear .9s ease-in 1.3s 2 both; }
.aster-launch .stage.bye-follow .friend .player { transform-origin: 99px 84px; animation: aster-follow 2.6s ease-in-out both; }
@media (prefers-reduced-motion: reduce) { .aster-launch .stage * { animation: none !important; } .aster-launch .burst, .aster-launch .pushed { display: none; } }
@keyframes aster-dim { to { stroke: #ffffff40; } }
/* The friend waves, then jumps after the pupil into the burst. */
.aster-launch .stage:is(.bye-wave, .bye-sad) .leap { transform-origin: 99px 106px; animation: aster-leap 1s ease-in 2s forwards; }
/* The cover rushes up and goes dark as the burst opens, into the game's own first black. */
.aster-launch:has(.stage[class*="bye-"]) .launch-art { animation: aster-into-game 1s ease-in 2.4s forwards; }
.aster-launch:has(.stage[class*="bye-"]) .launch-logo { animation: aster-past-logo .8s ease-in 2.4s forwards; }
@media (prefers-reduced-motion: reduce) { .aster-launch .launch-art, .aster-launch .launch-logo { scale: 1 !important; } }
@keyframes aster-into-game { to { scale: 1.6; filter: brightness(0); } }
@keyframes aster-past-logo { to { scale: 2.6; filter: opacity(0); } }
@keyframes aster-leap { 0% { transform: none; } 22% { transform: scale(1.22, .72); } 55% { transform: translate(100px, -78px) rotate(190deg) scale(.9, 1.1); opacity: 1; } 100% { transform: translate(201px, -9px) rotate(540deg) scale(.08); opacity: 0; } }
@keyframes aster-fade-out { to { opacity: 0; } }
@keyframes aster-arrive { from { translate: -100px 49px; } }
@keyframes aster-pushed { 0%, 63% { opacity: 0; } 64%, 95% { opacity: 1; } 100% { opacity: 0; } }
@keyframes aster-carried { 0%, 60% { transform: none; } 61.2% { transform: translate(-16px, -44px); } 62.4% { transform: translate(-26px, -34px); } 67%, 93.2% { transform: translate(-166px, -34px) rotate(0); } 96.4% { transform: translate(0, -34px) rotate(360deg); } 97.6% { transform: translate(0, 0) rotate(360deg); } 98.8% { transform: translate(0, -6px) rotate(360deg); } 100% { transform: translate(0, 0) rotate(360deg); } }
@keyframes aster-pupil-way { 0% { transform: translate(-100px, 49px); } 4.48%, 5.52% { transform: translate(70px, 20px); } 6.72% { transform: translate(50px, 20px) scale(1.3, .75); } 7.76% { transform: translate(134px, 20px) scale(.7, 1.35); } 9.04% { transform: translate(120px, 20px); } 11.2% { transform: translate(166px, 20px); } 12.8% { transform: translate(166px, 24px) scale(1.4, .7); } 14.4% { transform: translate(166px, 18px) scale(.8, 1.25); } 16% { transform: translate(166px, 20px) scale(1.3, .75); } 18.4%, 60% { transform: translate(166px, 20px); } 61.2% { transform: translate(150px, -24px); } 62.4% { transform: translate(140px, -14px); } 67%, 92.4% { transform: translate(0, -14px); } 93.2% { transform: translate(-12px, -12px) scale(.75, 1.2); } 94% { transform: translate(14px, -14px) scale(1.35, .75); } 95.6% { transform: translate(0, -14px); } 100% { transform: none; } }
@keyframes aster-peek { 0%, 25.6% { transform: translate(0, 90px); opacity: 0; } 28.8%, 31.2% { transform: translate(0, 24px); opacity: 1; } 33.6%, 36% { transform: translate(-14px, 24px) rotate(-7deg); } 38.4%, 40.8% { transform: translate(16px, 24px) rotate(7deg); } 42.8% { transform: translate(0, 60px); } 44.8% { transform: translate(0, 22px); } 46.4% { transform: translate(0, 32px) scale(1.1, .85); } 49.2% { transform: translate(0, -40px) scale(.92, 1.12); } 51.6% { transform: translate(0, 2px) scale(1.18, .8); } 53.2%, 100% { transform: none; opacity: 1; } }
@keyframes aster-ball-x { to { transform: translateX(208px); } }
@keyframes aster-ball-y { 0%, 100% { transform: none; animation-timing-function: ease-out; } 50% { transform: translateY(calc(var(--aster-high) * -1)); animation-timing-function: ease-in; } }
@keyframes aster-deal { 0%, 12% { transform: none; } 50%, 62% { transform: translate(174px, 0) rotate(360deg); } 100% { transform: none; } }
@keyframes aster-leave { 0% { transform: none; } 10% { transform: translate(0, -24px); } 36% { transform: translate(-166px, -20px) rotate(-720deg); } 40% { transform: translate(-166px, -20px) rotate(-720deg) scale(1.15); } 47% { transform: translate(-138px, -20px) rotate(-640deg); } 53% { transform: translate(-180px, -20px) rotate(-760deg); } 58% { transform: translate(-150px, -20px) rotate(-690deg); } 74% { transform: translate(-266px, -34px) rotate(-1080deg) scale(1.3); } 86% { transform: translate(-266px, -34px) rotate(-1800deg) scale(1.7); opacity: 1; } 100% { transform: translate(-266px, -34px) rotate(-2520deg) scale(3); opacity: 0; } }
@keyframes aster-home-again { 0% { transform: none; } 8% { transform: translate(0, -18px) scale(.8, 1.2); } 16%, 35% { transform: none; } 40% { transform: scale(1.4, .65); } 47% { transform: translate(28px, 0) scale(1.35, .8); } 53% { transform: translate(-14px, 0) scale(.8, 1.15); } 58% { transform: translate(16px, 0) scale(1.25, .85); } 74% { transform: translate(-100px, -14px) scale(1.3); } 86% { transform: translate(-100px, -14px) scale(1.7); opacity: 1; } 100% { transform: translate(-100px, -14px) scale(3); opacity: 0; } }
@keyframes aster-burst { 0% { transform: scale(.6); opacity: 1; } 100% { transform: scale(5); opacity: 0; } }
@keyframes aster-goodbye { from { transform: rotate(-9deg); } to { transform: translateY(-16px) rotate(9deg); } }
@keyframes aster-raise { from { transform: translate(34px, -58px) rotate(-15deg) scale(1.35); } to { transform: translate(40px, -86px) rotate(35deg) scale(1.35); } }
@keyframes aster-droop { to { transform: scale(1.08, .72); } }
@keyframes aster-lids { to { transform: scaleY(.35); } }
@keyframes aster-tear { 0% { opacity: 1; transform: scale(1.4); } 100% { opacity: 0; transform: translateY(18px) scale(1.4); } }
@keyframes aster-follow { 0%, 25% { transform: none; } 35% { transform: translateY(-18px); } 48% { transform: translate(90px, 0); } 60% { transform: translate(160px, -14px); } 76% { transform: translate(200px, -8px) scale(.9); opacity: 1; } 100% { transform: translate(201px, -8px) scale(.1) rotate(360deg); opacity: 0; } }
@keyframes aster-gear { to { transform: rotate(360deg); } }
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
.aster-home .bg-layer.is-ready { animation: none; }
.aster-home.is-downloads .eye-button { transform: scale(1.12); }
`;
