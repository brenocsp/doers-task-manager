/**
 * Formats a date as "8 Dec 2026, 14:30" (design system §5, task item).
 * `timeZone` is fixed to UTC during the server render and the first client render, so both
 * produce the same text (no hydration mismatch); after that, the browser's time zone is used.
 */
export function formatDateTime(date: Date, timeZone?: string, withSeconds = false): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: withSeconds ? "2-digit" : undefined,
    hour12: false,
    timeZone,
  }).format(date);
}

/** Formats only the time with seconds, for example "14:30:05" (API logs table). */
export function formatTime(date: Date, timeZone?: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone,
  }).format(date);
}
