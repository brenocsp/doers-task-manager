# Data model

Doers has one entity, **Task**, kept in memory (ADR-003). The API also returns **LogEntry**
records, which are kept in memory too (RN-13).

## 1. Task

| Field | Type | Required | Rules | Set by | Sent to client |
|---|---|---|---|---|---|
| `id` | `string` (UUID v4) | yes | Unique, never changes (RN-03) | system | yes |
| `title` | `string` | yes | Trimmed; 1 to 120 characters (RN-01) | user | yes |
| `description` | `string \| null` | no | Trimmed; up to 1,000 characters; empty text becomes `null` (RN-02) | user | yes |
| `createdAt` | `Date` | yes | Set at creation; never changes (RN-04) | system | yes |
| `updatedAt` | `Date` | yes | Equal to `createdAt` at creation; set to now on each successful edit (RN-09) | system | yes |
| `deletedAt` | `Date \| null` | no | `null` while active; set to now on delete (RN-10) | system | **no** (ADR-004) |

**State:** a task is **active** when `deletedAt` is `null`, and **deleted** otherwise. A deleted
task never becomes active again.

### Storage

- `Map<string, Task>`, the key is the `id`.
- **Limit:** at most 1,000 tasks in the map, deleted ones included (RN-14, ADR-006).
- **Order for the list:** `createdAt` descending, then `id` descending (ADR-005).
- **Cursor:** base64url of `"<createdAt ISO>|<id>"` of the last item of a page (ADR-005).

### Sample tasks (RN-11)

- 50 per call, created with the same rules as a normal task.
- Title and description are picked from a fixed list of made-up content in
  `src/server/tasks/sample-tasks.ts` (for example "Prepare the quarterly review", "Book a room for
  the workshop"). About one in four has no description, to show both cases.
- `createdAt` is spread over the **last 14 days**, so the list shows a clear order. Tasks
  created by the user afterwards stay on top.
- In tests, the clock and the random choice are injected, so the result is always the same.

## 2. LogEntry (RN-12, RN-13)

| Field | Type | Example | Notes |
|---|---|---|---|
| `id` | `string` | `"5b0c…"` | Unique per entry |
| `timestamp` | `Date` | `2026-12-08T14:30:05.120Z` | Start of the call |
| `requestId` | `string` | `"a1b2c3d4"` | Same for all calls in one HTTP batch |
| `procedure` | `string` | `"task.update"` | tRPC path |
| `type` | `"query" \| "mutation"` | `"mutation"` | |
| `source` | `"http" \| "ssr"` | `"http"` | `ssr` when called by a Server Component |
| `durationMs` | `number` | `3.4` | Measured by the middleware |
| `status` | `"ok"` or a tRPC error code | `"NOT_FOUND"` | |
| `taskId` | `string \| null` | `"7f3e…"` | From the input `id` or the output `id` |
| `inputMeta` | `{ titleLength?: number; descriptionLength?: number } \| null` | `{ "titleLength": 24 }` | Never the text itself |

**Storage:** a ring buffer with 500 positions. When it is full, a new entry replaces the oldest.

## 3. Relationships

None. Tasks do not reference each other, and log entries only keep a task id as plain text
(they are not deleted when a task is deleted).
