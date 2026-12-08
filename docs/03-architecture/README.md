# Architecture

**How** Doers is built. Read the files in this order.

| File | What it contains |
|---|---|
| [tech-rules.md](tech-rules.md) | The stack and versions, folder structure, code conventions, API and error rules, frontend, testing, security, logging and CI rules. Every rule says which requirement or ADR asks for it. |
| [hld.md](hld.md) | High-level design: context and container diagrams (C4), the main flows (SSR list, infinite scroll, create/edit, delete, samples, logs), how each non-functional requirement is met, trust boundaries and risks. |
| [data-model.md](data-model.md) | The `Task` entity, its storage, the cursor, the sample tasks, and the `LogEntry` record. |
| [api-contract.md](api-contract.md) | Every tRPC procedure: input, output, errors and the requirement it serves. |
| [observability.md](observability.md) | The logging middleware: fields, levels, what is never logged, the 500-entry buffer, the `/logs` page and its limits. |

## Architecture Decision Records (ADR)

One short file per important decision, with the options that were rejected.

| ADR | Decision | Status |
|---|---|---|
| [ADR-001](adr/ADR-001-trpc-api.md) | tRPC as the only API layer | accepted |
| [ADR-002](adr/ADR-002-list-rendering.md) | List page: dynamic SSR + hydrated infinite query | accepted |
| [ADR-003](adr/ADR-003-in-memory-store.md) | In-memory store behind a repository interface | accepted |
| [ADR-004](adr/ADR-004-soft-delete.md) | Soft delete with `deletedAt` | accepted |
| [ADR-005](adr/ADR-005-cursor-pagination.md) | Cursor pagination, newest first | accepted |
| [ADR-006](adr/ADR-006-in-memory-on-vercel.md) | In-memory data on the public Vercel demo (QA-14) + 1,000-task storage limit | demo part replaced by ADR-008; limit in force |
| [ADR-007](adr/ADR-007-form-state.md) | Form state with React Hook Form and a shared Zod schema | accepted |
| [ADR-008](adr/ADR-008-no-serverless-demo.md) | No public serverless demo: run locally or with Docker | accepted |
