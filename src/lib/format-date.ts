/**
 * Formats a date as "8 Dec 2026, 14:30" (design system §5, task item).
 * `timeZone` is fixed to UTC during the server render and the first client render, so both
 * produce the same text (no hydration mismatch); after that, the browser's time zone is used.
 */
export function formatDateTime(date: Date, timeZone?: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone,
  }).format(date);
}
