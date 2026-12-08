# ADR-004 — Soft delete with `deletedAt`

- **Status:** accepted
- **Date:** 2026-12-08
- **Requirements:** QA-07, RN-05, RN-06, RN-10, RF-TSK-04

## Context

The candidate decided that "Delete" must not remove the task. The task is kept in memory, marked
as deleted, and never shown again (QA-07).

## Decision

- `Task` has a `deletedAt: Date | null` field. `null` means active.
- `task.delete` sets `deletedAt` to the current date. It does not change `updatedAt`.
- **Every read and write filters out deleted tasks.** `getById`, `update` and `softDelete`
  on a deleted task throw the same "not found" error as an id that never existed (RN-05). This
  way a client cannot tell whether a task was deleted or never existed.
- `deletedAt` is **never sent to the client**. The API output type does not contain it.

## Options considered

| Option | Why not chosen |
|---|---|
| Hard delete (`Map.delete`) | Against the candidate's decision. |
| `status: 'active' \| 'deleted'` field | Loses the date; `deletedAt` gives both the state and the date. |
| Move deleted tasks to a second map | Two structures to keep in sync for no gain. |

## Consequences

- ✅ One filter in the repository covers every screen and operation.
- ⚠️ Deleted tasks still use memory. The storage limit in ADR-006 counts them too.
