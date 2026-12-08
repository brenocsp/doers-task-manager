import "server-only";
import { InvalidCursorError } from "./task-errors";

/*
 * Cursor pagination (ADR-005). Order: createdAt descending, then id descending, so the order is
 * always the same even when two tasks share a creation date. A cursor points to the last item of
 * a page; the next page starts right after it. The client treats the cursor as an opaque string.
 */

type Sortable = { id: string; createdAt: Date };
export type CursorPosition = { createdAt: Date; id: string };

const SEPARATOR = "|";
const ISO_DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function compareNewestFirst(a: Sortable, b: Sortable): number {
  const byDate = b.createdAt.getTime() - a.createdAt.getTime();
  if (byDate !== 0) return byDate;
  return a.id < b.id ? 1 : a.id > b.id ? -1 : 0;
}

/** True when `task` comes after the cursor position in the newest-first order. */
export function isAfterCursor(task: Sortable, position: CursorPosition): boolean {
  return compareNewestFirst(task, position) > 0;
}

export function encodeCursor(task: Sortable): string {
  return Buffer.from(`${task.createdAt.toISOString()}${SEPARATOR}${task.id}`).toString("base64url");
}

export function decodeCursor(cursor: string): CursorPosition {
  const text = Buffer.from(cursor, "base64url").toString("utf8");
  const [isoDate, id, ...rest] = text.split(SEPARATOR);
  if (!isoDate || !id || rest.length > 0 || !ISO_DATE.test(isoDate) || !UUID.test(id)) {
    throw new InvalidCursorError();
  }
  const createdAt = new Date(isoDate);
  if (Number.isNaN(createdAt.getTime())) {
    throw new InvalidCursorError();
  }
  return { createdAt, id };
}
