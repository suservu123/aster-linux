// The Steam Deck's mark as an eye: its dot looks where the stick, the mouse or the selection goes. The mark is Valve's.
import { useEffect, useRef } from "react";

let watcher: ((x: number, y: number) => void) | null = null;
/** Turns the eye; -1 to 1 each way, down and right positive. */
export const lookAt = (x: number, y: number) => watcher?.(x, y);

const DEAD = 0.18;
const REACH = 14;

export function Eye() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const eye = root.current!, doc = eye.ownerDocument, win = doc.defaultView!;
    let last = performance.now(), shown = "";
    const look = watcher = (x, y) => {
      last = performance.now();
      const far = Math.max(1, Math.hypot(x, y));
      const to = `translate(${Math.round((x / far) * REACH)}px, ${Math.round((y / far) * REACH)}px)`;
      if (to === shown) return;
      shown = to;
      eye.querySelectorAll<SVGElement>(".eye-dot").forEach((dot) => { dot.style.transform = to; });
    };
    const onMouse = (event: PointerEvent) => {
      const box = eye.getBoundingClientRect(), near = win.innerWidth * 0.12;
      look((event.clientX - box.x - box.width / 2) / near, (event.clientY - box.y - box.height / 2) / near);
    };
    doc.addEventListener("pointermove", onMouse);

    let moved = false;
    const sticks = (globalThis as any).SteamClient?.Input?.RegisterForControllerStateChanges?.((changes: any[]) => {
      for (const { sLeftStickX = 0, sLeftStickY = 0, sRightStickX = 0, sRightStickY = 0 } of changes) {
        const [x, y] = [[sRightStickX, sRightStickY], [sLeftStickX, sLeftStickY]].map(([a, b]) => [a / 32767, -b / 32767]).find(([a, b]) => Math.hypot(a, b) > DEAD) ?? [0, 0];
        // Let go, it looks ahead again; a stick at rest does not hold it there.
        if (x || y || moved) look(x, y);
        moved = !!(x || y);
      }
    });

    let timer: ReturnType<typeof setTimeout>;
    const idle = () => {
      eye.classList.add("is-blinking");
      setTimeout(() => eye.classList.remove("is-blinking"), 120);
      if (performance.now() - last > 3500) look((Math.random() - 0.5) * 1.6, Math.random() - 0.5);
      timer = setTimeout(idle, 2500 + Math.random() * 3500);
    };
    timer = setTimeout(idle, 1500);

    // Beside whatever Steam shows in its corner, which changes with controllers, downloads and the search box.
    const place = () => {
      const boxes = [...doc.querySelectorAll("#header svg, #header img, #header input")].map((part) => part.getBoundingClientRect()).filter((box) => box.width && box.left > win.innerWidth * 0.3);
      eye.style.right = `${boxes.length ? win.innerWidth - Math.min(...boxes.map((box) => box.left)) + 28 : 48}px`;
      if (boxes.length) eye.style.top = `${boxes[0].top + boxes[0].height / 2}px`;
    };
    place();
    const placing = setInterval(place, 1000);
    return () => {
      watcher = null;
      doc.removeEventListener("pointermove", onMouse);
      sticks?.unregister?.();
      clearTimeout(timer);
      clearInterval(placing);
    };
  }, []);
  return (
    <div ref={root} className="eye" aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <mask id="aster-eye"><rect width="100" height="100" fill="#fff" /><circle className="eye-dot" cx="50" cy="50" r="32.5" fill="#000" /></mask>
        <path d="M50 0a50 50 0 0 1 0 100v-17.5a32.5 32.5 0 0 0 0-65z" fill="#fff" mask="url(#aster-eye)" />
        <circle className="eye-dot" cx="50" cy="50" r="25" fill="#7d95f4" />
      </svg>
    </div>
  );
}
