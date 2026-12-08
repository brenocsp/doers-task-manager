import { expect, test } from "@playwright/test";
import { createTaskViaApi, uniqueTitle } from "./helpers";

/*
 * RF-TSK-02 on a production build (ADR-002): the list is rendered on the server, and it is
 * never frozen as a static page.
 */

// AT-13
test("the list HTML already contains the tasks before any JavaScript runs", async ({ request }) => {
  const title = uniqueTitle("SSR check");
  await createTaskViaApi(request, { title });

  const response = await request.get("/");
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain(title);
});

// AT-14
test("a task created after the server started appears when the page is reloaded", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const title = uniqueTitle("Reload check");
  await createTaskViaApi(request, { title });

  await page.reload();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
});

test("the list works with JavaScript disabled (server-rendered)", async ({ browser, request }) => {
  const title = uniqueTitle("No JS");
  await createTaskViaApi(request, { title });

  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${test.info().project.use.baseURL}/`);
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await context.close();
});
