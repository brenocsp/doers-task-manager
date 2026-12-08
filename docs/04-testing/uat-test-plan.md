# User acceptance test plan (UAT)

A person follows these steps to confirm that Doers does what was asked. No technical knowledge
is needed: each test case says what to click, what to type and what should happen.

## Metadata

| Item | Value |
|---|---|
| System | Doers (task manager) |
| Version under test | _fill in: commit or tag_ |
| Environment | _fill in: local (`npm run dev` / `npm start`), Docker or Vercel URL_ |
| Tester | _fill in_ |
| Date | _fill in_ |
| Sources | [requirements.md](../02-requirements/requirements.md), [design-system.md](../design/design-system.md) |

## How to run

1. Start the app as the README says (or open the demo URL).
2. Run the test cases in order. Some cases use data created by an earlier case; this is written
   in **Preconditions**.
3. For each case, mark **Passed** or **Failed**. When a case fails, write what happened in
   **Notes** (a screenshot helps).
4. Fill in the summary at the end.

Categories: **[MAIN]** normal use · **[VALIDATION]** wrong input · **[RULE]** business rule ·
**[ERROR]** something is missing or fails · **[QUALITY]** layout, accessibility, running the app.

---

## Feature 1 — Create a task

### TC-001 Create a task with title and description [MAIN]

- **Goal:** a new task is saved and appears at the top of the list (RF-TSK-01, RN-03, RN-04).
- **Preconditions:** the app is open on the task list.
- **Steps:**
  1. Click **New task**.
  2. In **Title**, type `Prepare the quarterly review`.
  3. In **Description**, type `Collect the numbers from the sales dashboard.`
  4. Click **Save task**.
- **Expected result:** the list opens; the message "Task created" appears; the task is the
  first in the list, with its description and "Created on <today, now>". There is no "Updated
  on…".
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-002 Try to create a task without a title [VALIDATION]

- **Goal:** a task cannot be saved without a title (RN-01, RF-TSK-01).
- **Preconditions:** the app is open on **New task**.
- **Steps:**
  1. Leave **Title** empty and click **Save task**.
  2. Type only three spaces in **Title** and click **Save task**.
- **Expected result:** in both cases, "Title is required." appears under the title, the field is
  highlighted in red, the cursor goes to the title, and no task is created.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-003 Title and description length limits [VALIDATION]

- **Goal:** the limits of 120 and 1,000 characters work (RN-01, RN-02).
- **Preconditions:** the app is open on **New task**. Copy the texts from the "Test data"
  section.
- **Steps:**
  1. Paste the **121-character title** and click **Save task**.
  2. Remove one character (120 left), paste the **1,001-character description** and click
     **Save task**.
  3. Remove one character from the description (1,000 left) and click **Save task**.
- **Expected result:** step 1 shows "Title must have at most 120 characters."; step 2 shows
  "Description must have at most 1,000 characters."; step 3 saves the task. The counters below
  the fields show the number of characters.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-004 Create a task without description [MAIN]

- **Goal:** the description is optional (RN-02).
- **Preconditions:** the app is open on **New task**.
- **Steps:** type `Book a room for the workshop` in **Title**, leave **Description** empty, click
  **Save task**.
- **Expected result:** the task is created and its card shows no description area.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

## Feature 2 — See the task list

### TC-005 The list is ready when the page opens [MAIN]

- **Goal:** the tasks come already rendered by the server (RF-TSK-02).
- **Preconditions:** TC-001 and TC-004 passed.
- **Steps:**
  1. Reload the list page.
  2. Watch the page while it loads.
- **Expected result:** the tasks appear right away, with no loading spinner for the list. The
  newest task is first.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-006 A new task appears after reloading [RULE]

- **Goal:** the list is never stuck in an old version (RF-TSK-02, scenario 3).
- **Preconditions:** the app is running with `npm start` or Docker (not `npm run dev`).
- **Steps:**
  1. Create the task `Reload check`.
  2. Close the browser tab, open the app again in a new tab.
- **Expected result:** `Reload check` is at the top of the list.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-007 Empty list [MAIN]

- **Goal:** the empty state guides the user (RF-TSK-02, RF-TSK-08).
- **Preconditions:** the app was **just started** (no tasks yet).
- **Steps:** open the app.
- **Expected result:** the page shows "No tasks yet", the text "Create your first task, or
  generate sample tasks to try the app.", a **New task** button and a **Generate 50 sample
  tasks** button.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

## Feature 3 — Edit a task

### TC-008 Edit the title of a task [MAIN]

- **Goal:** changes are saved; the creation date stays; the updated date appears (RF-TSK-03,
  RN-04, RN-09).
- **Preconditions:** the task `Prepare the quarterly review` exists. Note its creation date.
- **Steps:**
  1. In its card, click the **Edit** button (pencil icon).
  2. Check that the form shows the current title and description.
  3. Change the title to `Prepare the quarterly review (v2)`.
  4. Click **Save task**.
- **Expected result:** the list opens with "Task updated"; the card shows the new title, the
  **same** creation date and "Updated on <now>".
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-009 Try to save an edit without a title [VALIDATION]

- **Goal:** the same rules apply when editing (RN-01, RN-08).
- **Preconditions:** any task exists.
- **Steps:** click the **Edit** button (pencil icon), clear the title, click **Save task**.
- **Expected result:** "Title is required." appears and nothing is saved. Click **Cancel**: the
  list shows the task with its old title.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-010 Open the edit page of a task that does not exist [ERROR]

- **Goal:** a clear message for a missing task (RF-TSK-05, RN-05).
- **Preconditions:** the app is open.
- **Steps:** in the address bar, open `/tasks/00000000-0000-4000-8000-000000000000/edit`.
- **Expected result:** the page shows "Task not found", "It may have been deleted." and a link
  **← Back to tasks** that opens the list.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

## Feature 4 — Delete a task

### TC-011 Cancel a delete [MAIN]

- **Goal:** nothing is deleted without confirmation (RF-TSK-04).
- **Preconditions:** the task `Book a room for the workshop` exists.
- **Steps:**
  1. Click the **Delete** (trash) button on its card.
  2. Read the dialog, then click **Cancel**.
  3. Click **Delete** again and press **Esc**.
- **Expected result:** the dialog "Delete this task?" shows the task title and "This cannot be
  undone."; after **Cancel** and after **Esc** the dialog closes and the task is still in the
  list.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-012 Delete a task [MAIN]

- **Goal:** the task leaves the list after confirmation (RF-TSK-04, RN-10).
- **Preconditions:** the task `Book a room for the workshop` exists. Before deleting, click
  the **Edit** button (pencil icon) and **copy the address** of the edit page; then go back.
- **Steps:** click **Delete** on its card and confirm with **Delete**.
- **Expected result:** the task disappears from the list and "Task deleted" appears. The task
  counter goes down by one.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-013 A deleted task never comes back [RULE]

- **Goal:** deleted tasks are hidden forever (RN-05, RN-10).
- **Preconditions:** TC-012 passed; you have the edit address you copied.
- **Steps:**
  1. Reload the list.
  2. Paste the copied edit address in the address bar.
- **Expected result:** the task is not in the list; the edit page shows "Task not found".
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-014 Delete the same task in two tabs [ERROR]

- **Goal:** a clear message when the task was already deleted elsewhere (RF-TSK-04, RN-05).
- **Preconditions:** a task `Two tabs test` exists. Open the list in **two browser tabs**.
- **Steps:**
  1. In tab 1, delete `Two tabs test`.
  2. In tab 2 (not reloaded), delete `Two tabs test` again.
- **Expected result:** tab 2 shows "Task not found" and the task leaves the list in tab 2 too.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

## Feature 5 — Try the app with sample tasks

### TC-015 Generate 50 sample tasks [MAIN]

- **Goal:** anyone can fill the app with fictitious tasks (RF-TSK-08, RN-11).
- **Preconditions:** the app was just started (empty list, TC-007).
- **Steps:** click **Generate 50 sample tasks**.
- **Expected result:** the button shows "Generating…"; then "50 sample tasks added" appears; the
  counter shows 50 tasks; the first 10 are visible, newest first, with dates from the last days.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-016 Sample content is fictitious [RULE]

- **Goal:** no real personal data (F-21, RN-11).
- **Preconditions:** TC-015 passed.
- **Steps:** read the titles and descriptions of the first 20 tasks.
- **Expected result:** all texts are made-up work tasks; there are no real e-mails, phone
  numbers, or names of real companies.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-017 Infinite scroll [MAIN]

- **Goal:** more tasks load while scrolling (RF-TSK-07, RN-07).
- **Preconditions:** TC-015 passed (50 tasks).
- **Steps:** scroll slowly to the end of the list, several times.
- **Expected result:** each time the end is reached, a short loading state appears and 10 more
  tasks are added, with no repeated task. After 50 tasks, "No more tasks" appears and nothing
  else loads.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-018 Generate again [MAIN]

- **Goal:** each click adds 50 more tasks (D-1).
- **Preconditions:** TC-015 passed.
- **Steps:** click **Generate 50 sample tasks** on the list page (next to the counter).
- **Expected result:** the counter shows 100 tasks.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-019 Storage limit [RULE]

- **Goal:** the app keeps at most 1,000 tasks (RN-14).
- **Preconditions:** the app was just started.
- **Steps:**
  1. Click **Generate 50 sample tasks** 20 times (the counter reaches 1,000).
  2. Click it once more.
  3. Click **New task**, type `Over the limit` and click **Save task**.
- **Expected result:** steps 2 and 3 show "Storage limit reached: the demo keeps at most 1,000
  tasks." and the counter stays at 1,000.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

## Feature 6 — See the API usage logs

### TC-020 The logs page shows recent calls [MAIN]

- **Goal:** every API call is visible (RF-TSK-09, RN-12).
- **Preconditions:** TC-001, TC-008 and TC-012 were done in this session.
- **Steps:** click **API logs** in the header.
- **Expected result:** the summary shows the total calls, the error rate and the average
  duration. The table lists, newest first, calls such as `task.create`, `task.update` and
  `task.delete` with time, source, duration and result `ok`.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-021 Errors are visible in the logs [ERROR]

- **Goal:** failed calls are logged with their code (RN-12).
- **Preconditions:** TC-010 or TC-013 was done in this session.
- **Steps:** open **API logs**.
- **Expected result:** the call `task.byId` appears with a red dot and the result `NOT_FOUND`;
  the error rate is above 0%.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-022 Task text is never in the logs [RULE]

- **Goal:** the logs do not expose what the user wrote (RN-12).
- **Preconditions:** the app is open.
- **Steps:**
  1. Create the task `Call Maria about the contract`.
  2. Open **API logs** and search the page for `Maria` (Ctrl+F).
  3. If you started the app in a terminal, search the terminal output for `Maria` too.
- **Expected result:** `Maria` is not found. The `task.create` call is in the table.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

## Feature 7 — Quality and running the app

### TC-023 Use the app on a phone screen [QUALITY]

- **Goal:** the layout works at 360 px wide (RNF-06).
- **Preconditions:** open the app on a phone, or in the browser's device mode at 360 × 740.
- **Steps:** open the list, create a task, edit it, delete it, open **API logs**.
- **Expected result:** everything is readable and usable; no page scrolls sideways; task actions
  are below the text; the logs table becomes cards.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-024 Use the app with the keyboard only [QUALITY]

- **Goal:** the app works without a mouse (RNF-05).
- **Preconditions:** the app is open.
- **Steps:** with **Tab**, **Shift+Tab**, **Enter** and **Esc** only: open **New task**, create a
  task, edit it, delete it (confirm in the dialog).
- **Expected result:** every step is possible; the focused element always has a visible
  outline; in the dialog, the focus stays inside it and **Esc** closes it.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-025 Run the app from the README [QUALITY]

- **Goal:** a new person can run the app (RNF-01).
- **Preconditions:** a computer with Node.js 22 and Git, without this project.
- **Steps:** follow the README section "How to run", step by step.
- **Expected result:** the app opens in the browser with **at most 3 commands** after cloning,
  and no environment variable is needed.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-026 Run the app with Docker [QUALITY]

- **Goal:** the app runs without installing Node.js (RNF-09).
- **Preconditions:** a computer with Docker.
- **Steps:** in the project folder, run `docker compose up` and open `http://localhost:3000`.
- **Expected result:** the app opens and TC-001 works.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

### TC-027 Public demo [QUALITY]

- **Goal:** the demo works and explains its limits (RNF-10, ADR-006).
- **Preconditions:** the Vercel URL from the README.
- **Steps:** open the URL; run TC-001 and TC-012.
- **Expected result:** a banner says the data is kept in memory and may reset; creating and
  deleting work.
- **Result:** ☐ Passed ☐ Failed · **Notes:**

---

## Coverage: business rules × test cases

Every business rule is checked by at least one test case.

| Rule | What it says | Test cases |
|---|---|---|
| RN-01 | Title required, trimmed, up to 120 characters | TC-002, TC-003, TC-009 |
| RN-02 | Description optional, up to 1,000 characters | TC-003, TC-004 |
| RN-03 | The system creates a unique id | TC-001 |
| RN-04 | Creation date set once, never changes | TC-001, TC-008 |
| RN-05 | Missing or deleted task → "Task not found" | TC-010, TC-013, TC-014 |
| RN-06 | Only active tasks, newest first | TC-005, TC-012, TC-015 |
| RN-07 | 10 tasks per page | TC-015, TC-017 |
| RN-08 | Same rules in the browser and on the server | TC-002, TC-009 |
| RN-09 | Updated date | TC-001, TC-008 |
| RN-10 | Soft delete; deleted tasks never come back | TC-012, TC-013 |
| RN-11 | 50 fictitious sample tasks per click | TC-015, TC-016, TC-018 |
| RN-12 | Every API call logged; task text never logged | TC-020, TC-021, TC-022 |
| RN-13 | Last 500 log entries kept | Not tested manually (needs 500+ calls); covered by automated test AT-52 |
| RN-14 | At most 1,000 tasks | TC-019 |

## Test data

All data is fictitious.

| Data | Value |
|---|---|
| Task titles used | `Prepare the quarterly review`, `Book a room for the workshop`, `Reload check`, `Two tabs test`, `Over the limit`, `Call Maria about the contract` |
| 121-character title | `Write the onboarding guide for new team members, including tools, contacts, routine and the first week plan for each role` |
| 1,001-character description | Any text with 1,001 characters, for example the letter `a` repeated 1,001 times (an online character counter helps) |
| Unknown task address | `/tasks/00000000-0000-4000-8000-000000000000/edit` |


## Environment

| Item | Value |
|---|---|
| Browsers | Latest Chrome; optional: latest Firefox or Safari |
| Screen sizes | Desktop (1280 px or more) and phone (360 px) |
| Users | No login: anyone who opens the app |
| Start state | Most cases: any state. TC-007, TC-015 and TC-019: app **just started** (restart it first) |

## Execution summary

| Feature | Cases | Passed | Failed | Notes |
|---|---|---|---|---|
| 1 — Create | TC-001 to TC-004 | | | |
| 2 — List | TC-005 to TC-007 | | | |
| 3 — Edit | TC-008 to TC-010 | | | |
| 4 — Delete | TC-011 to TC-014 | | | |
| 5 — Sample tasks | TC-015 to TC-019 | | | |
| 6 — API logs | TC-020 to TC-022 | | | |
| 7 — Quality | TC-023 to TC-027 | | | |
| **Total** | **27** | | | |

**Decision:** ☐ Accepted ☐ Accepted with notes ☐ Not accepted · **Signed:** ______ **Date:** ______
