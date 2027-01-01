// In Steam's own menu: an eye peeks out beside it and follows the selection; while Power is lit the crab gloats.
// Plain DOM, because the menu lives in Steam's document, not in ours.
//
// Used by: ../theme.ts

const ID = "aster-menu-friends";
const CRAB = `<svg viewBox="0 0 270 150">${[60, 90, 165, 195]
  .map((x) => `<rect x="${x}" y="112" width="15" height="38"/>`)
  .join("")}<rect x="45" y="0" width="180" height="120"/>
<g class="open" fill="#14100f"><rect x="80" y="30" width="16" height="28"/><rect x="174" y="30" width="16" height="28"/></g>
<path class="happy" fill="none" stroke="#14100f" stroke-width="11" stroke-linejoin="round" stroke-linecap="round" d="M72 54 L88 34 L104 54 M166 54 L182 34 L198 54"/>
<g class="hand paw-0"><path fill="#ee9574" d="M84 68h48v12h-16v10h16v18H84z"/></g><g class="hand paw-1"><path fill="#ee9574" d="M186 68h-48v12h16v10h-16v18h48z"/></g></svg>`;

// The same ring half and pupil as the eye in Home's corner.
const EYE = `<svg viewBox="0 0 100 100"><path class="eye-lid" d="M50 0C77.6 0 100 22.4 100 50S77.6 100 50 100V82.5C68 82.5 82.5 68 82.5 50S68 17.5 50 17.5Z"/><g class="eye-look"><g class="eye-pupil"><circle cx="50" cy="50" r="25"/><circle cx="43.5" cy="42" r="5" fill="#fff" opacity=".92"/><path class="eye-well" d="M28 59Q50 69 72 59Q68 76 50 76T28 59Z"/><circle class="eye-glint" cx="58" cy="58" r="3.4" fill="#fff"/></g></g><path class="eye-drop drop-0" d="M38 66C46 77 50 83 50 89A12 12 0 1 1 26 89C26 83 30 77 38 66Z"/><path class="eye-drop drop-1" d="M38 66C46 77 50 83 50 89A12 12 0 1 1 26 89C26 83 30 77 38 66Z"/><path class="eye-drop drop-2" d="M38 66C46 77 50 83 50 89A12 12 0 1 1 26 89C26 83 30 77 38 66Z"/></svg>`;

const CSS = `
#${ID} { position: fixed; inset: 0; z-index: 7500; pointer-events: none; }
#${ID} > span { position: absolute; overflow: hidden; width: 5em; height: 5em; font-size: 14px; visibility: hidden; transition: visibility 0s .35s; }
#${ID} > span > i { display: block; width: 100%; height: 100%; transform: translateX(-105%); transition: transform .35s cubic-bezier(.3, 1.4, .5, 1); }
#${ID} > span.is-out { visibility: visible; transition: none; }
#${ID} > span.is-out > i { transform: translateX(-10%) rotate(12deg); }
#${ID} > .crab-peek { width: 7em; height: 5em; }
#${ID} > .crab-peek.is-out > i { transform: translateX(-24%) rotate(12deg); }
#${ID} .eye-peek svg { fill: none; filter: drop-shadow(0 .2em .6em #000c); }
#${ID} .eye-lid { fill: #fff; transform-origin: 50px 50px; transition: transform .3s cubic-bezier(.3, 1.4, .5, 1); }
#${ID} .eye-look { transition: transform .26s cubic-bezier(.3, 1.8, .5, 1); }
#${ID} .eye-pupil { fill: var(--iris, var(--aster-m-accent, #e8a25c)); transform-origin: 50px 50px; animation: aster-menu-blink 4.6s infinite; }
#${ID} svg { width: 100%; height: 100%; overflow: visible; }
#${ID} .crab-peek svg { fill: #d97757; filter: drop-shadow(0 .15em .4em #000a); }
#${ID} .hand { transform-box: fill-box; filter: drop-shadow(0 5px 0 #0003); }
#${ID} .happy { opacity: 0; }
/* One five second turn: pops out, looks at your choice, looks up at the eye, and only then giggles. */
#${ID} .is-out :is(svg, .open, .happy, .hand) { animation: 5s .35s infinite both; }
#${ID} .is-out svg { animation-name: aster-menu-act; }
#${ID} .is-out .open { animation-name: aster-menu-look; }
#${ID} .is-out .happy { animation-name: aster-menu-smirk; }
#${ID} .is-out .hand { animation-name: aster-menu-raise; }
#${ID} > .eye-peek { height: 9em; }
#${ID} > .eye-peek svg { height: 5em; }
#${ID} .eye-well { fill: #a9dcff; opacity: 0; }
#${ID} .eye-glint { opacity: 0; }
#${ID} .eye-drop { fill: #9fd8ff; stroke: #fff; stroke-width: 2.5; opacity: 0; }
/* Sad: the pupil brims and trembles a little, then one tear rolls down. */
#${ID} .is-sad .eye-well { animation: aster-menu-well 1.1s ease-out forwards; }
#${ID} .is-sad .eye-glint { animation: aster-menu-glint .5s ease-in-out infinite alternate; }
#${ID} .is-sad .eye-pupil { transform-box: view-box; animation: aster-menu-brim .8s ease-in-out infinite alternate; }
#${ID} .is-sad .eye-drop { animation: aster-menu-roll 2.6s ease-in .9s infinite both; }
/* One after another, from different places along the lid. */
#${ID} .is-sad .drop-1 { animation-delay: 1.75s; translate: 22px -2px; scale: .82; transform-origin: 50px 80px; }
#${ID} .is-sad .drop-2 { animation-delay: 2.6s; translate: 5px 2px; scale: .9; }
@keyframes aster-menu-brim { from { transform: translate(-.6px, 2px) scale(1.18, 1.16); } to { transform: translate(.6px, 2.5px) scale(1.15, 1.2); } }
@keyframes aster-menu-well { from { opacity: 0; transform: translateY(10px); } to { opacity: .9; transform: translateY(-2px); } }
@keyframes aster-menu-roll { 0% { opacity: 0; transform: translateY(-10px) scale(.25); transform-origin: 38px 78px; } 35% { opacity: 1; transform: none; } 80% { opacity: 1; transform: translateY(38px); } 100% { opacity: 0; transform: translateY(56px); } }
@keyframes aster-menu-glint { from { opacity: .4; } to { opacity: 1; } }
@keyframes aster-menu-blink { 0%, 93%, 100% { transform: none; } 96% { transform: scaleY(.08); } }
#${ID} .paw-0 { --aster-side: -66px; }
#${ID} .paw-1 { --aster-side: 66px; }
@keyframes aster-menu-act { 0%, 8% { transform: none; } 16%, 34% { transform: translate(-6%, 3%) rotate(-9deg); } 44%, 58% { transform: translate(0, -9%) rotate(3deg); } 64% { transform: none; } 70%, 78%, 86%, 94% { transform: translateY(-8%) rotate(-5deg); } 74%, 82%, 90% { transform: translateY(1%) rotate(1deg); } 100% { transform: none; } }
@keyframes aster-menu-look { 0%, 8% { opacity: 1; transform: none; } 16%, 34% { opacity: 1; transform: translate(-36px, 8px); } 44%, 60% { opacity: 1; transform: translate(8px, -26px); } 64%, 97% { opacity: 0; } 100% { opacity: 1; transform: none; } }
@keyframes aster-menu-smirk { 0%, 61% { opacity: 0; } 64%, 97% { opacity: 1; } 100% { opacity: 0; } }
@keyframes aster-menu-raise { 0%, 60% { opacity: 0; transform: translateX(var(--aster-side)); } 67%, 72%, 80%, 88% { opacity: 1; transform: none; } 76%, 84%, 92% { opacity: 1; transform: translateY(-7px); } 97% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translateX(var(--aster-side)); } }
@media (prefers-reduced-motion: reduce) { #${ID} * { animation: none !important; transition: none !important; } }
`;

/** Returns how to take them away again. */
export function menuFriends(container: HTMLElement, isOpen: () => boolean, colour: () => string): () => void {
  const doc = container.ownerDocument,
    view = doc.defaultView as (Window & typeof globalThis) | null;
  if (!view?.MutationObserver) return () => {};
  doc.getElementById(ID)?.remove();
  const root = doc.createElement("div");
  root.id = ID;
  root.setAttribute("aria-hidden", "true");
  root.innerHTML = `<style>${CSS}</style><span class="eye-peek"><i>${EYE}</i></span><span class="crab-peek"><i>${CRAB}</i></span>`;
  doc.body.append(root);
  const eye = root.querySelector<HTMLElement>(".eye-peek")!,
    crab = root.querySelector<HTMLElement>(".crab-peek")!,
    pupil = root.querySelector<SVGElement>(".eye-look")!,
    ball = root.querySelector<SVGElement>(".eye-pupil")!,
    lid = root.querySelector<SVGElement>(".eye-lid")!;
  // Lit by the controller, or under the mouse; the mouse wins while it is on an entry.
  let pointed: HTMLElement | null = null;
  const look = () => {
    const lit = container.querySelector<HTMLElement>(".gpfocus[role=menuitem], .gpfocus [role=menuitem]"),
      item = isOpen() ? (pointed?.isConnected ? pointed : lit) : null,
      menu = item?.closest<HTMLElement>("[role=menu]") ?? container,
      items = menu.querySelectorAll("[role=menuitem]"),
      // Power is the last entry of Steam's menu, whatever the language.
      power = !!item && items[items.length - 1] === item;
    eye.classList.toggle("is-out", !!item);
    crab.classList.toggle("is-out", power);
    // The crab laughs at the thought of being switched off; the eye does not.
    eye.classList.toggle("is-sad", power);
    if (!item) return;
    const side = menu.getBoundingClientRect(),
      row = item.getBoundingClientRect();
    eye.style.left = crab.style.left = `${side.right}px`;
    eye.style.top = `${side.top + 12}px`;
    crab.style.top = `${Math.min(row.top, view.innerHeight - 90)}px`;
    // From the first entry (0) to the last (1): the pupil glances down while the ring half rides up out of its way.
    const way = [...items].indexOf(item) / Math.max(items.length - 1, 1),
      to = `translate(-14px, ${Math.round(way * 36 - 16)}px)`;
    if (pupil.style.transform !== to) {
      pupil.style.transform = to;
      // A glance squashes it for a moment, as a real eye's jump does.
      ball.animate?.([{ scale: "1" }, { scale: "1.22 .8" }, { scale: ".94 1.08" }, { scale: "1" }], 300);
    }
    // (The whole eye is tilted 12 degrees; the ring half starts level.)
    lid.style.transform = `rotate(${Math.round(-12 - way * 45)}deg)`;
    root.style.setProperty("--iris", colour());
  };
  const point = (event: Event) => {
    pointed = (event.target as Element).closest<HTMLElement>("[role=menuitem]");
    look();
  };
  const leave = () => {
    pointed = null;
    look();
  };
  container.addEventListener("mouseover", point);
  container.addEventListener("mouseleave", leave);
  const watch = new view.MutationObserver(look);
  watch.observe(container, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  look();
  return () => {
    watch.disconnect();
    container.removeEventListener("mouseover", point);
    container.removeEventListener("mouseleave", leave);
    root.remove();
  };
}
