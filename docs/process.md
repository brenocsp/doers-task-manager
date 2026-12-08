# How this project is built

The project follows a **spec-driven** process: first we write down what was asked, then the
requirements, then the architecture and the test plans, and only then the code. Each step
produces a document, and each document points back to the one before it. This way every line
of code can be traced to a requirement, and every requirement to the case.

## Steps

| # | Step | Output | Status |
|---|---|---|---|
| 1 | **Discovery** — list the facts of the case, the inferences and the contradictions | [case-brief.md](01-discovery/case-brief.md) | done |
| 2 | **Requirements** — functional requirements, business rules, non-functional requirements, screens | [requirements.md](02-requirements/requirements.md) | done |
| 3 | **Open questions** — decisions the case does not answer | [open-questions.md](02-requirements/open-questions.md) | done |
| 3b | **Design system** — colors, fonts, spacing, components and the look of each screen state | [design/design-system.md](design/design-system.md), [design/preview.html](design/preview.html) | done |
| 4 | **Architecture** — technical rules, high-level design, data model, API contract, decision records | [03-architecture/](03-architecture/README.md) | done |
| 5 | **Test plans** — automated test strategy and user acceptance test plan | [04-testing/](04-testing/README.md) | done |
| 6 | **Backlog** — small tasks, in order, each with its acceptance scenarios | [05-backlog.md](05-backlog.md) | done |
| 7 | **Implementation** — test first, then code, one task at a time | `src/`, `tests/` | done: 123 unit/integration/component tests, 22 E2E tests; UAT run: 26 of 26 passed |
| 8 | **Review** — security and code review, run the UAT, final README | [decision-log.md](decision-log.md) (BL-18) | done: automated checks; UAT run on 2026-12-08, 26 of 26 passed ([results](04-testing/uat-run-2026-12-08.md)) |

## Rules for every step

1. **No invented facts.** If something is not in the case, it is an inference (`INF-NN`) or an
   open question (`QA-NN`).
2. **Clear language.** Short sentences. Every technical term is explained the first time. A
   rule ID never replaces the rule: write the rule, then the ID in parentheses.
3. **Tests are planned before code.** The happy path alone does not close a task: invalid
   input, rule violations and edge cases are tested too.
4. **One line in the [decision log](decision-log.md)** at the end of each step.
5. **Fictitious data only.** The repository is public: no personal data, passwords or tokens.

## ID vocabulary

| Prefix | Meaning | Where it is created |
|---|---|---|
| `F-NN` | Fact written in the case | case-brief.md |
| `INF-NN` | Inference (follows from the case, not written in it) | case-brief.md |
| `QA-NN` | Open question | open-questions.md |
| `MOD-XXX` | Module | requirements.md |
| `RF-XXX-NN` | Functional requirement | requirements.md |
| `RN-NN` | Business rule | requirements.md |
| `RNF-NN` | Non-functional requirement (with a number to check) | requirements.md |
| `TEL-NN` | Screen | requirements.md |
| `ADR-NNN` | Architecture decision record | 03-architecture/adr/ |
| `TC-NNN` | User acceptance test case | 04-testing/uat-test-plan.md |

Design tokens (for example `navy-900`, `primary`) are defined in design/design-system.md.
