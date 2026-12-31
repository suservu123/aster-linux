// Animates moving between the shelf and a game page.
//
// Used by: ./useHomeState.ts

import { useLayoutEffect, useRef, type RefObject } from "react";

export function usePageMove(root: RefObject<HTMLDivElement | null>, page: boolean): () => void {
  const parts = () => [
    ...root.current!.querySelectorAll<HTMLElement>(
      ".hero-layer:not(.is-leaving) :is(.hero-eyebrow, .hero-logo, .hero-name, .hero-stats)",
    ),
  ];
  const before = useRef(new Map<HTMLElement, DOMRect>());
  useLayoutEffect(() => {
    for (const part of parts()) {
      const old = before.current.get(part),
        now = part.getBoundingClientRect();
      if (!old || !now.width || !now.height) continue;
      const scale = part.matches(".hero-logo") ? old.height / now.height : 1;
      part.animate(
        [
          {
            transformOrigin: "0 0",
            transform: `translate(${old.left - now.left}px, ${old.top - now.top}px) scale(${scale})`,
          },
          { transformOrigin: "0 0", transform: "none" },
        ],
        { duration: page ? 400 : 300, easing: "cubic-bezier(.2, .8, .2, 1)" },
      );
    }
    before.current.clear();
  }, [page]);
  return () => parts().forEach((part) => before.current.set(part, part.getBoundingClientRect()));
}
