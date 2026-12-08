# Observability — API usage logs

How Doers records every API call (QA-15). Requirements: RN-12, RN-13, RF-TSK-09, RNF-11.

## 1. Three layers, one source

```mermaid
flowchart LR
  call[tRPC call<br/>http or ssr] --> mw[Logging middleware]
  mw -->|1. JSON line| out[stdout via pino<br/>terminal, docker logs, Vercel Runtime Logs]
  mw -->|2. entry| buf[LogBuffer<br/>last 500 in memory]
  buf -->|3. logs.list| page[/logs page]
```

Only the **logging middleware** creates log entries. Procedures never write API logs themselves,
so no call is forgotten and every entry has the same shape. Every task procedure uses it
(`publicProcedure`); `logs.list` does not (`unloggedProcedure`), because reading the logs is not
API usage and would fill the page with its own refreshes (RN-12).

## 2. The middleware, step by step

1. Read `requestId` and `source` from the tRPC context.
   - `requestId`: taken from the `x-request-id` header when present (only letters, digits and
     dashes, up to 64 characters), otherwise a new random id. All calls in one HTTP batch share
     it. The response sends it back in the `x-request-id` header.
   - `source`: `http` when the call came through the Route Handler; `ssr` when it came from the
     server caller.
2. Start a timer (`performance.now()`).
3. Run the procedure.
4. Build the entry: `procedure` (path), `type`, `durationMs`, `status` (`ok` or the error code),
   `taskId` (input `id`, or output `id` for create), `inputMeta` (lengths of `title` and
   `description` only).
5. Write the entry to pino with the right level and push it into the LogBuffer.
6. Return the result (or re-throw the error) without changing it.

Logging must never break a call: if writing the log fails, the error is caught and ignored.

## 3. Levels

| Result | Level | Extra data in the console |
|---|---|---|
| `ok` | `info` | — |
| `BAD_REQUEST`, `NOT_FOUND`, `PRECONDITION_FAILED` | `warn` | the error message |
| `INTERNAL_SERVER_ERROR` | `error` | the error message **and stack trace** (console only, never in the API response or on the `/logs` page) |

The minimum level is `info`, or the value of the optional `LOG_LEVEL` environment variable.
Tests use `silent`.

## 4. What is never logged

- The **text** of the title and the description (they could hold personal data in a real
  product). Only their length is logged.
- Request headers and cookies.
- Full inputs or outputs of any procedure.

A unit test checks this: it creates a task with the title "Call Maria about the contract" and
asserts that this text is not in the console output nor in the LogBuffer (RF-TSK-09, scenario 3).

## 5. Example console line

```json
{"level":"info","time":"2026-12-08T14:30:05.120Z","requestId":"a1b2c3d4","procedure":"task.update","type":"mutation","source":"http","durationMs":3.4,"status":"ok","taskId":"7f3e9c2a-…","inputMeta":{"titleLength":24,"descriptionLength":0},"msg":"api call"}
```

## 6. The `/logs` page (TEL-04)

- Server Component with `dynamic = 'force-dynamic'`; it prefetches `logs.list`.
- Summary on top: total calls, error rate, average duration; a small table per procedure.
- Main table: time, procedure, type, source, duration, result (dot + code), task id
  (shortened). Newest first. No automatic refresh (a "Refresh" button reloads the query).

## 7. Limits

| Limit | Why it is fine |
|---|---|
| Only the last 500 entries are in memory (RN-13) | Enough to see recent usage; stdout keeps the full history wherever the host stores it. |
| On Vercel, `/logs` shows only the instance that answered (ADR-006) | The full stream is in the Vercel Runtime Logs panel. Documented in the README. |
| No external monitoring service | It would need an account and a secret key, which does not fit a public repository. |
