# Technical rules

The rules every piece of code must follow. Each rule says where it comes from (a requirement,
a decision or an ADR). If a rule and the code disagree, the code is wrong.

## 1. Stack

Exact versions are pinned in `package-lock.json` when the project is created (latest patch of
each major version at that moment).

| Area | Choice | Source |
|---|---|---|
| Runtime | **Node.js 22 or newer** (`engines: >=22`; Node.js 20 reached end of life in April 2026). Developed with Node.js 26. | RNF-01 |
| Package manager | npm (comes with Node.js; nothing extra to install) | RNF-01 |
| Framework | **Next.js 15.5** (App Router) + **React 19.1** | QA-02 |
| Language | **TypeScript** in `strict` mode | RNF-02 |
| API | **tRPC v11** + `@trpc/tanstack-react-query` + **TanStack Query v5** + **superjson** | F-03, ADR-001 |
| Validation | **Zod 4** (one schema shared by form and server) | RN-08, ADR-007 |
| Forms | **React Hook Form** + `@hookform/resolvers/zod` | F-14, ADR-007 |
| Styling | **Tailwind CSS v4** + **shadcn/ui** (Radix primitives; Button, Input, Textarea, Label, AlertDialog, Skeleton, Sonner) + Lucide icons; class names merged with the `cn` package | QA-12, design system |
| Fonts | Geist + Spectral through `next/font/google` | design system §3 |
| Logging | **pino** (JSON to stdout) | QA-15 |
| Unit / integration / component tests | **Vitest 5** (two projects: `node` for `*.test.ts`, `dom`/jsdom for `*.test.tsx`) + **React Testing Library** + `@testing-library/user-event` | QA-11 |
| End-to-end tests | **Playwright** (Chromium) + `@axe-core/playwright` for accessibility | QA-11, RNF-05 |
| Lint / format | ESLint (`next/core-web-vitals` + `typescript-eslint`) + Prettier | RNF-08 |
| CI | GitHub Actions | QA-10, RNF-08 |
| Container | Docker (multi-stage, Next.js `standalone` output) + `docker-compose.yml` | QA-10, RNF-09 |

## 2. Folder structure

```
src/
  app/                          Next.js routes (pages and the tRPC route handler)
    layout.tsx                  fonts, providers, header, toaster
    page.tsx                    TEL-01 task list (force-dynamic, prefetch + hydration)
    tasks/new/page.tsx          TEL-02 new task
    tasks/[id]/edit/page.tsx    TEL-03 edit task (+ not-found.tsx)
    logs/page.tsx               TEL-04 API logs
    api/trpc/[trpc]/route.ts    tRPC HTTP endpoint
    error.tsx, not-found.tsx
    globals.css                 design tokens (Tailwind theme)
    shadcn-tailwind.css         Tailwind variants and keyframes copied from shadcn (no CLI dependency)
  server/                       code that runs only on the server
    trpc/init.ts                tRPC setup: error formatter, logging middleware, publicProcedure
    trpc/context.ts             context: repository, logger, log buffer, request id, source
    trpc/http-handler.ts        fetch adapter + x-request-id header
    trpc/domain-errors.ts       domain error → tRPC error code
    trpc/routers/               app-router, task-router, logs-router
    tasks/                      repository interface + in-memory implementation, cursor,
                                domain errors, sample content, per-process store
    logging/                    pino logger, LogBuffer (last 500), log entry + summary helpers
  trpc/                         tRPC client setup
    query-client.ts             TanStack Query client factory (superjson hydration)
    react.tsx                   provider and useTRPC for Client Components
    server.tsx                  server helpers: prefetch, HydrateClient, server caller
  features/
    tasks/components/           TaskList, TaskCard, TaskForm, DeleteTaskDialog, EmptyState,
                                GenerateSamplesButton
    tasks/hooks/                useTaskFormSubmit, useDeleteTask, useIsVisible
    logs/components/            LogsView (summary, per-procedure table, recent calls)
  components/                   AppHeader, PageHeader, MessagePanel, LocalDateTime
  components/ui/                shadcn/ui components, restyled with the design tokens
  shared/                       code used by server and client: Zod schemas and limits, types
  lib/                          small helpers (date formatting)
  test/                         test helpers: fakes, renderWithTrpc, IntersectionObserver fake
tests/e2e/                      Playwright tests
```

Rules:

- `src/server/**` is imported **only** by server code. Each file there starts with
  `import 'server-only'`, so a wrong import breaks the build.
- `features/*` does not import from another feature.
- Tests live **next to the file they test** (`task-schema.test.ts`), except end-to-end tests
  (`tests/e2e/`).

## 3. Code conventions

| Rule | Source |
|---|---|
| TypeScript `strict: true`, `noUncheckedIndexedAccess: true`. No `any`; use `unknown` and narrow it. | RNF-02 |
| File names in `kebab-case`; React components in `PascalCase`; hooks start with `use`. | — |
| Named exports only, except where Next.js requires a default export (pages, layouts). | — |
| Business limits are constants in `shared/task-schema.ts` (`TITLE_MAX = 120`, `DESCRIPTION_MAX = 1000`, `PAGE_SIZE = 10`, `SAMPLE_BATCH = 50`, `STORE_MAX_TASKS = 1000`, `LOG_BUFFER_SIZE = 500`). No magic numbers elsewhere. | RN-01, RN-02, RN-07, RN-11, RN-13, ADR-006 |
| Comments explain **why**, not what. Each ADR decision in the code has a short comment with the ADR id. | F-19 |
| Commits follow Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`). | — |

## 4. API and errors

| Rule | Source |
|---|---|
| Every procedure has a Zod `input`. Inputs are validated on the server even when the form already did it. | RN-08, RNF-07 |
| Errors use `TRPCError` codes only: `BAD_REQUEST` (invalid input), `NOT_FOUND` (missing or deleted task), `PRECONDITION_FAILED` (storage limit), `INTERNAL_SERVER_ERROR` (unexpected). | F-09, RN-05, ADR-006 |
| The error formatter adds `requestId` and, for Zod errors, `fieldErrors`. It **removes the stack trace** from responses in production. | RNF-07, RNF-11 |
| Messages for the user are short and in plain English ("Task not found."). Technical details go only to the server log. | RF-TSK-06 |
| The output type never contains `deletedAt`. | ADR-004 |

## 5. Frontend

| Rule | Source |
|---|---|
| Pages are Server Components. Only components with state, effects or events use `'use client'`. | ADR-002 |
| Pages that read the store export `dynamic = 'force-dynamic'`. | ADR-002 |
| Server data in the browser comes only from tRPC + TanStack Query. No global state library. | ADR-001 |
| After any mutation, invalidate the affected queries (`task.list`, `task.byId`, `logs.list`). | ADR-002 |
| Colors, fonts, radius and spacing come only from the design tokens (CSS variables). No hex colors in components. | design system |
| Every action shows loading, success and error states; buttons are disabled while pending. | RF-TSK-06 |
| Accessibility: labels on fields, `aria-invalid` + `aria-describedby` on errors, focus moves to the first error, dialogs trap focus, toasts use `role="status"` / `role="alert"`. | RNF-05 |
| Layout works from 360 px wide. | RNF-06 |

## 6. Testing

| Rule | Source |
|---|---|
| Tests are planned **before** the code: each requirement has scenarios in the categories happy path, invalid input, business rule violation, edge case and failure. A category that does not apply is written as "not covered (reason)". | process |
| Layers: **unit** (schemas, repository, cursor, log buffer, sample generator), **integration** (tRPC procedures through a server caller with a fresh repository), **component** (form, list, dialog with mocked tRPC), **end-to-end** (Playwright on a production build). | QA-11 |
| Tests use a **fake clock** and **fake id generator**; no test depends on the real time or on random values. | ADR-003 |
| Coverage: **at least 80% of lines** in `src/server/**` and `src/shared/**`. CI fails below this. | RNF-03 |
| One command runs everything: `npm test` (unit, integration, component); `npm run test:e2e` (end-to-end). | RNF-03 |

## 7. Security

| Rule | Source |
|---|---|
| No secrets in the repository. The app needs **no** environment variables to run; optional ones are listed in `.env.example` (`LOG_LEVEL`). | F-21, RNF-07 |
| All sample and test data is fictitious. | F-21 |
| Never log titles or descriptions, only their length. | RN-12 |
| React escapes text by default; `dangerouslySetInnerHTML` is forbidden. | RNF-07 |
| The store has a size limit (1,000 tasks, RN-14) to protect the server memory. | ADR-006 |
| Dependencies: `npm audit --audit-level=high` runs in CI. | RNF-08 |

## 8. Logging

| Rule | Source |
|---|---|
| Only the tRPC logging middleware writes API logs. Procedures do not call the logger for normal calls. | QA-15 |
| Levels: `info` for `ok`, `warn` for client errors (`BAD_REQUEST`, `NOT_FOUND`, `PRECONDITION_FAILED`), `error` for `INTERNAL_SERVER_ERROR` (with stack trace, server only). | RNF-11 |
| Details in [observability.md](observability.md). | — |

## 9. Build, CI and deploy

| Rule | Source |
|---|---|
| Scripts: `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `test:coverage`, `test:e2e`, `format`. | RNF-01 |
| CI on every push and pull request: install → lint → typecheck → test with coverage → build → end-to-end tests → `npm audit`. | RNF-08 |
| Docker: multi-stage build with `NEXT_OUTPUT=standalone` (turns on Next.js `output: 'standalone'` only for the image; `next start` and the E2E tests use the normal output), runs as a non-root user, exposes port 3000. `docker compose up` starts the app. | RNF-09 |
| No serverless deploy: in-memory data needs one long-running process. | ADR-008 |
