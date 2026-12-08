# Automated test strategy

This file plans the automated tests **before** the code. For each requirement it lists the
scenarios, the test layer and the file where the test will live. During implementation, a task
is done only when all its scenarios have a passing test.

- **Sources:** [requirements.md](../02-requirements/requirements.md),
  [api-contract.md](../03-architecture/api-contract.md),
  [tech-rules.md](../03-architecture/tech-rules.md) §6.
- **Tools:** Vitest, React Testing Library, user-event, jsdom, Playwright, axe-core (QA-11).

## 1. Test layers

| Layer | What it tests | How | Where | Command |
|---|---|---|---|---|
| **Unit** | Pure logic: schemas, repository rules, cursor, sample generator, log buffer | Direct function calls, fake clock and ids | `src/**/*.test.ts` | `npm test` |
| **Integration** | Each tRPC procedure with its middleware, error formatter and a real in-memory repository | tRPC **server caller** with a fresh repository per test; no HTTP | `src/server/**/*.test.ts` | `npm test` |
| **Component** | Client Components: form, list, dialog, empty state, logs table | React Testing Library + user-event; tRPC calls mocked at the hook level | `src/features/**/*.test.tsx` | `npm test` |
| **End-to-end (E2E)** | Full flows in a real browser on a **production build** (`next build && next start`) | Playwright (Chromium), axe-core for accessibility | `tests/e2e/*.spec.ts` | `npm run test:e2e` |

### Why E2E runs on a production build

In development, Next.js renders every page on every request. A page that was cached as static
by mistake would work in development and fail in production (ADR-002). Running E2E on
`next build && next start` catches this.

## 2. Conventions

| Rule | Why |
|---|---|
| Every test name is a sentence: "when X, it Y". | Readable report; matches the scenario text. |
| Tests use a **fake clock** (`vi.useFakeTimers` / injected `now()`) and an **injected id generator**. | Deterministic results (ADR-003). |
| Each unit and integration test creates a **new repository**. No shared state between tests. | Isolation. |
| The logger is created with a **memory stream** in tests, so tests can read the JSON lines. Default level in tests: `silent`. | RN-12 checks. |
| E2E tests do not depend on each other. They create their own data with **unique titles** (for example `E2E create 1733662205`). | Tests can run in any order. |
| E2E has three Playwright projects, each with its own server: **`main`** (port 3100, most flows), **`fresh`** (port 3101, the one test file that needs an empty store) and **`load`** (port 3102, fills the store to 1,000 tasks for RNF-04). Tests run with one worker per server, because the data is in the server memory. | Clean empty state and a full store without a reset endpoint (no test-only backdoor in the API). |
| All test data is fictitious. | F-21 |
| Coverage: at least **80% of lines** in `src/server/**` and `src/shared/**`; CI fails below. | RNF-03 |

## 3. Scenario categories

Every requirement is checked against these categories. A category that does not apply is
written as **"not covered"** with the reason.

| Code | Category | Question |
|---|---|---|
| HP | Happy path | Does the normal use work? |
| IN | Invalid input | Is bad input rejected with a clear message? |
| BR | Business rule | Are the rules (limits, soft delete, order, storage limit) enforced? |
| EC | Edge case | Do limits, empty values and unusual timing work? |
| FL | Failure | Does the app behave well when something fails (server error, missing task)? |

## 4. Scenario matrix

`AT-NN` is the id of an automated test scenario.

### RF-TSK-01 — Create a task

| ID | Cat. | Scenario | Layer | File :: test |
|---|---|---|---|---|
| AT-01 | HP | When a valid title and description are sent, it creates a task with a new UUID and `createdAt` = `updatedAt` = now | Integration | `task-router.test.ts` :: creates a task with id and dates |
| AT-02 | HP | When the user fills the form and submits, it calls `task.create`, shows "Task created" and goes to `/` | Component | `task-form.test.tsx` :: submits a new task |
| AT-03 | IN | When the title is empty or only spaces, the schema fails with "Title is required." | Unit | `task-schema.test.ts` :: rejects empty title |
| AT-04 | IN | When the title is empty, the form shows the message under the field and does not call the API | Component | `task-form.test.tsx` :: blocks submit without title |
| AT-05 | IN | When `task.create` is called directly with an empty title, it returns `BAD_REQUEST` with `fieldErrors.title` and saves nothing | Integration | `task-router.test.ts` :: rejects empty title on the server |
| AT-06 | EC | When the title has 120 characters, it is accepted; with 121, it is rejected | Unit | `task-schema.test.ts` :: title length limits |
| AT-07 | EC | When the description has 1,000 characters, it is accepted; with 1,001, it is rejected; when it is empty or spaces, it becomes `null` | Unit | `task-schema.test.ts` :: description limits and empty value |
| AT-08 | EC | When the title has spaces around it, they are removed before saving | Unit | `task-schema.test.ts` :: trims title |
| AT-09 | FL | When the server returns `BAD_REQUEST` with field errors, the form shows them under the right fields | Component | `task-form.test.tsx` :: maps server field errors |
| AT-10 | FL | When the server fails, the form shows "Could not save the task" with the request id and keeps the values | Component | `task-form.test.tsx` :: shows server error and keeps values |
| AT-11 | HP | When a user creates a task in the browser, it appears at the top of the list | E2E | `tasks.spec.ts` :: create a task |

### RF-TSK-02 — List tasks (SSR)

| ID | Cat. | Scenario | Layer | File :: test |
|---|---|---|---|---|
| AT-12 | HP | When there are 3 tasks, `task.list` returns them newest first, with `totalActive: 3` and `nextCursor: null` | Integration | `task-router.test.ts` :: lists newest first |
| AT-13 | HP | When the page `/` is requested, the HTML (before JavaScript) already contains the task titles | E2E | `ssr.spec.ts` :: list is rendered on the server |
| AT-14 | BR | When a task was created after the server started, reloading `/` shows it (the page is not static) | E2E | `ssr.spec.ts` :: new task appears after reload |
| AT-15 | BR | When some tasks are deleted, `task.list` does not return them and `totalActive` does not count them | Integration | `task-router.test.ts` :: list ignores deleted tasks |
| AT-16 | EC | When two tasks have the same `createdAt`, the order uses `id` descending and is stable | Unit | `in-memory-task-repository.test.ts` :: stable order on equal dates |
| AT-17 | EC | When there are no active tasks, the page shows "No tasks yet", "New task" and "Generate 50 sample tasks" | Component + E2E (`fresh`) | `task-list.test.tsx` :: empty state; `samples.spec.ts` :: empty state on first visit |
| AT-18 | HP | When a task was edited, its card shows "Updated on…"; when it was not, it does not | Component | `task-card.test.tsx` :: shows updated date only after edit |
| — | FL | Not covered: a server failure during SSR is handled by the Next.js error page (`error.tsx`), which is framework behavior. The logging of that error is covered by AT-50. | — | — |

### RF-TSK-03 — Edit a task

| ID | Cat. | Scenario | Layer | File :: test |
|---|---|---|---|---|
| AT-19 | HP | When a task is updated, title and description change, `updatedAt` = now, `id` and `createdAt` do not change | Integration | `task-router.test.ts` :: updates a task |
| AT-20 | IN | When the new title is empty, it returns `BAD_REQUEST` and the task does not change | Integration | `task-router.test.ts` :: update rejects empty title |
| AT-21 | BR | When the id does not exist, it returns `NOT_FOUND` "Task not found." | Integration | `task-router.test.ts` :: update unknown id |
| AT-22 | BR | When the task was deleted, update returns `NOT_FOUND` | Integration | `task-router.test.ts` :: update deleted task |
| AT-23 | HP | When the user edits a task in the browser, the list shows the new title with "Updated on…" | E2E | `tasks.spec.ts` :: edit a task |
| AT-24 | FL | When the server returns `NOT_FOUND` on submit, the form shows "Task not found." | Component | `task-form.test.tsx` :: shows not found on update |

### RF-TSK-04 — Delete a task (soft delete)

| ID | Cat. | Scenario | Layer | File :: test |
|---|---|---|---|---|
| AT-25 | HP | When a task is deleted, it gets `deletedAt` = now, stays in the store, and `updatedAt` does not change | Unit | `in-memory-task-repository.test.ts` :: soft delete keeps the task |
| AT-26 | HP | When `task.delete` succeeds, it returns `{ id }` and the output of any procedure never contains `deletedAt` | Integration | `task-router.test.ts` :: delete hides deletedAt |
| AT-27 | BR | When the task is already deleted, `task.delete` and `task.byId` return `NOT_FOUND` | Integration | `task-router.test.ts` :: deleted task is not found |
| AT-28 | HP | When the user clicks "Delete", a dialog asks for confirmation; "Cancel" and Esc close it and nothing is deleted | Component | `delete-task-dialog.test.tsx` :: cancel keeps the task |
| AT-29 | HP | When the user confirms, the card leaves the list and "Task deleted" appears | Component + E2E | `task-list.test.tsx` :: removes item after delete; `tasks.spec.ts` :: delete a task |
| AT-30 | FL | When the delete call fails, the card stays and an error toast with "Try again" appears | Component | `task-list.test.tsx` :: keeps item when delete fails |
| AT-31 | BR | When a deleted task's edit address is opened, the page shows "Task not found" | E2E | `tasks.spec.ts` :: deleted task edit page is not found |

### RF-TSK-05 — Open one task for editing

| ID | Cat. | Scenario | Layer | File :: test |
|---|---|---|---|---|
| AT-32 | HP | When `task.byId` gets an existing id, it returns the task | Integration | `task-router.test.ts` :: gets a task by id |
| AT-33 | IN | When the id is not a UUID, it returns `BAD_REQUEST` | Integration | `task-router.test.ts` :: byId rejects invalid id |
| AT-34 | FL | When the id does not exist, the edit page shows "Task not found" and a link back to the list | E2E | `tasks.spec.ts` :: unknown edit page is not found |

### RF-TSK-06 — State of each action

| ID | Cat. | Scenario | Layer | File :: test |
|---|---|---|---|---|
| AT-35 | HP | While saving, the submit button shows "Saving…" and is disabled; a second click does not send a second call | Component | `task-form.test.tsx` :: disables submit while saving |
| AT-36 | FL | When an error occurs, the message is plain English and contains the request id, never a stack trace | Integration | `error-formatter.test.ts` :: hides stack and adds request id |
| AT-37 | HP | Success toasts use `role="status"`; error toasts use `role="alert"` | Component | `task-list.test.tsx` :: toast roles |

### RF-TSK-07 — Infinite scroll

| ID | Cat. | Scenario | Layer | File :: test |
|---|---|---|---|---|
| AT-38 | HP | When there are 25 tasks, pages have 10, 10 and 5 items; the last `nextCursor` is `null` | Integration | `task-router.test.ts` :: paginates with cursor |
| AT-39 | IN | When the cursor is not valid, it returns `BAD_REQUEST`; when `limit` is 0 or 51, it returns `BAD_REQUEST` | Integration | `task-router.test.ts` :: rejects bad cursor and limit |
| AT-40 | EC | When a task is created between page 1 and page 2, page 2 has no repeated item | Unit | `in-memory-task-repository.test.ts` :: cursor is stable when tasks are added |
| AT-41 | HP | When the user scrolls to the end, the next 10 tasks appear; at the end, "No more tasks" appears | E2E (`fresh`) | `samples.spec.ts` :: infinite scroll loads more |

### RF-TSK-08 — Generate sample tasks

| ID | Cat. | Scenario | Layer | File :: test |
|---|---|---|---|---|
| AT-42 | HP | When `task.generateSamples` runs, it creates 50 tasks with valid titles and dates in the last 14 days | Integration | `task-router.test.ts` :: generates 50 samples |
| AT-43 | HP | When it runs twice, the total grows by 50 each time | Integration | `task-router.test.ts` :: samples add up |
| AT-44 | BR | Every sample title and description passes the task schema, and the sample list has no real-looking e-mails or phone numbers | Unit | `sample-tasks.test.ts` :: samples are valid and fictitious |
| AT-45 | HP | When the user clicks "Generate 50 sample tasks" in the empty state, the first 10 appear and "50 sample tasks added" is shown | E2E (`fresh`) | `samples.spec.ts` :: generate samples |

### RN-14 — Storage limit (1,000 tasks)

| ID | Cat. | Scenario | Layer | File :: test |
|---|---|---|---|---|
| AT-46 | BR | When the store has 1,000 tasks (deleted included), `task.create` returns `PRECONDITION_FAILED` and nothing changes | Integration | `task-router.test.ts` :: create fails at storage limit |
| AT-47 | BR | When the store has 960 tasks, `task.generateSamples` returns `PRECONDITION_FAILED` (50 would pass the limit) and creates none | Integration | `task-router.test.ts` :: samples fail near storage limit |
| — | E2E | Not covered in E2E: reaching 1,000 tasks needs 20 clicks; the rule is fully covered at integration level and by UAT TC-019. | — | — |

### RF-TSK-09 — API usage logs (RN-12, RN-13, RNF-11)

| ID | Cat. | Scenario | Layer | File :: test |
|---|---|---|---|---|
| AT-48 | HP | When a procedure succeeds, one JSON line is written with all RN-12 fields and `status: "ok"`, and one entry goes to the buffer | Integration | `logging-middleware.test.ts` :: logs a successful call |
| AT-49 | HP | When the page renders on the server, the entry has `source: "ssr"`; when the call comes through HTTP, `source: "http"` | Integration | `logging-middleware.test.ts` :: records the source |
| AT-50 | FL | When a procedure throws an unexpected error, the entry has `status: "INTERNAL_SERVER_ERROR"`, level `error` and a stack trace in the console only | Integration | `logging-middleware.test.ts` :: logs unexpected errors |
| AT-51 | BR | When a task "Call Maria about the contract" is created, that text appears nowhere in the console output or the buffer; `inputMeta.titleLength` is 29 | Integration | `logging-middleware.test.ts` :: never logs task text |
| AT-52 | BR | When 501 entries are added, the buffer keeps the last 500, newest first | Unit | `log-buffer.test.ts` :: keeps the last 500 |
| AT-53 | HP | `logs.list` returns entries and a correct summary (total, error rate, average duration, per procedure) | Integration | `logs-router.test.ts` :: summarizes entries |
| AT-64 | EC | When the screen is taller than the loaded pages (for example right after generating samples on a tall screen), the list keeps loading pages until the screen is full; without reloading, scrolling works on a list that was empty a moment ago | Component + E2E (`fresh`) | `task-list.test.tsx` :: tall screen keeps loading; `samples.spec.ts` :: generate samples, tall screen |
| AT-63 | BR | When the logs are read twice and one task is created, the logs show only `task.create`; `logs.list` is in neither the buffer nor the console | Integration | `logs-router.test.ts` :: reading the logs is not logged |
| AT-54 | FL | When writing the log fails, the procedure result is still returned | Integration | `logging-middleware.test.ts` :: logging failure does not break the call |
| AT-55 | HP | When the user creates and deletes a task and opens `/logs`, the table shows `task.create` and `task.delete` with `ok` | E2E | `logs.spec.ts` :: logs page shows recent calls |
| AT-56 | EC | When the buffer is empty, the page shows "No API calls yet" | Component | `logs-table.test.tsx` :: empty logs |

### Non-functional requirements

| ID | NFR | Scenario | Layer | File :: test |
|---|---|---|---|---|
| AT-57 | RNF-04 | When the store has 1,000 tasks, the page `/` answers in less than 500 ms | E2E (`load`) | `load.spec.ts` :: list page response time with 1,000 tasks |
| AT-58 | RNF-05 | The pages `/`, `/tasks/new`, `/tasks/[id]/edit` and `/logs` have no serious or critical axe violations | E2E | `accessibility.spec.ts` :: no axe violations |
| AT-59 | RNF-05 | The full create → edit → delete flow works with the keyboard only | E2E | `accessibility.spec.ts` :: keyboard only flow |
| AT-60 | RNF-06 | At 360 × 740 px, no page has horizontal scroll | E2E | `mobile.spec.ts` :: no horizontal scroll at 360 px |
| AT-61 | RNF-02 | `tsc --noEmit` and ESLint pass with zero errors | CI | GitHub Actions job `quality` |
| AT-62 | RNF-03 | Coverage of `src/server/**` and `src/shared/**` is at least 80% of lines | CI | `vitest --coverage` thresholds |
| — | RNF-01, RNF-09 | Not automated: running from the README and with Docker are checked by people in the UAT (TC-025, TC-026). RNF-10 was dropped (ADR-008). | — | — |

## 5. CI pipeline

The GitHub Actions workflow runs on every push and pull request (RNF-08):

1. `npm ci`
2. `npm run lint` and `npm run typecheck` (AT-61)
3. `npm run test:coverage` (unit, integration, component; fails below 80% — AT-62)
4. `npm run build`
5. `npx playwright install --with-deps chromium` and `npm run test:e2e`
6. `npm audit --audit-level=high`

The Playwright HTML report is saved as a workflow artifact when E2E fails.
