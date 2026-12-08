# Backlog

Small tasks, **in the order they will be built**. Each task lists the requirements it delivers,
the automated scenarios (`AT-NN`, from [test-strategy.md](04-testing/test-strategy.md)) that must
pass, and when it is done. A task is **done** only when its tests pass, lint and type check are
clean, and one line is added to the [decision log](decision-log.md).

- **Order:** first everything the case requires (Must), then the bonus and the candidate's
  requests (Should), then quality and delivery extras.
- **Estimate:** hours of focused work with AI assistance. They are a guide, not a promise.
- **Status (2026-12-08):** BL-01 to BL-16, BL-18 and BL-19 are done; BL-17 (Vercel demo) was dropped after a test on Vercel showed that in-memory data is not shared between pages and API calls (ADR-008); BL-20 is the candidate's.
- **Cut line:** the deadline is 2026-12-08, 23:59. If time runs out, items are cut from the
  **bottom** of the list. Phase A alone already answers the whole case.

## Phase A — What the case requires (Must)

| # | Task | Delivers | Tests that must pass | Done when | Est. |
|---|---|---|---|---|---|
| BL-01 | **Project setup.** Next.js 15 + React 19 + TypeScript strict; ESLint + Prettier; Tailwind v4 + shadcn/ui init; fonts (Geist, Spectral) and design tokens as CSS variables; Vitest + RTL + jsdom; Playwright config with the `main`, `fresh` and `load` projects; npm scripts; `.env.example`; `server-only`. | RNF-01, RNF-02, design system | AT-61 | `npm run dev` shows an empty page with the navy header; `lint`, `typecheck` and `test` pass | 1.0 h |
| BL-02 | **Shared task schema.** `task-schema.ts` with the Zod schemas and the limit constants; `task-types.ts`. | RN-01, RN-02, RN-08 | AT-03, AT-06, AT-07, AT-08 | Unit tests pass | 0.5 h |
| BL-03 | **In-memory repository.** `TaskRepository` interface and `InMemoryTaskRepository` with injected clock and id generator: create, getById, update, softDelete, list with cursor, countActive, createMany, storage limit. | RN-03 to RN-07, RN-09, RN-10, RN-14, ADR-003/004/005 | AT-16, AT-25, AT-40 + unit tests for the limit | Unit tests pass; coverage of the file ≥ 80% | 1.0 h |
| BL-04 | **tRPC foundation.** `init.ts` (context with repository, request id and source; error formatter), Route Handler `/api/trpc`, server helpers (prefetch, hydrate, caller), client provider and query client, superjson. | ADR-001, RNF-07 | AT-36 | A test procedure can be called from a Server Component and from the browser | 1.0 h |
| BL-05 | **Task router.** `task.list`, `task.byId`, `task.create`, `task.update`, `task.delete`. | RF-TSK-01 to RF-TSK-05 (server side), RN-05, RN-14 | AT-01, AT-05, AT-12, AT-15, AT-19 to AT-22, AT-26, AT-27, AT-32, AT-33, AT-38, AT-39, AT-46 | Integration tests pass | 1.0 h |
| BL-06 | **App shell.** Layout with header (app name, "API logs" link, "New task"), shadcn/ui components (Button, Input, Textarea, Label, AlertDialog, Skeleton, Sonner) styled with tokens, `error.tsx`, `not-found.tsx`. | Design system, RF-TSK-06 | — (covered by later component and E2E tests) | Pages render with the design tokens at 360 px and desktop | 0.5 h |
| BL-07 | **List page (SSR).** `/` with `force-dynamic`, prefetch of the first page and hydration; `TaskList`, `TaskCard` (dates, "Updated on…"), empty state. | RF-TSK-02, ADR-002 | AT-13, AT-14, AT-17 (component), AT-18 | Component tests pass; E2E `ssr.spec.ts` passes on a production build | 1.0 h |
| BL-08 | **Task form.** `TaskForm` (React Hook Form + shared schema, counters), `useTaskFormSubmit`, pages `/tasks/new` and `/tasks/[id]/edit` (with "Task not found"). | RF-TSK-01, RF-TSK-03, RF-TSK-05, RF-TSK-06, ADR-007 | AT-02, AT-04, AT-09, AT-10, AT-11, AT-23, AT-24, AT-34, AT-35 | Component and E2E tests pass | 1.5 h |
| BL-09 | **Delete.** `DeleteTaskDialog`, `useDeleteTask`, cache update, success and error toasts with "Try again". | RF-TSK-04, RF-TSK-06, RN-10 | AT-28, AT-29, AT-30, AT-31, AT-37 | Component and E2E tests pass | 0.75 h |

**Phase A total: about 8.25 h.**

## Phase B — Bonus and candidate's requests (Should)

| # | Task | Delivers | Tests that must pass | Done when | Est. |
|---|---|---|---|---|---|
| BL-10 | **Infinite scroll.** `useInfiniteQuery` on `task.list` starting from the hydrated page; sentinel with `IntersectionObserver`; "Loading more…" skeleton and "No more tasks". | RF-TSK-07 | AT-41 | E2E passes on the `fresh` project | 0.75 h |
| BL-11 | **Sample tasks.** `sample-tasks.ts` (fictitious content, dates in the last 14 days), `task.generateSamples`, "Generate 50 sample tasks" button in the empty state and on the list. | RF-TSK-08, RN-11, RN-14 | AT-42 to AT-45, AT-47 | Integration, unit and E2E tests pass | 0.75 h |
| BL-12 | **API logs.** pino logger, `LogBuffer`, logging middleware on every procedure, `logs.list`, `/logs` page (summary + table, empty state, phone layout), `x-request-id` header. | RF-TSK-09, RN-12, RN-13, RNF-11 | AT-48 to AT-56 | All logging tests pass; `/logs` shows calls | 1.5 h |

**Phase B total: about 3 h.**

## Phase C — Quality and delivery

| # | Task | Delivers | Tests that must pass | Done when | Est. |
|---|---|---|---|---|---|
| BL-13 | **README and comments.** How to run (≤ 3 commands), Docker, tests, field-name mapping, why Next.js 15, decisions (links to ADRs), limits of the demo, project structure. Review code comments for the main decisions. | F-19, RNF-01 | UAT TC-025 | A person runs the app only by reading the README | 0.5 h |
| BL-14 | **CI.** GitHub Actions workflow: install, lint, typecheck, tests with coverage gate, build, E2E, `npm audit`. | RNF-08, RNF-03 | AT-61, AT-62 | The workflow passes on GitHub | 0.5 h |
| BL-15 | **Quality E2E.** Accessibility (axe + keyboard), 360 px layout, load test with 1,000 tasks. | RNF-04, RNF-05, RNF-06 | AT-57 to AT-60 | E2E passes on `main` and `load` | 0.75 h |
| BL-16 | **Docker.** Multi-stage `Dockerfile` (standalone output, non-root user), `docker-compose.yml`, `.dockerignore`. | RNF-09 | UAT TC-026 | `docker compose up` serves the app on port 3000 | 0.5 h |
| BL-17 | ~~**Vercel demo.**~~ **Dropped (ADR-008).** Demo banner when `VERCEL` is set; deploy; URL in the README. **Needs the candidate's Vercel account.** | RNF-10, ADR-006 | UAT TC-027 | The public URL works and shows the banner | 0.5 h |
| BL-18 | **Final review.** Security and code review (inputs, errors, no secrets, no real data, no `any`), run the UAT, mark the docs as done, final decision-log line. | RNF-07, F-21 | All AT; UAT TC-001 to TC-027 | UAT summary filled in; no open issue | 0.75 h |

**Phase C total: about 3.5 h.**

## Delivery (candidate)

| # | Task | Who |
|---|---|---|
| BL-19 | Create the **public GitHub repository** `doers-task-manager`, push the code, check that the CI passes. | Candidate (needs the GitHub account) |
| BL-20 | Send the form with the **PDF of Part 1** (named as the recruiting e-mail asks) and the **repository link**, before 23:59. | Candidate |

## Cut order if time runs out

Cut from the bottom, in this order, and write the cut in the README ("Not done and why"):

1. BL-17 Vercel demo
2. BL-15 Quality E2E (keep the accessibility check if possible)
3. BL-16 Docker
4. BL-12 `/logs` page (keep the console logs)

Never cut: Phase A, BL-13 (README), BL-14 (CI), and BL-19/BL-20 (delivery).
