/*
 * Test helpers: a clock and an id generator that the tests control, so results never depend on
 * the real time or on random values (tech-rules §6).
 */

export type FakeClock = {
  now: () => Date;
  advance: (milliseconds: number) => void;
  set: (iso: string) => void;
};

export function createFakeClock(startIso = "2026-12-08T12:00:00.000Z"): FakeClock {
  let current = new Date(startIso).getTime();
  return {
    now: () => new Date(current),
    advance: (milliseconds) => {
      current += milliseconds;
    },
    set: (iso) => {
      current = new Date(iso).getTime();
    },
  };
}

/** Valid UUID v4 values in creation order: ...0001, ...0002, ... */
export function createSequentialIds(): () => string {
  let counter = 0;
  return () => {
    counter += 1;
    return `00000000-0000-4000-8000-${counter.toString(16).padStart(12, "0")}`;
  };
}
