# ADR-008 — No public serverless demo

- **Status:** accepted (decided by the candidate on 2026-12-08); replaces the Vercel part of
  [ADR-006](ADR-006-in-memory-on-vercel.md)
- **Date:** 2026-12-08
- **Requirements:** F-02, QA-10, QA-14, RNF-01, RNF-09, RNF-10

## Context

ADR-006 kept the in-memory store on a public Vercel demo and showed a banner saying that data
"may reset at any time". After the deploy, a test on the real Vercel URL showed a bigger problem
than a reset:

- **The page and the API run in different functions, each with its own memory.** A task created
  through the API was found by the API, but its edit page (rendered on the server) answered
  404, five times in a row.
- **Instances are replaced.** On the `/logs` page, the oldest entry was a `task.delete` that
  failed with `NOT_FOUND`: the 50 sample tasks had been created on an earlier instance.

For a person trying the demo, this looks like a bug: after a reload the list can be empty, and
"Edit" can show "Task not found". A banner cannot make that clear.

## Decision

1. **No public serverless deploy.** The app is run **locally** (`npm run dev` or
   `npm run build && npm start`) or with **Docker** (`docker compose up`). In both, one Node.js
   process keeps all data while it runs, as the case expects (F-02).
2. **The demo banner is removed** from the code, with its test.
3. **RNF-10 (public demo) is dropped**, and so are BL-17 and the UAT case TC-027.
4. The **1,000-task storage limit** of ADR-006 (RN-14) **stays**: it still protects the memory of
   the one process.

## Options considered

| Option | Why not chosen |
|---|---|
| Keep Vercel and make the page read data through the app's own API over HTTP | Page and API would share one function's memory, but instances still change, so data would still disappear. It adds code that only exists for one host. |
| Keep Vercel with a clearer banner | The demo would still look broken to the person evaluating it. |
| External store (Redis / Vercel KV) | Breaks "in memory" (F-02) and needs an account and a secret. |

## Consequences

- ✅ What the reviewer runs behaves the same as the tests: one process, consistent data.
- ✅ Less code: no host-specific banner.
- ⚠️ There is no link to try the app without running it. Docker makes this one command.
