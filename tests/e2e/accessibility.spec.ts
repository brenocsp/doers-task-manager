import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { createTaskViaApi, uniqueTitle } from "./helpers";

/* RNF-05: basic WCAG 2.2 AA checks with axe, and the main flow with the keyboard only. */

async function expectNoSeriousViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const serious = results.violations.filter(
    (violation) => violation.impact === "serious" || violation.impact === "critical",
  );
  expect(
    serious.map((violation) => `${violation.id}: ${violation.help}`),
    "serious or critical accessibility violations",
  ).toEqual([]);
}

// AT-58
test("no serious accessibility violations on the main pages", async ({ page, request }) => {
  const task = await createTaskViaApi(request, {
    title: uniqueTitle("A11y check"),
    description: "Checked with axe.",
  });

  for (const path of ["/", "/tasks/new", `/tasks/${task.id}/edit`, "/logs"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectNoSeriousViolations(page);
  }

  // Form with errors and the open delete dialog are checked too.
  await page.goto("/tasks/new");
  await page.getByRole("button", { name: "Save task" }).click();
  await expect(page.getByText("Title is required.")).toBeVisible();
  await expectNoSeriousViolations(page);

  await page.goto("/");
  await page.getByRole("button", { name: `Delete task ${task.title}` }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await expectNoSeriousViolations(page);
});

// AT-59
test("create, edit and delete a task with the keyboard only", async ({ page }) => {
  const title = uniqueTitle("Keyboard");
  await page.goto("/");

  // Create: focus "New task" in the header and press Enter.
  await page.getByRole("banner").getByRole("link", { name: "New task" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Create a task" })).toBeVisible();
  await page.getByLabel(/Title/).focus();
  await page.keyboard.type(title);
  await page.keyboard.press("Enter"); // submits the form
  await expect(page.getByText("Task created")).toBeVisible();

  // Edit: Tab to the pencil button of the new task.
  const editLink = page.getByRole("link", { name: `Edit task ${title}` });
  await editLink.focus();
  await expect(editLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel(/Title/)).toHaveValue(title);
  await page.getByLabel(/Title/).focus();
  await page.keyboard.press("End");
  await page.keyboard.type(" v2");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Task updated")).toBeVisible();

  // Delete: open the dialog with Enter, Esc closes it, then confirm with Tab + Enter.
  const deleteButton = page.getByRole("button", { name: `Delete task ${title} v2` });
  await deleteButton.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("alertdialog")).toHaveCount(0);

  await deleteButton.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab"); // Cancel -> Delete
  await expect(page.getByRole("button", { name: "Delete", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Task deleted")).toBeVisible();
  await expect(page.getByRole("heading", { name: `${title} v2` })).toHaveCount(0);
});
