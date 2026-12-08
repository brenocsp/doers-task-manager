# Project context for AI coding agents

## What this is

**Doers**, a task manager (create, list, edit, soft delete) built with Next.js 15 and tRPC, with
tasks kept in memory. It is the practical part of a technical case. Read [docs/process.md](docs/process.md)
first.

## How to work in this repository

- **Follow the steps in `docs/process.md`.** Do not write application code before the
  architecture and the test plans are approved.
- **Sources of truth, in order:** `docs/02-requirements/requirements.md` →
  `docs/03-architecture/` → `docs/04-testing/`. If code and docs disagree, stop and ask.
- **Do not invent requirements.** Anything not in the docs becomes a new line in
  `docs/02-requirements/open-questions.md`.
- **Test first.** Before writing production code for a requirement, list its test scenarios
  (happy path, invalid input, business rule violation, edge case, server failure).
- **Every step adds one line** to `docs/decision-log.md`.
- **Language:** all code, comments and documentation in English. Short sentences; explain
  each technical term the first time.
- **Public repository:** never add secrets, tokens or real personal data. All data is
  fictitious.
- **Ask before** committing, pushing, installing global tools or deleting files.
- **Commits:** one commit per backlog item, made only when tests, lint and type check pass;
  Conventional Commits messages (`feat:`, `fix:`, `docs:`, `chore:`, `ci:`); no AI co-author
  trailer; never rewrite or backdate history.
