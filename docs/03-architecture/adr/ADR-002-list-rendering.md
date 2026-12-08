# ADR-002 — List page: dynamic SSR + hydrated infinite query

- **Status:** accepted
- **Date:** 2026-12-08
- **Requirements:** F-10, F-18, RF-TSK-02 (scenario 3), RF-TSK-07, RNF-04

## Context

The list page must be rendered on the server (SSR) with the first tasks already in the HTML
(F-10). It must also load more tasks while the user scrolls (F-18), and a task created a moment
ago must appear when the page is opened again (RF-TSK-02, scenario 3).

In the Next.js App Router, a page is **static by default**: it is rendered once at build time.
A page becomes dynamic only when it uses request data (cookies, headers, search parameters) or
a `fetch` without cache. Our data comes from an in-memory store, not from `fetch`, so Next.js
cannot see that it changes. Without a decision, the list would be built once, empty, at build
time, and new tasks would never appear in production (they would appear in development, which
hides the problem).

## Decision

1. The list page (and the edit and logs pages) export `dynamic = 'force-dynamic'`. Every request
   renders the page again on the server.
2. The page is a **Server Component**. It **prefetches the first page** (10 tasks) with the
   tRPC server helpers and passes the result to the browser through TanStack Query
   **hydration** (`HydrationBoundary`). The HTML already contains the 10 tasks.
3. In the browser, a Client Component uses `useInfiniteQuery` on `task.list`. It starts from the
   hydrated first page and loads the next pages with a **cursor** when a sentinel element at the
   end of the list becomes visible (`IntersectionObserver`).
4. After a create, update, delete or "generate samples", the client **invalidates** the
   `task.list` query, so the list shows fresh data.

## Options considered

| Option | Why not chosen |
|---|---|
| Static page + revalidation (ISR) | Data would be old for some seconds; the case asks for SSR. |
| Client-side rendering only (fetch in the browser) | The case asks for SSR; first paint would be empty. |
| Pass the first page as props, and a separate client state | Two sources of truth for the same data; harder to invalidate. |
| Offset pagination (`page=2`) | If a task is created while the user scrolls, items move and appear twice. A cursor does not have this problem (see ADR-005). |

## Consequences

- ✅ The first 10 tasks are in the HTML (testable: the end-to-end test reads the HTML before
  JavaScript runs).
- ✅ One cache (TanStack Query) for the list, both for SSR data and for later pages.
- ⚠️ Every visit renders on the server. With an in-memory store this is fast (RNF-04: under
  500 ms with 1,000 tasks, because only one page is rendered).
