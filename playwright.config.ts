import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests run on a PRODUCTION build (`npm run build` first), because a page cached as
 * static by mistake only fails in production (ADR-002).
 *
 * The data lives in the server memory, so each project gets its own server (test-strategy §2):
 * - main  (3100): most flows
 * - fresh (3101): the test file that needs an empty store
 * - load  (3102): fills the store to 1,000 tasks (RNF-04)
 */
const servers = { main: 3100, fresh: 3101, load: 3102 } as const;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "main",
      testIgnore: ["**/samples.spec.ts", "**/load.spec.ts"],
      use: { ...devices["Desktop Chrome"], baseURL: `http://localhost:${servers.main}` },
    },
    {
      name: "fresh",
      testMatch: "**/samples.spec.ts",
      use: { ...devices["Desktop Chrome"], baseURL: `http://localhost:${servers.fresh}` },
    },
    {
      name: "load",
      testMatch: "**/load.spec.ts",
      use: { ...devices["Desktop Chrome"], baseURL: `http://localhost:${servers.load}` },
    },
  ],
  webServer: Object.values(servers).map((port) => ({
    command: `npx next start -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: { LOG_LEVEL: "warn" },
  })),
});
