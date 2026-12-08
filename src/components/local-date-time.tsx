"use client";

import { useSyncExternalStore } from "react";
import { formatDateTime } from "@/lib/format-date";

const subscribe = () => () => undefined;

/**
 * A date in the user's own time zone. The server does not know that time zone, so the server
 * render and the first client render both use UTC (same HTML, no hydration mismatch); right
 * after hydration, React renders again with the browser's time zone.
 */
export function LocalDateTime({
  date,
  withSeconds = false,
}: {
  date: Date;
  withSeconds?: boolean;
}) {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return (
    <time dateTime={date.toISOString()}>
      {formatDateTime(date, hydrated ? undefined : "UTC", withSeconds)}
      {hydrated ? null : " UTC"}
    </time>
  );
}
