# ADR-006 — In-memory data on the public Vercel demo

- **Status:** partly replaced. The Vercel demo and its banner were dropped by
  [ADR-008](ADR-008-no-serverless-demo.md); the 1,000-task storage limit (decision 3) is still in force.
- **Date:** 2026-12-08
- **Requirements:** F-02, QA-10, QA-14, RNF-09, RNF-10, RN-13

## Context

The case asks for in-memory data (F-02). The candidate also wants a public demo on Vercel
(QA-10). On Vercel, the server code runs as **functions**: an instance starts when a request
arrives and stops after some idle time. Each instance has **its own memory**. So, on the demo:

- after a few minutes without visits, all tasks and logs disappear;
- if two instances are running, one request can see tasks that another request cannot.

The same is true for the `/logs` page (RN-13): it shows only what reached the instance that
answered.

There is also a **misuse risk**: the demo is public and has no login, so anyone can click
"Generate 50 sample tasks" many times and fill the memory.

## Decision

1. **Keep the in-memory store on Vercel and be transparent about it.** The README and a small
   banner in the app (only when the app runs on Vercel) say: *"Demo: data is kept in memory and
   may reset at any time. Run it locally or with Docker for a stable session."*
2. The **reference way to evaluate** the app is **local or Docker** (RNF-01, RNF-09), where one
   process keeps all data while it runs.
3. **Storage limit (new rule RN-14):** the store keeps at most **1,000 tasks**, deleted
   ones included. When the limit is reached, `task.create` and `task.generateSamples` return
   a clear error ("Storage limit reached: the demo keeps at most 1,000 tasks.") and change
   nothing. This protects the process memory on the public demo.
4. Console logs (stdout) are complete on Vercel too: they go to the Vercel "Runtime Logs"
   panel, even when the `/logs` page only shows one instance.

## Options considered

| Option | Why not chosen |
|---|---|
| External store on Vercel (Redis / Vercel KV) only in production | Breaks "in memory" (F-02), needs an account and a secret, and makes production different from local. |
| No public demo | Against QA-10. |

## Consequences

- ✅ Same code everywhere; the case requirement is respected.
- ✅ The reviewer knows what to expect on the demo.
- ⚠️ The demo can lose data between visits. This is documented, not hidden.
- ⚠️ RN-14 adds one more error path to test.
