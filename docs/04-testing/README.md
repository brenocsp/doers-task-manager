# Testing

The project has **two kinds of tests**. They answer different questions, so they live in
different documents.

| | Automated tests | User acceptance tests (UAT) |
|---|---|---|
| Question it answers | "Does the code do what it should, every time?" | "Can a person use the app to do their job?" |
| Who runs it | The computer: on every change and in CI | A person, following written steps |
| Written as | Code (Vitest, React Testing Library, Playwright) | Steps in plain language ("click", "type") |
| File | [test-strategy.md](test-strategy.md) | [uat-test-plan.md](uat-test-plan.md) |
| Size | 64 scenarios (`AT-01` to `AT-64`) in 4 layers | 26 test cases (`TC-001` to `TC-026`) in 7 features |

- **test-strategy.md** — the test layers (unit, integration, component, end-to-end), the
  conventions, and a scenario matrix for every requirement, in five categories: happy path,
  invalid input, business rule, edge case and failure. Each scenario names the file and the test
  that will cover it. It ends with the CI pipeline.
- **uat-test-plan.md** — test cases organized by feature, each with goal, preconditions, steps,
  expected result and a Passed/Failed field; a table showing which case checks each business
  rule; the test data (all fictitious); the environment; and an execution summary to sign.
- **[uat-run-2026-12-08.md](uat-run-2026-12-08.md)** — the results of the first full UAT run:
  26 of 26 passed, one defect found and fixed (DEF-01), and four observations.
