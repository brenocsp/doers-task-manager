<div align="center">

# Doers

**A small task manager made with Next.js 15 and tRPC — planned like a real project.**

[![CI](https://github.com/brenocsp/doers-task-manager/actions/workflows/ci.yml/badge.svg)](https://github.com/brenocsp/doers-task-manager/actions/workflows/ci.yml)
![Next.js 15](https://img.shields.io/badge/Next.js-15-0A1636)
![tRPC 11](https://img.shields.io/badge/tRPC-11-0A1636)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-0A1636)
![Tests](https://img.shields.io/badge/tests-123%20%2B%2022%20E2E-067647)
![UAT](https://img.shields.io/badge/UAT-26%2F26%20passed-067647)

<a href="#doers"><img src="docs/screenshots/task-list.png" alt="Task list with sample tasks" width="720"></a>

</div>

With Doers you can **create, see, edit and delete tasks**. The tasks stay in the server memory.
To try the app, click one button and get **50 sample tasks** (all made up). The app also
**logs every API call** and shows the calls on an **API logs** page.

This is the practical part of a technical case. I built it in steps: first discovery,
requirements, design, architecture and test plans; then the code, always writing the test first.
All the documents are in [`docs/`](#documentation).

## Contents

- [Quick start](#quick-start)
- [Screenshots](#screenshots)
- [How I built it](#how-i-built-it)
- [What the case asks and how Doers does it](#what-the-case-asks-and-how-doers-does-it)
- [Tests](#tests)
- [How it works](#how-it-works)
- [Glossary of IDs](#glossary-of-ids)
- [Documentation](#documentation)

## Quick start

You need **Node.js 22 or newer**. You do not need any environment variable.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. The app starts empty: click **Generate 50 sample tasks** to try it.

**With Docker** (no Node.js needed): run `docker compose up` and open <http://localhost:3000>.
To see the logs: `docker compose logs -f`.

**Production build:** `npm run build`, then `npm start`.

> The data stays in memory, as the case asks. When the server restarts, the data is gone.

<details>
<summary><b>All scripts</b></summary>

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` / `npm start` | Builds the app / starts the production server |
| `npm test` | Runs the unit, integration and component tests (Vitest) |
| `npm run test:coverage` | The same, with coverage. It fails if less than 80% of the server and shared code is tested |
| `npm run test:e2e` | Runs the end-to-end tests (Playwright) on the production build. Run `npm run build` first, and `npx playwright install chromium` the first time |
| `npm run lint` / `npm run typecheck` / `npm run format:check` | Code quality checks |

</details>

## Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <a href="#screenshots"><img src="docs/screenshots/task-form-validation.png" alt="Create form showing 'Title is required.'"></a>
      <br><sub><b>Form validation</b> — the browser and the server use the same rules</sub>
    </td>
    <td width="50%" align="center">
      <a href="#screenshots"><img src="docs/screenshots/delete-dialog.png" alt="Dialog asking 'Delete this task?'"></a>
      <br><sub><b>Delete confirmation</b> — nothing is deleted without it</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="#screenshots"><img src="docs/screenshots/api-logs.png" alt="API logs page with a summary and the recent calls"></a>
      <br><sub><b>API logs</b> — every call, how long it took and its result</sub>
    </td>
    <td width="50%" align="center">
      <a href="#screenshots"><img src="docs/screenshots/task-list-mobile.png" alt="Task list on a phone screen" width="62%"></a>
      <br><sub><b>Phone</b> — the same app on a small screen</sub>
    </td>
  </tr>
</table>

## How I built it

Most of my work is with **low-code platforms**. I do not write much code by hand ("high-code").
Before this case I had little practice with Next.js, and I had never used tRPC.

So I did not start with the code. I started with what I already do in low-code projects:
**understand the problem, write the requirements, make the decisions and plan the tests**.
Then I learned the tools to build what I had planned. The tools are new to me, but most of the
ideas are the same.

### The steps

| # | Step | Result |
|---|---|---|
| 1 | **Discovery** — read the case and split it into facts, inferences and open questions | [case-brief.md](docs/01-discovery/case-brief.md): 24 facts, 5 inferences and a readiness score |
| 2 | **Open questions** — each gap in the case became a decision | [open-questions.md](docs/02-requirements/open-questions.md): 15 decisions (for example: soft delete, 10 tasks per page, at most 1,000 tasks) |
| 3 | **Requirements** — what the user can do, business rules, quality targets with numbers, and screens | [requirements.md](docs/02-requirements/requirements.md): 9 requirements, 14 rules, 11 quality targets, 4 screens |
| 4 | **Design system** — colors, fonts, components and every screen state | [design-system.md](docs/design/design-system.md) and a [visual preview](docs/design/preview.html) |
| 5 | **Architecture** — design, data model, API contract, logs, and one record for each important decision | [03-architecture](docs/03-architecture/README.md): 8 decision records (ADRs) |
| 6 | **Test plans before the code** — automated tests and user acceptance tests, in separate documents | [test-strategy.md](docs/04-testing/test-strategy.md) and [uat-test-plan.md](docs/04-testing/uat-test-plan.md) |
| 7 | **Backlog** — the build order; each item lists its requirements and its tests | [05-backlog.md](docs/05-backlog.md): 20 items, one commit per item |
| 8 | **Build, test first** — write a test that fails, then the code that makes it pass | `src/`, `tests/` |
| 9 | **Review and UAT** — a final review (no secrets, no real personal data), then all the acceptance tests | [uat-run-2026-12-08.md](docs/04-testing/uat-run-2026-12-08.md): 26 of 26 passed; 1 bug found and fixed |

Each step added one line to the [decision log](docs/decision-log.md), so the reason for every
choice is written down.

### What I brought from low-code

| What I do in low-code projects | What it became here |
|---|---|
| Discovery before building: what we know, what we assume, what is still open | Facts (`F`), inferences (`INF`) and open questions (`QA`) in the case brief |
| Write the business rules before the screens | Business rules (`RN`) with IDs that the code and the tests use |
| Entities, and server actions that the screens call | A data store in memory, and tRPC procedures (`task.create`, `task.update`, …) |
| Check the form data on the screen and again on the server | One Zod schema for the form and the API |
| Read the platform's request logs: each call, how long it took, and its error | A tRPC middleware that logs every call as JSON, and the **API logs** page. It never logs what the user typed |
| Load the screen data on the server before the screen opens | The server renders the first page of tasks; then the browser loads the rest |
| A theme and reusable UI blocks | Design tokens and shadcn/ui components with the new style |
| A pipeline to publish between environments | GitHub Actions (CI) and a Docker image |
| Acceptance tests with business users | A UAT plan in plain language and a report of the run |

**What was new for me** (where I spent most of my learning time): how Next.js decides between
static and dynamic pages, React Server Components, tRPC types from the server to the browser, the
TanStack Query cache, and automated tests with Vitest, React Testing Library and Playwright.

## What the case asks and how Doers does it

| The case asks for | How Doers does it |
|---|---|
| A Next.js 15 app with a tRPC backend | Next.js 15 (App Router) and tRPC v11, with types from end to end |
| Tasks in memory, with `id`, `titulo`, `descricao`, `dataCriacao` | A store in memory; the field names are in English (see [Field names](#field-names)) |
| Create, list, update and delete | tRPC procedures `task.create`, `task.list`, `task.update`, `task.delete` (and `task.byId`) |
| No task without a title; clear errors | One Zod schema checks the form and the server; errors like "Task not found." with a request id |
| A list page with SSR | The server renders the first 10 tasks into the HTML; the page is never cached as static |
| Delete from the list, with feedback | A confirmation dialog, then "Task deleted" (or a clear error with "Try again") |
| A create / edit form with hooks and validation | React Hook Form with the shared Zod schema, character counters and field errors |
| Loading, success and error states | Skeletons, "Saving…", toasts and error messages in plain English |
| Bonus: infinite scroll | Cursor pagination, 10 tasks at a time, "No more tasks" at the end |
| Bonus: comments and a README | Comments explain the decisions (with links to the ADRs), and this README |

**Extras that I decided during the requirements:** soft delete (a deleted task is hidden forever,
but stays in memory), an "updated on" date, a button that creates 50 sample tasks, API logs,
Docker, CI, and a limit of 1,000 tasks.

## Tests

**123 unit, integration and component tests** pass (they cover 99% of the lines in the server and
shared code), and **22 end-to-end tests** pass. The [CI workflow](.github/workflows/ci.yml) runs
all of them on every push, together with lint, type check, formatting, the build, a security
check of the packages and the Docker build.

| Layer | Tool | What it checks |
|---|---|---|
| Unit | Vitest | Schema rules, store rules, cursor, sample generator, log buffer |
| Integration | Vitest + tRPC server caller | Every procedure with the real middleware and errors, on an empty store |
| Component | Vitest + React Testing Library | Form, list, delete dialog, logs page — connected to the **real router** through tRPC `localLink`, not to mocks |
| End-to-end | Playwright + axe | Full flows in Chromium on the production build: SSR, create/edit/delete, infinite scroll, logs, accessibility (WCAG A/AA), keyboard only, phone screen, 1,000 tasks |

I planned every test before the code, in the
[automated test strategy](docs/04-testing/test-strategy.md).

### User acceptance tests (UAT)

Automated tests check the code. The UAT checks that **a person can use the app**. It has 26 cases
in plain language ("click", "type", "you should see"), in the
[UAT plan](docs/04-testing/uat-test-plan.md). In the
[first full run](docs/04-testing/uat-run-2026-12-08.md), 26 of 26 cases passed. The run found
one bug (the infinite scroll stopped on very tall screens); I fixed it and added tests for it.
The main cases:

| Case | What the person does | What should happen |
|---|---|---|
| TC-001 | Creates a task with a title and a description | "Task created"; the task is first in the list, with its creation date |
| TC-002 | Saves a task with no title, or only spaces | "Title is required." under the field; nothing is saved |
| TC-006 | Creates a task, closes the tab and opens the app again (production build) | The new task is on top: the page never shows old data |
| TC-008 | Edits the title of a task | "Task updated"; the creation date does not change and "Updated on" appears |
| TC-012 / TC-013 | Deletes a task, then opens its old edit address | The task leaves the list; the address shows "Task not found" |
| TC-015 / TC-017 | Creates 50 sample tasks, then scrolls to the end | 10 tasks at a time, no repeats, then "No more tasks" |
| TC-019 | Reaches 1,000 tasks and tries to add more | A clear "Storage limit reached" message; nothing changes |
| TC-022 | Creates "Call Maria about the contract" and opens the API logs | The call is in the logs, but the word "Maria" is not |
| TC-023 / TC-024 | Uses the app on a small phone screen, then with the keyboard only | Everything works; no sideways scroll; the focus is always visible |

## How it works

```mermaid
flowchart LR
  B[Browser<br/>React + TanStack Query] -->|tRPC over HTTP| H["Route handler<br/>/api/trpc"]
  P[Server Components<br/>pages] -->|tRPC server caller, no HTTP| M
  H --> M[Logging middleware]
  M --> R[tRPC router<br/>task.*, logs.*]
  R --> S[(Store in memory)]
  M --> L[JSON logs on stdout<br/>+ last 500 in memory]
  P -->|first page, hydrated| B
```

The main decisions. Each one has an [Architecture Decision Record](docs/03-architecture/README.md)
(ADR) that explains it:

- **tRPC is the only API** ([ADR-001](docs/03-architecture/adr/ADR-001-trpc-api.md)). Zod checks
  every input. Dates travel as real `Date` values (superjson).
- **The list page is rendered on the server for every request, then the browser takes over**
  ([ADR-002](docs/03-architecture/adr/ADR-002-list-rendering.md)). The tasks are in memory, not
  in a `fetch`, so Next.js cannot see when they change. Without `dynamic = "force-dynamic"`,
  Next.js would build the page once, empty, and it would never change in production.
- **The store is in memory, behind an interface**
  ([ADR-003](docs/03-architecture/adr/ADR-003-in-memory-store.md)). It lives on `globalThis`, so
  it survives hot reload. To use a database, you only need one new class.
- **Soft delete** ([ADR-004](docs/03-architecture/adr/ADR-004-soft-delete.md)): a deleted task
  gets a `deletedAt` date and is "not found" everywhere. `deletedAt` is never sent to the browser.
- **Cursor pagination** ([ADR-005](docs/03-architecture/adr/ADR-005-cursor-pagination.md)): no
  task appears twice, even when new tasks are created during the scroll.
- **One Zod schema for the form and the server**
  ([ADR-007](docs/03-architecture/adr/ADR-007-form-state.md)), used by React Hook Form.
- **API logs** ([observability](docs/03-architecture/observability.md)): one tRPC middleware
  writes one JSON line per call to stdout (pino) and keeps the last 500 calls for the `/logs`
  page. It never logs the text of a task, only its length.
- **No serverless deploy** ([ADR-008](docs/03-architecture/adr/ADR-008-no-serverless-demo.md)):
  on hosts like Vercel, pages and API calls run in separate functions, and each one has its own
  memory. So data in memory does not stay the same between requests. Run the app on your
  computer or with Docker.

All the procedures and their inputs and errors are in
[api-contract.md](docs/03-architecture/api-contract.md).

<details>
<summary><b>Why Next.js 15?</b></summary>

The case asks for "Next.js (v15)" and also for "the latest versions". Next.js 16 already exists,
but I used **Next.js 15**, the version the case names, in its latest patch (15.5). Next.js 15
comes with a PostCSS version that has a known high-risk security issue. An npm `overrides` entry
uses the fixed PostCSS version, so `npm audit` finds 0 problems.

</details>

### Field names

The code uses English names. This table shows the names from the case:

| Code | Case | Notes |
|---|---|---|
| `id` | `id` | A UUID that the system creates |
| `title` | `titulo` | Required, 1 to 120 characters (spaces at the start and end are removed) |
| `description` | `descricao` | Optional, up to 1,000 characters (empty becomes `null`) |
| `createdAt` | `dataCriacao` | Set by the system; it never changes |
| `updatedAt` | — | Added: changes on every edit |
| `deletedAt` | — | Added for the soft delete; never sent to the browser |

<details>
<summary><b>Project structure</b></summary>

```
src/
  app/                  pages (/, /tasks/new, /tasks/[id]/edit, /logs) and the tRPC route
  features/tasks/       task list, card, form, delete dialog, sample button, hooks
  features/logs/        API logs page
  components/           header, page header, shared UI (shadcn/ui with the design tokens)
  server/tasks/         store, cursor, errors, sample content
  server/trpc/          tRPC setup, context, error formatter, logging middleware, routers
  server/logging/       pino logger, log buffer, log entry helpers
  shared/               Zod schemas, limits and types for the server and the browser
  trpc/                 tRPC client (browser) and server helpers (prefetch + hydration)
tests/e2e/              Playwright tests
docs/                   discovery, requirements, design system, architecture, tests, decision log
```

</details>

### Limits

- **Memory only** (the case asks for it): the data is gone when the server restarts. The store
  keeps at most **1,000 tasks**, deleted ones included, to protect the server memory.
- **No login**: one person uses the app. There are no users or permissions.
- **No public demo link**: see ADR-008 above.

## Glossary of IDs

The documents give an ID to every fact, rule, decision and test. With IDs, a requirement, a test
and a line of code can point to each other, and nothing gets lost between the steps.

| ID | What it is | Why it matters |
|---|---|---|
| `F-NN` | **Fact** — something the case says in writing | It is the base of everything. A fact is not discussed again |
| `INF-NN` | **Inference** — something that follows from the case, but is not written in it | It keeps guesses visible, so we check them instead of taking them as true |
| `QA-NN` | **Open question** — a gap that the case does not answer, and the decision for it | Each decision is made once, on purpose, and written down with its reason |
| `RF-XXX-NN` | **Functional requirement** — something the user can do (for example, create a task) | It says *what* the app must do. Each one has acceptance criteria and tests |
| `RN-NN` | **Business rule** — a rule the system always follows (for example, "a title is required") | Rules are the most tested part. The same ID is in the code, the tests and the UAT |
| `RNF-NN` | **Non-functional requirement** — a quality target with a number (for example, the list answers in less than 500 ms) | It turns words like "fast" or "accessible" into something we can measure and test |
| `TEL-NN` | **Screen** — one page of the app, with all its states (loading, empty, error) | No screen state is forgotten in the design or in the tests |
| `ADR-NNN` | **Architecture Decision Record** — one important technical decision, with the options I did not choose | It explains *why* the code is like this, to the reviewer and to the next developer |
| `AT-NN` | **Automated test scenario** — a planned test, in one of five groups (normal use, wrong input, business rule, edge case, failure) | Tests are planned before the code, so the code is written to pass them |
| `TC-NNN` | **User acceptance test case** — steps in plain language that a person follows | It checks that a person, not only the code, can do the job |
| `BL-NN` | **Backlog item** — one piece of the build, with its requirements and tests | It gives the build order. Each item became one commit |
| `DEF-NN` | **Defect** — a bug found in the UAT | Each bug is written down with its cause and its fix |

## Documentation

| Document | What it has |
|---|---|
| [docs/process.md](docs/process.md) | The steps of the project and their status |
| [docs/01-discovery/case-brief.md](docs/01-discovery/case-brief.md) | What the case asks, one fact per line |
| [docs/02-requirements/requirements.md](docs/02-requirements/requirements.md) | Requirements, business rules, quality targets and screens |
| [docs/02-requirements/open-questions.md](docs/02-requirements/open-questions.md) | The questions the case did not answer, and the decisions |
| [docs/design/design-system.md](docs/design/design-system.md) | Colors, fonts, components and screen states ([visual preview](docs/design/preview.html)) |
| [docs/03-architecture/](docs/03-architecture/README.md) | Technical rules, design, data model, API contract, logs and ADRs |
| [docs/04-testing/](docs/04-testing/README.md) | Automated test strategy, UAT plan and UAT results |
| [docs/05-backlog.md](docs/05-backlog.md) | The build order, each item with its tests |
| [docs/decision-log.md](docs/decision-log.md) | Every step and decision, in date order |

All the data in this repository and in the sample tasks is **made up**.
