import { expect, test } from "@playwright/test";

/*
 * Runs on the `fresh` server (its own empty memory, see playwright.config.ts). The tests in this
 * file run in order on purpose: the first one needs the empty store, the next ones use the
 * generated samples.
 */
test.describe.configure({ mode: "serial" });

// AT-17 (browser)
test("first visit: the empty state offers 'New task' and 'Generate 50 sample tasks'", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "No tasks yet" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: "New task" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Generate 50 sample tasks" })).toBeVisible();
});

// AT-45
test("generate samples: 50 tasks are added and the first 10 are shown", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Generate 50 sample tasks" }).click();

  await expect(page.getByText("50 sample tasks added")).toBeVisible();
  await expect(page.getByText("50 tasks", { exact: true })).toBeVisible();
  await expect(page.getByRole("list", { name: "Tasks" }).getByRole("article")).toHaveCount(10);
});

// AT-41
test("infinite scroll: scrolling to the end loads 10 more each time, then 'No more tasks'", async ({
  page,
}) => {
  await page.goto("/");
  const cards = page.getByRole("list", { name: "Tasks" }).getByRole("article");
  await expect(cards).toHaveCount(10);

  for (const expected of [20, 30, 40, 50]) {
    await cards.last().scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 2000);
    await expect(cards).toHaveCount(expected);
  }
  await page.mouse.wheel(0, 2000);
  await expect(page.getByText("No more tasks")).toBeVisible();
  await expect(cards).toHaveCount(50);
});
