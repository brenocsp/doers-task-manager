// Shared setup for Vitest: adds DOM matchers such as toBeInTheDocument().
import "@testing-library/jest-dom/vitest";
import { installFakeIntersectionObserver } from "./intersection-observer";

// jsdom does not implement these browser APIs; some UI libraries (toasts, dialogs) call them.
if (typeof window !== "undefined") {
  window.matchMedia ??= (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;

  installFakeIntersectionObserver();

  window.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}
