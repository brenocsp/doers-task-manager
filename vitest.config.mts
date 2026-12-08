import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const alias = {
  "@": path.resolve(import.meta.dirname, "src"),
  // `server-only` throws when imported outside a React Server environment.
  // Tests run server code directly, so it is replaced by an empty module.
  "server-only": path.resolve(import.meta.dirname, "src/test/empty-module.ts"),
};

export default defineConfig({
  plugins: [react()],
  resolve: { alias },
  test: {
    globals: true,
    passWithNoTests: true,
    env: { LOG_LEVEL: "silent" },
    setupFiles: ["./src/test/setup.ts"],
    projects: [
      {
        // Unit and integration tests: plain Node.js.
        extends: true,
        test: { name: "node", environment: "node", include: ["src/**/*.test.ts"] },
      },
      {
        // Component tests: a simulated browser (jsdom).
        extends: true,
        test: { name: "dom", environment: "jsdom", include: ["src/**/*.test.tsx"] },
      },
    ],
    coverage: {
      provider: "v8",
      include: ["src/server/**", "src/shared/**"],
      exclude: ["src/**/*.test.{ts,tsx}"],
      reporter: ["text", "html"],
      // RNF-03: at least 80% of lines in server and shared code.
      thresholds: { lines: 80 },
    },
  },
});
