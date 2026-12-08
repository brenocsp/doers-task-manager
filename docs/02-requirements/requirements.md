# Requirements

This file says **what the system must do**, without talking about code. It is the base for the
architecture, the automated tests and the user acceptance tests (UAT).

- **Status:** approved on 2026-12-08, after the answers in
  [open-questions.md](open-questions.md) (QA-01 to QA-13).
- **Sources:** facts `F-NN` and inferences `INF-NN` from
  [case-brief.md](../01-discovery/case-brief.md).

## 1. Product in one paragraph

**Doers** is a small web app to **create, see, edit and delete tasks** (QA-01). One person uses
it, without login. The tasks live in the server memory, so they are lost when the server
restarts. Anyone who wants to test the app can generate 50 fictitious tasks with one click. The
goal is to show a simple, working and well-tested full-stack app with Next.js 15 and tRPC (F-01,
F-03, F-22, QA-02).

### Scope

| In scope | Out of scope |
|---|---|
| Create, list, edit and delete (soft delete) tasks | Login, users and permissions |
| List page rendered on the server (SSR) | Saving data in a database |
| Form with validation and clear messages | Task status (done / not done), due dates, tags |
| Infinite scroll on the list (bonus) | Search and filters |
| Button to generate 50 fictitious tasks | Restoring a deleted task |
| API usage logs: console, memory and a `/logs` page | Log files, external monitoring services, history of each task |
| README, documentation, UAT and automated tests | |
| CI (GitHub Actions) and Docker | A public serverless deploy (ADR-008) |

## 2. Module

There is only one module: **MOD-TSK — Tasks**. It owns the task data and all the operations
on it.

### Task fields

The code uses English names; the case's Portuguese names are shown for reference (QA-03).

| Field (code) | Name in the case | Type | Required | Who fills it | Rule |
|---|---|---|---|---|---|
| `id` | `id` | text (UUID) | yes | the system | RN-03 |
| `title` | `titulo` | text, max 120 characters | yes | the user | RN-01 |
| `description` | `descricao` | text, max 1,000 characters | no | the user | RN-02 |
| `createdAt` | `dataCriacao` | date and time | yes | the system | RN-04 |
| `updatedAt` | — (added, QA-08) | date and time | yes | the system | RN-09 |
| `deletedAt` | — (added, QA-07) | date and time, empty while the task is active | no | the system | RN-10 |

## 3. Business rules

| ID | Rule | Source |
|---|---|---|
| RN-01 | The title is required. Spaces at the start and end are removed before checking, so a title with only spaces is empty. The title has at most **120 characters** (QA-05). | F-06, F-08 |
| RN-02 | The description is optional. An empty description is saved as "no description". It has at most **1,000 characters** (QA-05). | F-06 |
| RN-03 | The system creates the id. It is unique and never changes. | F-06 |
| RN-04 | The system sets the creation date when the task is created. Editing a task does not change it. | F-06 |
| RN-05 | When an operation receives an id that does not exist, **or the id of a deleted task**, the system answers **"Task not found"** and changes nothing. | F-09, QA-07 |
| RN-06 | The list shows only **active** tasks (not deleted), **newest first** by creation date. | INF-03, QA-06, QA-07 |
| RN-07 | The list loads **10 tasks at a time**. | F-18, INF-03, QA-06 |
| RN-08 | The same rules RN-01 and RN-02 are checked in the browser and on the server. The server check is the one that protects the data. | INF-04 |
| RN-09 | The system sets the "updated" date. When a task is created, it is the same as the creation date. Every successful edit changes it to the current date. The task shows "Updated on…" only when it is different from the creation date. | QA-08 |
| RN-10 | **Delete is a soft delete.** The system does not remove the task from memory: it sets the deletion date. From that moment the task never appears again on any screen and cannot be restored. | QA-07 |
| RN-11 | The sample generator creates **50 fictitious tasks** per click. Titles and descriptions come from a fixed list of made-up content (no real people or companies). Their creation dates are spread over the past days, so the list order is easy to see. | QA-09, F-21 |
| RN-12 | **Every API call is logged**, also the calls made by the server while it renders a page (SSR). The only exception is reading the logs themselves (`logs.list`): it is not API usage, and logging it would fill the logs page with its own refreshes. Each log entry has: date and time, request id, procedure name (for example `task.update`), type (query or mutation), source (`http` or `ssr`), duration in milliseconds, result (`ok` or the error code) and, when there is one, the task id. **The title and the description are never logged**: only their length. Technical details of an error (stack trace) go only to the server log, never to the screen. | QA-15, RNF-07 |
| RN-13 | The app keeps the **last 500 log entries** in memory. When a new entry arrives and there are already 500, the oldest one is removed. | QA-15 |
| RN-14 | The store keeps at most **1,000 tasks**, deleted ones included. When the limit is reached, creating a task or generating samples fails with the message "Storage limit reached: the demo keeps at most 1,000 tasks." and nothing changes. Generating samples also fails when the 50 new tasks would pass the limit. | QA-14, ADR-006, RNF-07 |

## 4. Functional requirements

Each requirement uses the **EARS** pattern ("When…, the system shall…"; "If…, then the system
shall…"), so it has one clear trigger and one observable result. Priority uses **MoSCoW**:
Must (required by the case), Should (bonus in the case), Could (nice to have).

Each requirement has acceptance scenarios in the **Given / When / Then** format. These
scenarios become the automated tests and the UAT cases.

### RF-TSK-01 — Create a task · Must

**When** the user submits the form with a valid title, **the system shall** create the task
with a new id and the current date, and show it in the list.
Sources: F-07, F-08, F-13. Rules: RN-01, RN-02, RN-03, RN-04.

| # | Given | When | Then |
|---|---|---|---|
| 1 | the user is on the "New task" page | they type the title "Buy coffee" and submit | the task is saved with an id and a creation date, the user goes to the list and sees "Task created" |
| 2 | the user is on the "New task" page | they leave the title empty (or only spaces) and submit | the form is not sent and the message "Title is required" appears under the title |
| 3 | someone calls the create operation directly, without the form | the title is empty | the server rejects the request with a validation error and no task is saved |

### RF-TSK-02 — List tasks · Must

**When** the user opens the list page, **the system shall** show the active tasks already
rendered by the server (SSR), with title, description, creation date and, if the task was
edited, the updated date.
Sources: F-07, F-10, F-11. Rules: RN-06, RN-07, RN-09.

| # | Given | When | Then |
|---|---|---|---|
| 1 | there are 3 tasks | the user opens the list page | the 3 tasks are in the HTML sent by the server, newest first |
| 2 | there are no active tasks | the user opens the list page | the page shows "No tasks yet", a button to create the first task and a button to generate sample tasks |
| 3 | a task was created a moment ago | the user opens or reloads the list page | the new task is in the list (the page is not stuck in an old version) |

### RF-TSK-03 — Edit a task · Must

**When** the user changes the title or the description of a task and submits the form,
**the system shall** save the changes, keep the id and the creation date, and set the updated
date to now.
Sources: F-07, F-13, INF-01. Rules: RN-01, RN-02, RN-04, RN-05, RN-09.

| # | Given | When | Then |
|---|---|---|---|
| 1 | a task "Buy coffee" exists | the user opens "Edit", changes the title to "Buy tea" and submits | the list shows "Buy tea" with "Updated on…", the creation date did not change, and the message "Task updated" appears |
| 2 | the user is editing a task | they clear the title and submit | the form is not sent and "Title is required" appears |
| 3 | the task was deleted in another tab | the user submits the edit form | the message "Task not found" appears and nothing is saved |

### RF-TSK-04 — Delete a task · Must

**When** the user confirms the delete action on a task in the list, **the system shall** mark
the task as deleted (soft delete), remove it from the list and show a success message.
Sources: F-07, F-12, QA-07. Rules: RN-05, RN-10.

| # | Given | When | Then |
|---|---|---|---|
| 1 | the task "Buy coffee" is in the list | the user clicks "Delete" and confirms in the dialog | the task leaves the list, "Task deleted" appears, and the task still exists in memory with a deletion date |
| 2 | the confirmation dialog is open | the user clicks "Cancel" or presses Esc | the dialog closes and the task stays in the list |
| 3 | the task was already deleted in another tab | the user deletes it again | the message "Task not found" appears and the list is updated |
| 4 | the server does not answer | the user deletes a task | the task stays in the list and an error message appears with the option to try again |
| 5 | a task was deleted | the user opens its edit address or reloads the list | the edit page shows "Task not found" and the task is not in the list |

### RF-TSK-05 — Open one task for editing · Must

**When** the user opens the edit page of a task, **the system shall** load that task and fill
the form with its current values.
Sources: F-13, INF-01. Rules: RN-05.

| # | Given | When | Then |
|---|---|---|---|
| 1 | a task exists | the user opens its edit page | the form shows its title and description |
| 2 | the id in the address does not exist | the user opens the edit page | the page shows "Task not found" and a link back to the list |

### RF-TSK-06 — Show the state of each action · Must

**While** an action is running (loading, saving, deleting), **the system shall** show that it
is working and block a second click. **When** the action ends, **the system shall** show a
success or an error message.
Sources: F-16, F-17.

| # | Given | When | Then |
|---|---|---|---|
| 1 | the user submits the form | the server is still working | the submit button shows "Saving…" and cannot be clicked again |
| 2 | the server returns an error | the action ends | a message explains the problem in simple words (no technical details) |
| 3 | an action succeeds | the action ends | a short success message appears and disappears by itself |

### RF-TSK-07 — Load more tasks while scrolling · Should (bonus)

**When** the user scrolls to the end of the list and there are more tasks, **the system
shall** load the next page of tasks and add it to the end of the list.
Sources: F-18, INF-03. Rules: RN-06, RN-07.

| # | Given | When | Then |
|---|---|---|---|
| 1 | there are 25 tasks | the user opens the list | the first 10 tasks appear |
| 2 | the first 10 tasks are visible | the user scrolls to the end | the next 10 tasks are added, with a small "Loading…" while they load |
| 3 | all tasks are visible | the user scrolls to the end | nothing else loads and the list shows "No more tasks" |

### RF-TSK-08 — Generate sample tasks · Should (candidate's request)

**When** the user clicks "Generate 50 sample tasks", **the system shall** create 50 fictitious
tasks and show the first page of the list.
Sources: QA-09, F-21. Rules: RN-11.

| # | Given | When | Then |
|---|---|---|---|
| 1 | the app has no tasks | the user clicks "Generate 50 sample tasks" in the empty state | the list shows the first 10 of 50 new tasks, newest first, and "50 sample tasks added" appears |
| 2 | the list already has tasks | the user clicks the button again | 50 more tasks are added, so the total grows by 50 |
| 3 | sample tasks were generated | someone reads them | every title and description is made-up content, with no real people, companies or personal data |

### RF-TSK-09 — See the API usage logs · Should (candidate's request)

**When** the user opens the "API logs" page, **the system shall** show the most recent API calls,
newest first, and a short summary: total calls, error rate and average duration per procedure.
Sources: QA-15. Rules: RN-12, RN-13.

| # | Given | When | Then |
|---|---|---|---|
| 1 | the user created, edited and deleted a task | they open the "API logs" page | the table shows `task.create`, `task.update` and `task.delete` with time, source, duration and result `ok` |
| 2 | the user tried to edit a deleted task | they open the "API logs" page | the call appears with result `NOT_FOUND`, and the error rate in the summary is above 0% |
| 3 | a task with the title "Call Maria about the contract" was created | someone reads the logs (page or console) | the title text does not appear anywhere; only its length is shown |
| 4 | there are more than 500 calls | the user opens the "API logs" page | only the last 500 calls are shown |

## 5. Non-functional requirements

Each item has a number, so it can be checked.

| ID | Quality | Requirement | How we check it |
|---|---|---|---|
| RNF-01 | Simplicity to run | A new developer runs the app with **at most 3 commands** from the README, on Node.js 22 LTS or newer (Node.js 20 reached end of life in April 2026). | Follow the README on a clean machine. |
| RNF-02 | Type safety | The TypeScript check runs in **strict mode with 0 errors**, and the code has no `any`. | Type check and lint commands in CI. |
| RNF-03 | Automated tests | All automated tests run with **one command**. Business logic on the server has **at least 80% line coverage**. | Test command with coverage report. |
| RNF-04 | Performance | With 1,000 tasks in memory, the list page answers in **less than 500 ms** on a local machine, because it only renders one page of tasks. | Automated test or manual measure. |
| RNF-05 | Accessibility | Every field has a label, every button can be used with the keyboard, and messages are read by screen readers. Basic WCAG 2.2 AA. | Manual check plus an automated accessibility check in an end-to-end test. |
| RNF-06 | Responsive layout | The pages work at **360 px** wide (phone) without horizontal scroll. | Manual check in the UAT. |
| RNF-07 | Security | The server validates **all** inputs. Error messages never show stack traces. The repository has **no secrets and no real personal data**. | Tests for invalid input; review before publishing (F-21). |
| RNF-08 | Code quality | Lint, type check and tests run automatically on every push and pull request. | GitHub Actions pipeline (QA-10). |
| RNF-09 | Portability | The app runs in a container with **one command** (`docker compose up`), without installing Node.js. | Run the command on a clean machine (QA-10). |
| RNF-10 | ~~Public demo~~ | **Dropped on 2026-12-08** ([ADR-008](../03-architecture/adr/ADR-008-no-serverless-demo.md)): on serverless hosts, in-memory data is not shared between pages and API calls. | — |
| RNF-11 | Observability | Every API call writes **one JSON line** to the console (stdout) with the fields of RN-12. Logging adds **less than 5 ms** to a call. Error messages on screen show the request id, so a problem can be found in the logs. | Automated test of the logging middleware; read the console during the UAT. |

## 6. Screens and states

Four screens. Each screen has a loading, an empty (when it applies), an error and a success
state.

| ID | Screen | Address | Requirements | States |
|---|---|---|---|---|
| TEL-01 | Task list | `/` | RF-TSK-02, RF-TSK-04, RF-TSK-06, RF-TSK-07, RF-TSK-08 | list, empty ("No tasks yet" + generate button), loading more, end of list, delete confirmation, delete success, delete error, generating samples |
| TEL-02 | New task | `/tasks/new` | RF-TSK-01, RF-TSK-06 | empty form, field error, saving, save error |
| TEL-03 | Edit task | `/tasks/[id]/edit` | RF-TSK-03, RF-TSK-05, RF-TSK-06 | loading, filled form, field error, saving, save error, task not found |
| TEL-04 | API logs | `/logs` | RF-TSK-09 | summary + table, empty ("No API calls yet") |

TEL-02 and TEL-03 use **the same form component** (F-13).

```mermaid
flowchart LR
  L[TEL-01 Task list] -->|New task| N[TEL-02 New task]
  L -->|Edit| E[TEL-03 Edit task]
  N -->|Saved| L
  E -->|Saved| L
  N -->|Cancel| L
  E -->|Cancel| L
  L -->|Delete + confirm| L
  L -->|Generate 50 sample tasks| L
  L -->|API logs link| G[TEL-04 API logs]
  G -->|Back| L
```

## 7. Traceability

This table shows that every fact of the case has at least one requirement.

| Fact | Covered by |
|---|---|
| F-01, F-03, F-05 | Architecture (next step) |
| F-02 | Scope, INF-02 |
| F-06 | Task fields, RN-01 to RN-04 |
| F-07 | RF-TSK-01 to RF-TSK-04 |
| F-08 | RF-TSK-01, RN-01 |
| F-09 | RN-05, RF-TSK-03, RF-TSK-04, RF-TSK-05 |
| F-10, F-11 | RF-TSK-02 |
| F-12 | RF-TSK-04 |
| F-13, F-14, F-15 | RF-TSK-01, RF-TSK-03, TEL-02, TEL-03 |
| F-16, F-17 | RF-TSK-06 |
| F-18 | RF-TSK-07 |
| F-19, F-23 | RNF-01, RNF-03, documentation and testing folders |
| F-20, F-21 | RNF-07 |
| F-22 | Scope (out-of-scope list) |
| QA-07 | RN-05, RN-10, RF-TSK-04 |
| QA-08 | RN-09, RF-TSK-02, RF-TSK-03 |
| QA-09 | RN-11, RF-TSK-08 |
| QA-10 | RNF-08, RNF-09, RNF-10 |
| QA-15 | RN-12, RN-13, RF-TSK-09, RNF-11, TEL-04 |
