"use client";

import { useSyncExternalStore } from "react";
import { formatDateTime, formatTime } from "@/lib/format-date";

const subscribe = () => () => undefined;

/**
 * A date in the user's own time zone. The server does not know that time zone, so the server
 * render and the first client render both use UTC (same HTML, no hydration mismatch); right
 * after hydration, React renders again with the browser's time zone.
 */
export function LocalDateTime({
  date,
  withSeconds = false,
  timeOnly = false,
}: {
  date: Date;
  withSeconds?: boolean;
  /** Only "14:30:05"; the full date stays in the tooltip. */
  timeOnly?: boolean;
}) {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const timeZone = hydrated ? undefined : "UTC";
  return (
    <time
      dateTime={date.toISOString()}
      title={timeOnly ? formatDateTime(date, timeZone, true) : undefined}
    >
      {timeOnly ? formatTime(date, timeZone) : formatDateTime(date, timeZone, withSeconds)}
      {hydrated ? null : " UTC"}
    </time>
  );
}
