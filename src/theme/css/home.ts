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
.aster-home .bg-layer.is-ready { animation: none; }
.aster-home.is-downloads .eye-button { transform: scale(1.12); }
`;
