import { expect, test } from "@playwright/test";
import { createTaskViaApi, deleteTaskViaApi, uniqueTitle } from "./helpers";

// AT-55
test("the API logs page shows recent calls with their result", async ({ page, request }) => {
  const task = await createTaskViaApi(request, { title: uniqueTitle("E2E logs") });
  await deleteTaskViaApi(request, task.id);

  await page.goto("/");
  await page.getByRole("link", { name: "API logs" }).first().click();
  await expect(page.getByRole("heading", { name: "API logs" })).toBeVisible();
  await expect(page.getByText("Total calls")).toBeVisible();

  const rows = page.getByTestId("log-row");
  await expect(rows.filter({ hasText: "task.create" }).first()).toContainText("ok");
  await expect(rows.filter({ hasText: "task.delete" }).first()).toContainText("ok");
  await expect(rows.filter({ hasText: "task.list" }).first()).toContainText("ssr");
});

// RN-12 (UAT TC-022 in the browser)
test("the text of a task never appears on the logs page", async ({ page, request }) => {
  await createTaskViaApi(request, { title: "Call Maria about the contract" });
  await page.goto("/logs");
  await expect(page.getByTestId("log-row").first()).toBeVisible();
  await expect(page.getByText(/Maria/)).toHaveCount(0);
});

test("errors are visible in the logs with their code", async ({ page }) => {
  await page.goto("/tasks/00000000-0000-4000-8000-000000000000/edit");
  await page.goto("/logs");
  await expect(page.getByTestId("log-row").filter({ hasText: "task.byId" }).first()).toContainText(
    "NOT_FOUND",
  );
});
