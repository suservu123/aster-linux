// CSS: the eye.
// Class names used here are set in: ../../animation/Eye.tsx
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { rem, round, txt } from "../../core/unit.ts";

export const eyeCss = `.aster-home:not(:has(.eye.is-asleep)) .corner-battery.is-dim svg { opacity: .25; }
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
.aster-home.is-library .eye-button { transform: scale(.75); }
.aster-home.is-page .eye-button { transform: scale(.65); }
@keyframes aster-eye-in { from { opacity: 0; transform: scale(.3) rotate(-120deg); } }
.aster-home .corner-button::before { content: ""; position: absolute; inset: ${rem(-0.7)}; border-radius: ${round(3)}; opacity: 0; transform: scale(.7); transition: opacity var(--aster-t-focus) ease, transform var(--aster-t-focus) var(--aster-rail); box-shadow: 0 0 0 ${rem(0.2)} var(--aster-accent), 0 0 ${rem(1.1)} color-mix(in oklab, var(--aster-accent) 30%, transparent); }
.aster-home .corner-button.is-focused::before { opacity: 1; transform: none; }
.aster-home .corner-button .btn-tip { left: 50%; top: calc(100% + var(--aster-r) * .9); transform: translateX(-50%); padding: ${rem(0.3)} ${rem(0.8)}; border-radius: ${rem(0.8)}; background: rgb(var(--aster-base) / .92); pointer-events: none; }
.aster-home .corner:has(.corner-places .btn-tip) > .corner-button .btn-tip { display: none; }
.aster-home .corner-quick .btn-tip { left: auto; right: 0; transform: none; }
.aster-home .eye-face { display: block; width: 100%; height: 100%; overflow: visible; }
.aster-home .eye-lid { transform-origin: 50px 50px; }
.aster-home .eye-lid path { d: path("M50 0C77.6 0 100 22.4 100 50S77.600 100 50 100V82.500C68 82.500 82.500 68 82.500 50S68 17.500 50 17.500Z"); transition: d .15s ease-out, opacity .5s ease; }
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
.aster-home .eye[style*="--aster-iris-3"] { --aster-iris-keep: 78%; }
.aster-home .iris { stop-color: color-mix(in srgb, var(--aster-iris, #8ea4ff) 86%, #000); }
.aster-home .iris-light { stop-color: var(--aster-iris-2, color-mix(in srgb, var(--aster-iris, #8ea4ff) 72%, #fff)); }
.aster-home .iris-dark { stop-color: color-mix(in srgb, var(--aster-iris-3, var(--aster-iris, #8ea4ff)) var(--aster-iris-keep, 48%), #000); }
.aster-home :is(.iris, .iris-light, .iris-dark) { transition: stop-color .7s ease-in-out; }
.aster-home .eye-ring { stroke: url(#aster-lid); }
.aster-home .eye-track { opacity: .25; }
.aster-home .eye-ring { transform-origin: 50px 50px; transform: rotate(-90deg); transition: stroke-dasharray 1s linear, stroke .3s ease; }
.aster-home .is-loading.is-paused .eye-ring { stroke: var(--aster-accent); }
.aster-home .eye-pause { opacity: 0; transition: opacity .3s ease; fill: rgb(var(--aster-base) / .62); stroke: #fff; stroke-width: 9; stroke-linecap: round; }
.aster-home .eye-pause circle { stroke: none; }
.aster-home .is-paused .eye-pause { opacity: 1; }
.aster-home .eye-lid { transform: var(--aster-lead, none); transition: transform .34s cubic-bezier(.3, 1.3, .5, 1) .05s; }
.aster-home .is-drowsy .eye-lid { transform: rotate(-96deg); transition-duration: 1.6s; transition-timing-function: ease-in-out; }
.aster-home .eye.is-drowsy mask .eye-dot { r: 0; }
.aster-home .eye.is-drowsy .eye-dot { transform: translate(0, 7px) !important; transition-duration: 1.6s; }
.aster-home .eye.is-drowsy .eye-lid path { d: path("M50 0C77.6 0 100 22.4 100 50S77.6 100 50 100V82.5C52.8 82.5 55 68 55 50S52.8 17.5 50 17.5Z"); transition: d 1.6s ease-in-out, opacity .5s ease; }
.aster-home .is-asleep .eye-lid { transform: rotate(-28deg); }
.aster-home .eye.is-asleep .eye-lid path { d: path("M50 0C77.6 0 100 22.4 100 50S77.6 100 50 100V100C66 90 74 71 74 50S66 10 50 0Z"); }
.aster-home .eye-mark > .eye-dot { transition: transform .2s cubic-bezier(.3, 1.35, .5, 1), opacity .8s ease; }
.aster-home .is-asleep .eye-mark > .eye-dot { opacity: 0; }
.aster-home .eye-over { opacity: 0; }
.aster-home .eye.is-held:not(.is-field) { animation: aster-eye-breathe 3.6s ease-in-out infinite; }
.aster-home .is-asleep .eye-face { animation: aster-eye-breathe 4.5s ease-in-out infinite; }
`;
