/*
 * jsdom has no IntersectionObserver. This fake records every observer, and tests call
 * `triggerIntersection()` to pretend the observed elements scrolled into view.
 */

type Callback = IntersectionObserverCallback;

const observers = new Set<FakeIntersectionObserver>();

class FakeIntersectionObserver {
  readonly root = null;
  readonly rootMargin = "0px";
  readonly thresholds = [0];
  private readonly elements = new Set<Element>();

  constructor(private readonly callback: Callback) {
    observers.add(this);
  }

  observe(element: Element) {
    this.elements.add(element);
  }

  unobserve(element: Element) {
    this.elements.delete(element);
  }

  disconnect() {
    this.elements.clear();
    observers.delete(this);
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }

  fire(isIntersecting: boolean) {
    const entries = [...this.elements].map(
      (target) => ({ isIntersecting, target }) as IntersectionObserverEntry,
    );
    if (entries.length > 0) this.callback(entries, this as unknown as IntersectionObserver);
  }
}

export function installFakeIntersectionObserver() {
  window.IntersectionObserver = FakeIntersectionObserver as unknown as typeof IntersectionObserver;
}

/** Makes every observed element "visible" (or not) at once. */
export function triggerIntersection(isIntersecting = true) {
  for (const observer of [...observers]) observer.fire(isIntersecting);
}
