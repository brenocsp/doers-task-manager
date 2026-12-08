# API contract (tRPC)

Every operation of Doers is a **tRPC procedure** (ADR-001). A **query** reads data (HTTP GET);
a **mutation** changes data (HTTP POST). The browser calls them at `/api/trpc`; Server Components
call them directly with the server caller. Dates are sent as `Date` objects (superjson).

## Shared types

The `Task` that the API returns (`deletedAt` is never included — ADR-004):

```ts
type Task = {
  id: string;               // UUID
  title: string;            // 1..120 characters
  description: string | null; // up to 1,000 characters
  createdAt: Date;
  updatedAt: Date;
};
```

The input schema used by create and update (and by the form — ADR-007):

```ts
const taskInputSchema = z.object({
  title: z.string().trim().min(1, 'Title is required.').max(120, 'Title must have at most 120 characters.'),
  description: z.string().trim().max(1000, 'Description must have at most 1,000 characters.')
    .transform((value) => (value === '' ? null : value))
    .nullable()
    .optional(),
});
```

## Error shape

Every error has a code, a message for the user and a request id. Validation errors also have
the message of each field.

```json
{
  "code": "BAD_REQUEST",
  "message": "Please check the highlighted fields.",
  "data": {
    "requestId": "a1b2c3d4",
    "fieldErrors": { "title": ["Title is required."] }
  }
}
```

| Code | HTTP | When | User message |
|---|---|---|---|
| `BAD_REQUEST` | 400 | Input breaks a rule (RN-01, RN-02) or the cursor is invalid | "Please check the highlighted fields." / "Invalid request." |
| `NOT_FOUND` | 404 | The id does not exist or the task was deleted (RN-05) | "Task not found." |
| `PRECONDITION_FAILED` | 412 | The store reached 1,000 tasks (RN-14, ADR-006) | "Storage limit reached: the demo keeps at most 1,000 tasks." |
| `INTERNAL_SERVER_ERROR` | 500 | Anything unexpected | "Something went wrong. Reference: `<requestId>`." |

## Procedures

### `task.list` — query · RF-TSK-02, RF-TSK-07

Returns one page of **active** tasks, newest first (RN-06, ADR-005).

| | |
|---|---|
| Input | `{ cursor?: string \| null; limit?: number }` — `limit` 1..50, default 10 |
| Output | `{ items: Task[]; nextCursor: string \| null; totalActive: number }` |
| Errors | `BAD_REQUEST` (invalid cursor or limit) |

### `task.byId` — query · RF-TSK-05

| | |
|---|---|
| Input | `{ id: string }` (UUID) |
| Output | `Task` |
| Errors | `BAD_REQUEST` (not a UUID), `NOT_FOUND` (missing or deleted) |

### `task.create` — mutation · RF-TSK-01

| | |
|---|---|
| Input | `taskInputSchema` |
| Output | `Task` (new id; `createdAt` = `updatedAt` = now) |
| Errors | `BAD_REQUEST` (rules RN-01, RN-02), `PRECONDITION_FAILED` (RN-14) |

### `task.update` — mutation · RF-TSK-03

Replaces the title and the description. `id` and `createdAt` never change; `updatedAt` = now.

| | |
|---|---|
| Input | `taskInputSchema` + `{ id: string }` |
| Output | `Task` |
| Errors | `BAD_REQUEST`, `NOT_FOUND` |

### `task.delete` — mutation · RF-TSK-04

Soft delete: sets `deletedAt` (RN-10, ADR-004).

| | |
|---|---|
| Input | `{ id: string }` |
| Output | `{ id: string }` |
| Errors | `BAD_REQUEST`, `NOT_FOUND` (missing or already deleted) |

### `task.generateSamples` — mutation · RF-TSK-08

Creates 50 fictitious tasks (RN-11).

| | |
|---|---|
| Input | none |
| Output | `{ created: 50; totalActive: number }` |
| Errors | `PRECONDITION_FAILED` (the 50 new tasks would pass the 1,000 limit) |

### `logs.list` — query · RF-TSK-09

Returns the log entries in memory, newest first, and a summary (RN-12, RN-13). This call is not
logged itself.

| | |
|---|---|
| Input | none |
| Output | `{ entries: LogEntry[]; summary: { totalCalls: number; errorRate: number; avgDurationMs: number; byProcedure: { procedure: string; calls: number; errors: number; avgDurationMs: number }[] } }` |
| Errors | none expected |

## Traceability

| Requirement | Procedure |
|---|---|
| RF-TSK-01 | `task.create` |
| RF-TSK-02, RF-TSK-07 | `task.list` |
| RF-TSK-03 | `task.update` |
| RF-TSK-04 | `task.delete` |
| RF-TSK-05 | `task.byId` |
| RF-TSK-08 | `task.generateSamples` |
| RF-TSK-09 | `logs.list` |
| RF-TSK-06 | Error shape (all procedures) |
