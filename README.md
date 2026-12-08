# Doers

**Doers** is a small task manager built with **Next.js 15** and **tRPC**. You can create, list,
edit and delete tasks. The tasks are kept in the server memory. Anyone can generate 50 fictitious
tasks with one click to try the app, and every API call is logged and shown on an "API logs" page.

This project is the practical part of a technical case. It was built step by step: requirements,
design, architecture and test plans first, then the code, test first. All the documents are in
[`docs/`](#documentation).

![Task list](docs/screenshots/task-list.png)

## Features

| Case requirement | How Doers does it |
|---|---|
| Next.js 15 app with a tRPC backend | Next.js 15 (App Router) + tRPC v11, with end-to-end types |
| Tasks in memory, with `id`, `titulo`, `descricao`, `dataCriacao` | In-memory repository; field names in English (see [Field names](#field-names)) |
| Create, list, update and delete | tRPC procedures `task.create`, `task.list`, `task.update`, `task.delete` (+ `task.byId`) |
| No task without a title; meaningful errors | One Zod schema checks the form and the server; errors such as "Task not found." with a request id |
| List page with SSR | The first 10 tasks are rendered on the server and are in the HTML; the page is never cached as static |
| Delete from the list with feedback | Confirmation dialog, then "Task deleted" (or a clear error with "Try again") |
| Create / edit form with hooks and validation | React Hook Form + the shared Zod schema, character counters, field errors |
| Loading, success and failure states | Skeletons, "Saving…", toasts, error messages in plain English |
| Bonus: infinite scroll | Cursor pagination, 10 tasks at a time, "No more tasks" at the end |
| Bonus: comments and README | Comments explain the decisions (with links to the ADRs); this README |

Extra, decided during the requirements: soft delete (a deleted task is hidden forever but kept in
memory), an "updated on" date, a button to generate 50 fictitious tasks, API usage logs, Docker,
CI and a 1,000-task storage limit.

| Form validation | Delete confirmation | API logs | Phone |
|---|---|---|---|
| ![Form](docs/screenshots/task-form-validation.png) | ![Delete](docs/screenshots/delete-dialog.png) | ![Logs](docs/screenshots/api-logs.png) | ![Phone](docs/screenshots/task-list-mobile.png) |

## How to run

You need **Node.js 22 or newer**. No environment variable is needed.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. The app starts empty: click **Generate 50 sample tasks** to try it.

### With Docker

No Node.js needed:

```bash
docker compose up
```

Open <http://localhost:3000>. Logs: `docker compose logs -f`.

### Production build

```bash
npm run build
npm start
```

> Data is kept in memory, as the case asks: it resets when the server restarts.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / production server |
| `npm test` | Unit, integration and component tests (Vitest) |
| `npm run test:coverage` | Same, with coverage (fails below 80% of lines in server and shared code) |
| `npm run test:e2e` | End-to-end tests (Playwright) on the production build — run `npm run build` first, and `npx playwright install chromium` the first time |
| `npm run lint` / `npm run typecheck` / `npm run format:check` | Code quality checks |

## Tests

**123 unit, integration and component tests** (99% of lines covered in server and shared code)
and **21 end-to-end tests** pass.

| Layer | Tool | What it covers |
|---|---|---|
| Unit | Vitest | Schema rules, repository rules, cursor, sample generator, log buffer |
| Integration | Vitest + tRPC server caller | Every procedure with the real middleware and errors, on a fresh in-memory repository; the HTTP handler |
| Component | Vitest + React Testing Library | Form, list, delete dialog, logs page — wired to the **real router** through tRPC `localLink`, not mocks |
| End-to-end | Playwright + axe | Full flows in Chromium on the production build: SSR without JavaScript, create/edit/delete, infinite scroll, logs, accessibility (WCAG A/AA), keyboard only, 360 px layout, 1,000-task load test |

Every test scenario was planned before the code: see the
[automated test strategy](docs/04-testing/test-strategy.md). A person can also follow the
[user acceptance test plan](docs/04-testing/uat-test-plan.md) (27 cases in plain language).

The [CI workflow](.github/workflows/ci.yml) runs lint, type check, formatting, tests with the
coverage gate, the build, the end-to-end tests and a dependency audit on every push, and checks
that the Docker image builds.

## How it works

```mermaid
flowchart LR
  B[Browser<br/>React + TanStack Query] -->|tRPC over HTTP| H["Route handler<br/>/api/trpc"]
  P[Server Components<br/>pages] -->|tRPC server caller, no HTTP| M
  H --> M[Logging middleware]
  M --> R[tRPC router<br/>task.*, logs.*]
  R --> S[(In-memory repository)]
  M --> L[stdout JSON logs<br/>+ last 500 in memory]
  P -->|first page, hydrated| B
```

Main decisions (each one has an [Architecture Decision Record](docs/03-architecture/README.md)):

- **tRPC as the only API** ([ADR-001](docs/03-architecture/adr/ADR-001-trpc-api.md)). Inputs
  are validated with Zod; dates travel as `Date` with superjson.
- **The list page is dynamic SSR + hydration**
  ([ADR-002](docs/03-architecture/adr/ADR-002-list-rendering.md)). Tasks live in memory, not in a
  `fetch`, so Next.js cannot see that they change. Without `dynamic = "force-dynamic"` the page
  would be built once, empty, and never change in production. The server prefetches the first
  page and the browser continues with `useInfiniteQuery`.
- **In-memory repository behind an interface**
  ([ADR-003](docs/03-architecture/adr/ADR-003-in-memory-store.md)). Kept on `globalThis` so it
  survives hot reload; a database could replace it with one new class.
- **Soft delete** ([ADR-004](docs/03-architecture/adr/ADR-004-soft-delete.md)): a deleted task
  gets a `deletedAt` date and is "not found" everywhere; `deletedAt` is never sent to the client.
- **Cursor pagination** ([ADR-005](docs/03-architecture/adr/ADR-005-cursor-pagination.md)): no
  repeated tasks when new ones are created while scrolling.
- **One Zod schema for the form and the server**
  ([ADR-007](docs/03-architecture/adr/ADR-007-form-state.md)), used by React Hook Form.
- **API usage logs** ([observability](docs/03-architecture/observability.md)): one tRPC middleware
  writes a JSON line per call to stdout (pino) and keeps the last 500 calls for the
  [`/logs`](#features) page. The text of a task is never logged, only its length.

The full contract of every procedure is in [api-contract.md](docs/03-architecture/api-contract.md).

### Why Next.js 15?

The case asks for "Next.js (v15)" and also for "the latest versions". Next.js 16 already exists,
but this project uses **Next.js 15**, the version named in the case, with its latest patch
release (15.5). Next.js 15 bundles a PostCSS version with a known high-severity advisory; an npm
`overrides` entry pins the fixed PostCSS release, so `npm audit` reports 0 vulnerabilities.

### Field names

The code uses English names. This table maps them to the names used in the case:

| Code | Case | Notes |
|---|---|---|
| `id` | `id` | UUID generated by the system |
| `title` | `titulo` | Required, 1 to 120 characters (spaces at the ends are removed) |
| `description` | `descricao` | Optional, up to 1,000 characters (empty becomes `null`) |
| `createdAt` | `dataCriacao` | Set by the system, never changes |
| `updatedAt` | — | Added: changes on every edit |
| `deletedAt` | — | Added: delete is a soft delete; never sent to the client |

## Project structure

```
src/
  app/                  pages (/, /tasks/new, /tasks/[id]/edit, /logs) and the tRPC route
  features/tasks/       task list, card, form, delete dialog, sample button, hooks
  features/logs/        API logs page
  components/           header, page header, shared UI (shadcn/ui restyled with design tokens)
  server/tasks/         repository, cursor, errors, sample content
  server/trpc/          tRPC setup, context, error formatter, logging middleware, routers
  server/logging/       pino logger, log buffer, log entry helpers
  shared/               Zod schemas, limits and types used by server and browser
  trpc/                 tRPC client (browser) and server helpers (prefetch + hydration)
tests/e2e/              Playwright tests
docs/                   requirements, design system, architecture, test plans, decision log
```

## Limits

- **Memory only** (case requirement): data resets when the server restarts. The store keeps at
  most **1,000 tasks**, deleted ones included, to protect the server memory.
- **No login**: one person uses the app; there are no users or permissions.
- **Public demo on Vercel** ([ADR-006](docs/03-architecture/adr/ADR-006-in-memory-on-vercel.md)):
  each serverless instance has its own memory, so data can reset or differ between requests. The
  app shows a banner about this when it runs on Vercel. For a stable session, run it locally or
  with Docker. To deploy: import the repository on vercel.com with the default Next.js settings;
  no environment variable is needed.

## Documentation

| Document | What it says |
|---|---|
| [docs/process.md](docs/process.md) | The steps of the project and their status |
| [docs/01-discovery/case-brief.md](docs/01-discovery/case-brief.md) | What the case asks, one fact per line |
| [docs/02-requirements/requirements.md](docs/02-requirements/requirements.md) | Functional and non-functional requirements, business rules, screens |
| [docs/02-requirements/open-questions.md](docs/02-requirements/open-questions.md) | Decisions not answered by the case, and the answers |
| [docs/design/design-system.md](docs/design/design-system.md) | Colors, fonts, components and screen states ([visual preview](docs/design/preview.html)) |
| [docs/03-architecture/](docs/03-architecture/README.md) | Technical rules, high-level design, data model, API contract, logging and ADRs |
| [docs/04-testing/](docs/04-testing/README.md) | Automated test strategy and user acceptance test plan |
| [docs/05-backlog.md](docs/05-backlog.md) | The build order, each task with its tests |
| [docs/decision-log.md](docs/decision-log.md) | Every step and decision, in date order |

## Data

All data in this repository and in the sample generator is **fictitious**.
