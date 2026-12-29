import { useEffect, useState, type RefObject } from "react";

/** Scrolls until the focused thing and the open tabs can be seen. */
export function keepInSight(root: HTMLElement | null) {
  root?.querySelectorAll<HTMLElement>("[role=tab][aria-selected=true], .is-focused").forEach((one) => reveal(one, root));
}
function reveal(chosen: HTMLElement, root: HTMLElement) {
  for (let box = chosen.parentElement; box && box !== root; box = box.parentElement) {
    const style = getComputedStyle(box), a = box.getBoundingClientRect(), b = chosen.getBoundingClientRect(), room = 12, kept = parseFloat(style.scrollPaddingRight) || room;
    if (/auto|scroll/.test(style.overflowY) && box.scrollHeight > box.clientHeight + 1) box.scrollTop += Math.min(0, b.top - a.top - room) || Math.max(0, b.bottom - a.bottom + room);
    if (/auto|scroll/.test(style.overflowX) && box.scrollWidth > box.clientWidth + 1) box.scrollLeft += Math.min(0, b.left - a.left - room) || Math.max(0, b.right - a.right + kept);
  }
}

/** One step through what does not fit into `box`; false when there is nothing more that way. */
export function slide(box: Element | null | undefined, down: number): boolean {
  let moved = false;
  for (const one of box ? [box, ...box.querySelectorAll("*")] : []) {
    const room = down > 0 ? one.scrollHeight - one.clientHeight - one.scrollTop : one.scrollTop;
    if (room > 2 && /auto|scroll/.test(getComputedStyle(one).overflowY)) { one.scrollBy({ top: down * Math.max(40, one.clientHeight * 0.6), behavior: "smooth" }); moved = true; }
  }
  return moved;
}

/** Follows the window: the arrangement is the style sheet's, and React hears only when what `of` makes of its size in units changes, as the count of covers in a row. */
export function useFit<T extends number | boolean>(root: RefObject<HTMLElement | null>, of: (wide: number, high: number) => T, first: T): T {
  const [found, setFound] = useState(first);
  useEffect(() => {
    const el = root.current!, win = el.ownerDocument.defaultView as any;
    let frame = 0;
    const watch = new win.ResizeObserver(() => {
      frame ||= win.requestAnimationFrame(() => {
        frame = 0;
        const unit = parseFloat(win.getComputedStyle(el).fontSize);
        setFound(of(el.clientWidth / unit, el.clientHeight / unit));
        keepInSight(el);
      });
    });
    watch.observe(el);
    return () => { watch.disconnect(); win.cancelAnimationFrame(frame); };
  }, []);
  useEffect(() => keepInSight(root.current));
  return found;
}
