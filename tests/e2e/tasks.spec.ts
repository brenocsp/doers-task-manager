import { expect, test } from "@playwright/test";
import { createTaskViaApi, uniqueTitle } from "./helpers";

/* Main task flows in a real browser, on the production build. */

// AT-11
test("create a task: it appears at the top of the list", async ({ page }) => {
  const title = uniqueTitle("E2E create");
  await page.goto("/");
  await page.getByRole("link", { name: "New task" }).first().click();
  await expect(page.getByRole("heading", { name: "Create a task" })).toBeVisible();

  await page.getByLabel(/Title/).fill(title);
  await page.getByLabel("Description").fill("Collect the numbers from the sales dashboard.");
  await page.getByRole("button", { name: "Save task" }).click();

  await expect(page).toHaveURL("/");
  await expect(page.getByText("Task created")).toBeVisible();
  await expect(page.getByRole("list", { name: "Tasks" }).getByRole("heading").first()).toHaveText(
    title,
  );
});

test("create without a title shows the error and stays on the form", async ({ page }) => {
  await page.goto("/tasks/new");
  await page.getByRole("button", { name: "Save task" }).click();
  await expect(page.getByText("Title is required.")).toBeVisible();
  await expect(page).toHaveURL("/tasks/new");
});

// AT-23
test("edit a task: the list shows the new title with 'Updated on'", async ({ page, request }) => {
  const original = uniqueTitle("E2E edit");
  const task = await createTaskViaApi(request, { title: original });

  await page.goto(`/tasks/${task.id}/edit`);
  await expect(page.getByLabel(/Title/)).toHaveValue(original);
  const changed = `${original} (v2)`;
  await page.getByLabel(/Title/).fill(changed);
  await page.getByRole("button", { name: "Save task" }).click();

  await expect(page).toHaveURL("/");
  await expect(page.getByText("Task updated")).toBeVisible();
  const card = page.getByRole("article").filter({ hasText: changed });
  await expect(card).toContainText("Updated on");
});

// AT-34
test("the edit page of an unknown task shows 'Task not found' with status 404", async ({
  page,
}) => {
  const response = await page.goto("/tasks/00000000-0000-4000-8000-000000000000/edit");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Task not found" })).toBeVisible();
  await page.getByRole("link", { name: "← Back to tasks" }).click();
  await expect(page).toHaveURL("/");
});

test("an invalid id in the edit address also shows 'Task not found'", async ({ page }) => {
  const response = await page.goto("/tasks/not-an-id/edit");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Task not found" })).toBeVisible();
});

// AT-29, AT-31
test("delete a task: it leaves the list and its edit page shows 'Task not found'", async ({
  page,
  request,
}) => {
  const title = uniqueTitle("E2E delete");
  const task = await createTaskViaApi(request, { title });

  await page.goto("/");
  await page.getByRole("button", { name: `Delete task ${title}` }).click();
  const dialog = page.getByRole("alertdialog", { name: "Delete this task?" });
  await expect(dialog).toContainText(title);

  // Cancel keeps the task (AT-28 in the browser).
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();

  await page.getByRole("button", { name: `Delete task ${title}` }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("Task deleted")).toBeVisible();
  await expect(page.getByRole("heading", { name: title })).toHaveCount(0);

  await page.reload();
  await expect(page.getByRole("heading", { name: title })).toHaveCount(0);

  const response = await page.goto(`/tasks/${task.id}/edit`);
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Task not found" })).toBeVisible();
});
