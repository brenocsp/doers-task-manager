import { expect, test } from "@playwright/test";
import { createTaskViaApi, uniqueTitle } from "./helpers";

/* RNF-06: the pages work at 360 px wide without horizontal scroll. */
test.use({ viewport: { width: 360, height: 740 } });

// AT-60
test("no page scrolls sideways at 360 px", async ({ page, request }) => {
  const task = await createTaskViaApi(request, {
    title: uniqueTitle("A rather long task title to check wrapping on small phone screens"),
    description: "A long description ".repeat(20),
  });

  for (const path of ["/", "/tasks/new", `/tasks/${task.id}/edit`, "/logs"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(0);
  }
});

test("on a phone, the API logs link is in the footer", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "API logs" })).toBeVisible();
});
