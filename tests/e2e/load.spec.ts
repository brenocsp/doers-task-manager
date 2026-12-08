import { expect, test } from "@playwright/test";

/*
 * Runs on the `load` server (its own memory). Fills the store up to the 1,000-task limit with
 * the sample generator, then measures the list page (RNF-04) and checks the limit (RN-14).
 */
test.describe.configure({ mode: "serial" });

test.beforeAll(async ({ request }) => {
  for (let batch = 0; batch < 20; batch += 1) {
    const response = await request.post("/api/trpc/task.generateSamples", { data: { json: null } });
    expect(response.ok()).toBe(true);
  }
});

// AT-57
test("with 1,000 tasks in memory, the list page answers in less than 500 ms", async ({
  request,
}) => {
  await request.get("/"); // warm up
  const timings: number[] = [];
  for (let run = 0; run < 5; run += 1) {
    const start = performance.now();
    const response = await request.get("/");
    timings.push(performance.now() - start);
    expect(response.status()).toBe(200);
  }
  const median = [...timings].sort((a, b) => a - b)[2] ?? Infinity;
  expect(median).toBeLessThan(500);
});

// RN-14 (UAT TC-019)
test("at 1,000 tasks, generating more is refused with the storage limit message", async ({
  request,
  page,
}) => {
  const response = await request.post("/api/trpc/task.generateSamples", { data: { json: null } });
  expect(response.status()).toBe(412);
  expect(await response.text()).toContain(
    "Storage limit reached: the demo keeps at most 1,000 tasks.",
  );

  await page.goto("/");
  await expect(page.getByText("1000 tasks", { exact: true })).toBeVisible();
});
