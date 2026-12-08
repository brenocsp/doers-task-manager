# High-level design

How the parts of Doers fit together and how a request flows through them. The decisions behind
this design are in [adr/](adr/); the coding rules are in [tech-rules.md](tech-rules.md).

## 1. Context (C4 level 1)

Who uses the system and what it talks to. Doers has no external integrations.

```mermaid
flowchart LR
  user([Person using a browser])
  dev([Developer / reviewer])
  doers[Doers web app<br/>Next.js 15 + tRPC]
  host[(Local machine / Docker host<br/>console logs)]
  user -->|HTTP: pages and tRPC calls| doers
  doers -->|JSON logs on stdout| host
  dev -->|reads console logs| host
```

## 2. Containers (C4 level 2)

One deployable unit: the Next.js server. Inside it, the parts below. "Container" here means a
part that runs on its own, not a Docker container.

```mermaid
flowchart TB
  subgraph browser[Browser]
    ui[React Client Components<br/>TaskList, TaskForm, LogsTable]
    rq[TanStack Query cache<br/>+ tRPC client]
  end
  subgraph server[Next.js server - one Node.js process]
    pages[Server Components<br/>pages: /, /tasks/new, /tasks/:id/edit, /logs]
    handler[Route Handler<br/>/api/trpc/*]
    router[tRPC router<br/>task.*, logs.*]
    mw[Logging middleware]
    repo[InMemoryTaskRepository<br/>Map of tasks]
    buf[LogBuffer<br/>last 500 entries]
    pino[pino logger -> stdout]
  end
  ui --> rq
  rq -->|HTTP batch, superjson| handler
  handler --> mw
  pages -->|server caller, no HTTP| mw
  mw --> router
  router --> repo
  mw --> buf
  mw --> pino
  pages -->|dehydrated first page| rq
```

| ID | Part | Responsibility | Runs on |
|---|---|---|---|
| CON-01 | Pages (Server Components) | Render HTML; prefetch data with the server caller; hydrate the client cache | server |
| CON-02 | Client Components | Interaction: form, infinite scroll, dialogs, toasts | browser |
| CON-03 | tRPC Route Handler | Receive HTTP calls from the browser; create the context (request id, source `http`) | server |
| CON-04 | tRPC router + logging middleware | Validate input, call the repository, map errors, write logs | server |
| CON-05 | InMemoryTaskRepository | Keep tasks and apply business rules (RN-01 to RN-11, RN-14) | server memory |
| CON-06 | LogBuffer + pino | Keep the last 500 log entries; write JSON lines to stdout | server memory / stdout |

## 3. Main flows

### 3.1 Open the list (SSR, RF-TSK-02)

```mermaid
sequenceDiagram
  participant B as Browser
  participant P as Page / (Server Component)
  participant M as Logging middleware
  participant R as Repository
  B->>P: GET /
  P->>M: task.list({ limit: 10 }) via server caller (source=ssr)
  M->>R: list(first page)
  R-->>M: 10 items + nextCursor
  M-->>P: result (log entry: task.list, ssr, ok)
  P-->>B: HTML with 10 tasks + dehydrated cache
  B->>B: hydrate; useInfiniteQuery starts from page 1
```

### 3.2 Infinite scroll (RF-TSK-07)

The sentinel at the end of the list becomes visible → `fetchNextPage()` → HTTP call
`task.list({ cursor })` → the next 10 items are added. When `nextCursor` is `null`, the list
shows "No more tasks".

### 3.3 Create or edit (RF-TSK-01, RF-TSK-03)

`TaskForm` validates with the shared Zod schema → `task.create` / `task.update` over HTTP →
the middleware logs the call → the repository applies the rules and returns the task → the client
invalidates `task.list` and `task.byId`, shows the toast and navigates to `/`.
If the server returns `BAD_REQUEST` with `fieldErrors`, the form shows them under the fields. If
it returns `NOT_FOUND`, the form shows "Task not found."

### 3.4 Delete (RF-TSK-04)

Dialog → `task.delete({ id })` → the repository sets `deletedAt` → the client removes the item
from the cached pages, invalidates `task.list` and shows "Task deleted". On error, the item
stays and an error toast with "Try again" appears.

### 3.5 Generate samples (RF-TSK-08)

`task.generateSamples()` → the repository checks the storage limit (RN-14) → creates 50
fictitious tasks with dates spread over the past days → the client invalidates `task.list`.

### 3.6 API logs (RF-TSK-09)

`/logs` (Server Component, force-dynamic) prefetches `logs.list` and renders the summary and the
table. The call to `logs.list` is not logged itself (RN-12), so the page only shows task calls.

## 4. Non-functional requirements → how they are met

| NFR | Tactic | Risk accepted |
|---|---|---|
| RNF-01 Run with ≤ 3 commands | `npm install` → `npm run dev`; no env vars needed | — |
| RNF-02 Type safety | TypeScript strict, tRPC types end to end, `typecheck` in CI | — |
| RNF-03 Tests | Vitest + RTL + Playwright; coverage threshold 80% on server and shared code | — |
| RNF-04 List < 500 ms with 1,000 tasks | Only 10 items are rendered per page; repository sorts an in-memory array | Sorting is O(n log n) per call; fine up to the 1,000-task limit (RN-14) |
| RNF-05 Accessibility | shadcn/ui (Radix) components, labels, focus management, axe check in end-to-end tests | — |
| RNF-06 360 px layout | Mobile-first Tailwind classes; end-to-end test at 360 px | — |
| RNF-07 Security | Zod on every input, error formatter without stack, no secrets, storage limit | No login and no rate limit (out of scope) |
| RNF-08 CI | GitHub Actions workflow | — |
| RNF-09 Docker | Multi-stage image, `docker compose up` | — |
| RNF-10 Public demo | Dropped (ADR-008) | — |
| RNF-11 Observability | Logging middleware → pino + LogBuffer; request id in error messages | `/logs` shows the calls since the server started |

## 5. Trust boundaries

Everything that comes from the browser is **untrusted**: tRPC inputs and the cursor. The server
validates them with Zod before they reach the repository. Nothing from the server's internals
(stack traces, `deletedAt`) goes back to the browser.

## 6. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| A page is cached as static by mistake | New tasks do not appear in production | `force-dynamic` + an end-to-end test on the production build that creates a task and reloads (RF-TSK-02, scenario 3) |
| Memory fills up | Server crashes | Storage limit RN-14 (ADR-006) |
| In-memory data on a serverless host is not shared between pages and API calls | Reviewer sees missing tasks | No serverless deploy; run locally or with Docker (ADR-008) |
| Time: deadline is today | Features cut | Backlog ordered by priority: Must first, then Should (infinite scroll, samples, logs), then extras (Docker) |
