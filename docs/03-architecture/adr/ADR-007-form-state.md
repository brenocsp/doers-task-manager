# ADR-007 — Form state with React Hook Form and a shared Zod schema

- **Status:** accepted
- **Date:** 2026-12-08
- **Requirements:** F-13, F-14, F-15, RN-01, RN-02, RN-08, RF-TSK-06

## Context

The case asks for a create/edit form built with **functional components and hooks** (F-14),
with validation that blocks an empty title (F-15). The same rules must also run on the server
(RN-08).

## Decision

- **One Zod schema** (`taskInputSchema` in `src/shared/task-schema.ts`) defines the rules: title
  trimmed, 1 to 120 characters; description trimmed, up to 1,000 characters, empty becomes
  `null`. The tRPC procedures use it as `input`, and the form uses it through `zodResolver`.
- The form is **one Client Component** (`TaskForm`) used by the "New task" and "Edit task"
  pages. Its state is handled by the **`useForm` hook** from React Hook Form, plus our own
  hook **`useTaskFormSubmit`**, which wraps the tRPC mutation (create or update), the loading
  state, the success toast, the redirect and the server error message.
- Server validation errors are mapped back to the fields (`setError`), so a rule broken on
  the server shows under the right field.

## Options considered

| Option | Why not chosen |
|---|---|
| `useState` for each field + manual validation | More code, and the rules would be written twice (form and server). |
| Formik | Older, larger, and less used with Zod. |
| Server Actions with `useActionState` | Does not use tRPC, which the case requires for the operations. |

## Consequences

- ✅ The rules exist in one place and are tested once (unit tests on the schema).
- ✅ Still "functional components and hooks", as the case asks: `useForm` plus a custom hook.
- ⚠️ One more dependency (React Hook Form + resolver).
