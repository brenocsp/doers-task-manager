# ADR-003 — In-memory store behind a repository interface

- **Status:** accepted
- **Date:** 2026-12-08
- **Requirements:** F-02, INF-02, RNF-03

## Context

The case asks to keep tasks in memory, without a database (F-02). In development, Next.js reloads
modules when code changes; a simple module variable would be reset on every reload. A real
product would later move to a database.

## Decision

- A `TaskRepository` **interface** defines the operations: `list`, `getById`, `create`,
  `update`, `softDelete`, `createMany`, `countActive`.
- `InMemoryTaskRepository` implements it with a `Map<string, Task>`.
- One instance is created per server process and stored on `globalThis`, so it survives hot
  reload in development.
- The tRPC procedures receive the repository through the **tRPC context**. Tests create a new,
  empty repository for each test, with a fake clock and a fake id generator.
- Business rules (trim, limits, dates, soft delete, "not found") live in the repository
  methods, so they are tested without HTTP.

## Options considered

| Option | Why not chosen |
|---|---|
| Plain array in a module | Lost on every hot reload; hard to isolate in tests. |
| SQLite in memory | Adds a dependency and SQL; the case says memory is enough. |
| External store (Redis) | Not "in memory"; needs a secret and a service. |

## Consequences

- ✅ Each test starts clean and is deterministic (fake clock and ids).
- ✅ Changing to a database later means writing one new class that implements the interface.
- ⚠️ Data is lost on restart (accepted, INF-02).
- ⚠️ Node.js runs JavaScript on one thread, and every repository method is synchronous, so two
  requests cannot change the same task at the same time inside one process.
