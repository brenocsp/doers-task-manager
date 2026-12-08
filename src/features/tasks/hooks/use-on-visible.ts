"use client";

import { useEffect, useRef } from "react";

/**
 * Calls `onVisible` every time the returned element enters the screen (IntersectionObserver).
 * Used by the infinite scroll: a small sentinel at the end of the list (RF-TSK-07, ADR-002).
 * `rootMargin` starts loading a bit before the user actually reaches the end.
 */
export function useOnVisible<T extends Element>(onVisible: () => void, rootMargin = "200px") {
  const ref = useRef<T>(null);
  const callback = useRef(onVisible);

  useEffect(() => {
    callback.current = onVisible;
  });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) callback.current();
      },
      { rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [rootMargin]);

  return ref;
}
