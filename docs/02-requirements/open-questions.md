# Open questions

Decisions that the case does not answer. Each question had a **recommendation**; the
**Decision** column records what was chosen. When a question is answered, the affected documents
are updated in the same change, and a line is added to the [decision log](../decision-log.md).

**Status:** all questions (QA-01 to QA-15) answered on 2026-12-08 by the candidate.

| ID | Question | Recommendation | Decision (2026-12-08) |
|---|---|---|---|
| QA-01 | What is the **name** of the system and of the repository? | Decide before the first commit. | **Doers**. Repository: `doers-task-manager`. |
| QA-02 | **Next.js 15** (written in the case) or **the latest version** (16)? | Next.js 15. | **Next.js 15**, the version named in the case. The README explains the choice and says that version 16 exists. Closes contradiction C-1. |
| QA-03 | Field names in the code: the case's Portuguese names or English names? | English, with a mapping table in the README. | **English** (`title`, `description`, `createdAt`), with a table in the README that maps them to `titulo`, `descricao`, `dataCriacao`. |
| QA-04 | Language of the **screens**? | English. | **English.** |
| QA-05 | Maximum length of the **title** and the **description**? | 120 / 1,000 characters. | **Title: 120 characters. Description: 1,000 characters.** |
| QA-06 | **Order** of the list and **page size** for the infinite scroll? | Newest first; 10 per page. | **Newest first; 10 tasks per page.** |
| QA-07 | Ask for **confirmation** before deleting? | Yes, a confirmation dialog. | **Yes, a confirmation dialog.** Also: **delete is a soft delete** — the task is marked as deleted (it gets a deletion date) instead of being removed from memory. A deleted task **disappears from every screen forever** and cannot be restored. On screen, the action is called **"Delete"**, as in the case. |
| QA-08 | Show an **"updated at"** date? | No. | **Yes.** Each task has an `updatedAt` date, set by the system. The task card shows it when the task was edited at least once. |
| QA-09 | Start the app with **example tasks**? | Yes, about 25 in development mode. | **The app starts empty.** A button lets **anyone who wants to test** generate **50 fictitious tasks** at once. |
| QA-10 | Which **extras** beyond the case? | Docker + GitHub Actions; deploy only if there is time. | **All three:** GitHub Actions (lint, type check, tests), **Docker**, and a **public deploy on Vercel**. **Revised (2026-12-08):** the Vercel deploy was dropped, see [ADR-008](../03-architecture/adr/ADR-008-no-serverless-demo.md). |
| QA-11 | **Test tools**? | Vitest + React Testing Library + Playwright. | **Vitest + React Testing Library** (unit, integration, components) and **Playwright** (end-to-end). |
| QA-12 | **UI library**? | Tailwind CSS + a few shadcn/ui components. | **Tailwind CSS + shadcn/ui.** |
| QA-13 | Language of the **documentation**? | English. | **English.** |

## Added after the first round

| ID | Question | Recommendation | Decision (2026-12-08) |
|---|---|---|---|
| QA-15 | How do we **keep usage logs**, especially of the API calls? | Three layers, all fed by one tRPC middleware: (1) structured JSON logs on the console (stdout) with the `pino` library; (2) the last 500 log entries kept in memory; (3) a `/logs` page that shows them. No file logs and no external service. No per-task history. | **Approved as recommended.** See RN-12, RN-13, RF-TSK-09 and RNF-11 in [requirements.md](requirements.md). |

Options that were **not** chosen for QA-15, and why:

- **Log file on disk:** the disk is read-only on Vercel, and the file is lost when a Docker
  container is removed.
- **External monitoring service:** needs an account and a secret key, which does not fit a
  public repository or the deadline.
- **History of each task** (created / edited / deleted events): a new feature with its own
  screen; left out to keep the app simple (F-22).

## Details decided while answering

These follow from the answers above. They were chosen to keep the app simple ("less is more").

| # | Detail | Comes from |
|---|---|---|
| D-1 | The "generate sample tasks" button appears in the **empty state** of the list and, as a secondary button, **on the list page**. Each click adds 50 new fictitious tasks. | QA-09 |
| D-2 | Sample tasks get creation dates **spread over the past days** (newest first), so the order of the list is easy to see. All titles and descriptions are fictitious. | QA-06, QA-09, F-21 |
| D-3 | A deleted task is treated as **"not found"** by every operation: it cannot be opened, edited or deleted again. | QA-07, RN-05 |
| D-4 | When a task is created, `updatedAt` is the same as `createdAt`. The card shows "Updated on…" only when the two dates are different. | QA-08 |

## Raised during the architecture step

| ID | Question | Why it matters |
|---|---|---|
| QA-14 | On **Vercel**, the server runs as functions that start and stop on demand, and each instance has its own memory. In-memory data can disappear or differ between requests. How do we handle this in the public demo? | The case asks for in-memory storage (F-02), but the public deploy (QA-10) may show missing tasks. **Decided (2026-12-08), see [ADR-006](../03-architecture/adr/ADR-006-in-memory-on-vercel.md):** keep memory, show a demo banner, recommend local/Docker for evaluation, and add a **1,000-task** storage limit (RN-14). No other hosting option is planned. **Revised (2026-12-08):** tested on Vercel, pages and the API do not even share memory, so the public demo was dropped ([ADR-008](../03-architecture/adr/ADR-008-no-serverless-demo.md)); the storage limit stays. |
