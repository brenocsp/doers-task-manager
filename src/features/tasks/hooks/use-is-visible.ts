"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Watches an element near the bottom of the screen (IntersectionObserver). Used by the infinite
 * scroll: a small sentinel at the end of the list (RF-TSK-07, ADR-002).
 *
 * - `isVisible` is a state, not an event: the observer only reports changes, so on a tall screen
 *   the sentinel can stay visible after a page loads and no new event would come.
 * - `isNearScreen()` measures the element right now. The state can be one frame old (for
 *   example, just after new cards pushed the sentinel down), so the list checks both.
 *
 * `lookAhead` (pixels) starts loading a bit before the end is reached.
 */
export function useIsVisible<T extends Element>(lookAhead = 200) {
  const ref = useRef<T>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const last = entries.at(-1);
        if (last) setIsVisible(last.isIntersecting);
      },
      { rootMargin: `${lookAhead}px` },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [lookAhead]);

  const isNearScreen = useCallback(() => {
    const element = ref.current;
    if (!element) return false;
    return element.getBoundingClientRect().top <= window.innerHeight + lookAhead;
  }, [lookAhead]);

  return { ref, isVisible, isNearScreen };
}
