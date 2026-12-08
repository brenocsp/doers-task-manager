# ADR-001 — tRPC as the only API layer

- **Status:** accepted (required by the case)
- **Date:** 2026-12-08
- **Requirements:** F-03, F-05, F-07, RNF-02

## Context

The case asks for a backend "exposed via tRPC" (F-03). The frontend and the backend are both
TypeScript and live in the same Next.js project. Only this web app uses the API.

## Decision

All operations (tasks, sample data, logs) are **tRPC procedures** in one router. There are no
REST endpoints. The browser calls them through one Next.js Route Handler
(`/api/trpc/[trpc]`). Pages rendered on the server call the same procedures directly, without
HTTP, through a **server caller**.

We use **tRPC v11** with its TanStack React Query integration, **Zod** for input validation and
**superjson** so that dates travel as `Date` objects, not strings.

## Options considered

| Option | Why not chosen |
|---|---|
| REST Route Handlers + OpenAPI | Not what the case asks. Needs types written twice or generated. |
| Next.js Server Actions only | Not what the case asks. Less control over errors and logging. |
| GraphQL | Too heavy for 7 operations and one client. |

## Consequences

- ✅ End-to-end types: a change in a procedure breaks the frontend build if the frontend was
  not updated (RNF-02).
- ✅ One place for validation, errors and logging (middleware).
- ⚠️ Only TypeScript clients can use the API with types. A public API would need REST/OpenAPI
  later (out of scope).
