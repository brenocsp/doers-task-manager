# Case brief — what was asked

This file lists **what the challenge asks**, one fact per line, before any decision is made.
Every later document (requirements, architecture, tests) points back to these IDs.

- **Source:** the written case "Software Produtividade", Part 2 (Practical Challenge). The
  original text is in Portuguese; the facts below are translated to English.
- **ID rules:**
  - `F-NN` is a **fact**: it is written in the case.
  - `INF-NN` is an **inference**: it is not written in the case, but it follows from it.

## 1. Facts from the case

| ID | Fact | Where in the case |
|---|---|---|
| F-01 | The app is a **Next.js (v15)** application that simulates a simple task management system. | Context |
| F-02 | The backend keeps the task list **in memory**. A database is not needed. | Context |
| F-03 | The backend is exposed with **tRPC**. | Context |
| F-04 | The project must use **the latest versions**. | Requirements › 1. Project setup |
| F-05 | tRPC must be configured so the frontend can call the backend endpoints. | Requirements › 1. Project setup |
| F-06 | Each task has at least: `id` (unique, can be generated automatically), `titulo` (title, string, required), `descricao` (description, string, optional) and `dataCriacao` (creation date, timestamp). | Requirements › 2. Backend › Modeling |
| F-07 | The backend implements, with tRPC: **create**, **list**, **update** and **delete** a task. | Requirements › 2. Backend › CRUD |
| F-08 | A task cannot be created without a title. | Requirements › 2. Backend › Validation |
| F-09 | Operations return **meaningful errors** when they fail, for example when the user tries to update a task that does not exist. | Requirements › 2. Backend › Validation |
| F-10 | The task list page uses **Server-Side Rendering (SSR)** to preload the tasks. | Requirements › 3. Frontend › List page |
| F-11 | The list uses a simple layout. An elaborate design is not needed. | Requirements › 3. Frontend › List page |
| F-12 | The user can **delete a task directly from the list**, with visual feedback (success or error message). | Requirements › 3. Frontend › List page |
| F-13 | There is a **form** to create a new task or edit an existing one. | Requirements › 3. Frontend › Create/Update page |
| F-14 | The form uses **functional components and hooks** to manage its state. | Requirements › 3. Frontend › Create/Update page |
| F-15 | The form has validation: for example, it does not submit when the title is empty. | Requirements › 3. Frontend › Create/Update page |
| F-16 | The app shows clear error messages, both from the backend and from frontend logic. | Requirements › 3. Frontend › Feedback |
| F-17 | The app handles **loading, success and failure** states with good user experience. | Requirements › 3. Frontend › Feedback |
| F-18 | Bonus: **infinite scroll** on the list page (load more tasks while the user scrolls). | Requirements › 4. Extras |
| F-19 | Bonus: **comments** that explain the main decisions, and a **README** that explains how the system works and how to run it. | Requirements › 4. Extras |
| F-20 | Delivery is a link to a **public GitHub repository**. | Delivery |
| F-21 | The repository must not have **any sensitive information** (personal data, passwords, API tokens). **All data must be fictitious.** | Delivery |
| F-22 | Tip from the case: **"less is more"** — do something simple, but working. | Part 2, first line |

### Facts from the candidate (not from the case)

| ID | Fact | Source |
|---|---|---|
| F-23 | The project must have documentation, **user acceptance tests** (UAT) and **automated tests**. | Candidate's request |
| F-24 | All delivered material is written in **English**. | Recruiting e-mail |

The candidate's later product decisions (name, soft delete, sample data, extras) are recorded as
answers in [open-questions.md](../02-requirements/open-questions.md), not as facts of the case.

## 2. Inferences

| ID | Inference | Based on |
|---|---|---|
| INF-01 | The edit form needs to **load one task by its id**, so the backend also needs a "get task by id" operation. | F-07, F-13 |
| INF-02 | Data is lost when the server restarts. This is accepted, because the case asks for memory only. | F-02 |
| INF-03 | Infinite scroll needs the list operation to return the tasks **in pages** (for example, 10 at a time). | F-18 |
| INF-04 | The same validation rules must run in the **browser** (fast feedback) and on the **server** (real protection). | F-08, F-15, F-16 |
| INF-05 | Because the repository is public and evaluated by the hiring team, the README is the first thing a reviewer reads. | F-19, F-20 |

## 3. Contradictions found

| # | What conflicts | Facts | How it is handled |
|---|---|---|---|
| C-1 | The case says **"Next.js (v15)"** and also **"the latest versions"**. At the time of writing, Next.js 16 exists. | F-01 × F-04 | **Resolved (QA-02):** Next.js 15, the version named in the case. See [open-questions.md](../02-requirements/open-questions.md). |

## 4. Readiness of the input

How complete the case is to start the requirements (0 = missing, 3 = clear):

| Dimension | Score | Comment |
|---|---|---|
| Problem clarity | 3 | A simple task manager. |
| Actors | 2 | One kind of user, not described. No login is asked. |
| Data and rules | 2 | Fields are clear; limits (maximum length, order of the list) are not. |
| Screens and flows | 3 | List page and form page are described. |
| Quality targets (numbers) | 1 | No numbers for performance or quality. |
| Contradictions | 2 | One (C-1). |
| Clarity of the request | 3 | Requirements and extras are listed. |
| **Total** | **16 / 21 (76%)** | **Ready to continue, with open questions.** |
