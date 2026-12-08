# ADR-005 — Cursor pagination, newest first

- **Status:** accepted
- **Date:** 2026-12-08
- **Requirements:** QA-06, RN-06, RN-07, RF-TSK-07

## Context

The list shows active tasks, newest first, 10 at a time (QA-06). New tasks can be created while
the user scrolls. Sample tasks are created 50 at a time, possibly with the same creation time.

## Decision

- Sort order: `createdAt` descending, then `id` descending as a tie-breaker. The order is
  always the same, even when two tasks have the same date.
- `task.list` receives an optional `cursor` and returns `items` plus `nextCursor`. The cursor
  points to the last item of the page: it is the text `"<createdAt ISO>|<id>"` encoded in
  base64url, so the client treats it as an opaque string.
- The next page has the items that come **after** the cursor in the sort order.
  `nextCursor` is `null` when there are no more items.
- `limit` is 10 by default, between 1 and 50.

## Options considered

| Option | Why not chosen |
|---|---|
| Offset (`skip` / `take`) | A task created during scrolling moves every item down by one, so the next page repeats an item. |
| Cursor = id only | The order is by date, not by id; the id alone does not say where to continue. |

## Consequences

- ✅ No repeated or skipped items when tasks are added during scrolling.
- ✅ Works directly with `useInfiniteQuery` (`getNextPageParam: last => last.nextCursor`).
- ⚠️ An invalid cursor returns a `BAD_REQUEST` error.
