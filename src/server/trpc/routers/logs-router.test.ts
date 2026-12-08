import { describe, expect, it } from "vitest";
import { LogBuffer } from "@/server/logging/log-buffer";
import { createLogger } from "@/server/logging/logger";
import { InMemoryTaskRepository } from "@/server/tasks/in-memory-task-repository";
import { createFakeClock, createSequentialIds } from "@/test/fakes";
import { createContext } from "../context";
import { createCaller } from "./app-router";

describe("logs.list (RF-TSK-09)", () => {
  // AT-53
  it("returns the entries newest first and a correct summary", async () => {
    const buffer = new LogBuffer();
    const caller = createCaller(
      createContext({
        source: "ssr",
        requestId: "req",
        repository: new InMemoryTaskRepository({
          now: createFakeClock().now,
          generateId: createSequentialIds(),
        }),
        logger: createLogger(undefined, "silent"),
        logBuffer: buffer,
      }),
    );

    const task = await caller.task.create({ title: "One" });
    await caller.task.update({ id: task.id, title: "Two" });
    await caller.task.byId({ id: "00000000-0000-4000-8000-0000000000ff" }).catch(() => null);

    const { entries, summary } = await caller.logs.list();

    expect(entries.map((entry) => entry.procedure)).toEqual([
      "task.byId",
      "task.update",
      "task.create",
    ]);
    expect(summary.totalCalls).toBe(3);
    expect(summary.errorRate).toBeCloseTo(1 / 3);
    expect(summary.avgDurationMs).toBeGreaterThanOrEqual(0);
    expect(summary.byProcedure).toHaveLength(3);
    expect(summary.byProcedure.find((row) => row.procedure === "task.byId")).toMatchObject({
      calls: 1,
      errors: 1,
    });
  });

  // AT-63
  it("reading the logs is not logged, so the page only shows task calls", async () => {
    const buffer = new LogBuffer();
    const output: string[] = [];
    const caller = createCaller(
      createContext({
        source: "http",
        requestId: "req",
        repository: new InMemoryTaskRepository({
          now: createFakeClock().now,
          generateId: createSequentialIds(),
        }),
        logger: createLogger({ write: (line: string) => void output.push(line) }, "info"),
        logBuffer: buffer,
      }),
    );

    await caller.logs.list();
    await caller.task.create({ title: "One" });
    const { entries, summary } = await caller.logs.list();

    expect(entries.map((entry) => entry.procedure)).toEqual(["task.create"]);
    expect(summary.totalCalls).toBe(1);
    expect(output.join("")).not.toContain("logs.list");
  });

  it("with no calls yet, the summary is all zeros", async () => {
    const caller = createCaller(
      createContext({
        source: "ssr",
        logger: createLogger(undefined, "silent"),
        logBuffer: new LogBuffer(),
      }),
    );
    const { entries, summary } = await caller.logs.list();
    expect(entries).toEqual([]);
    expect(summary).toEqual({ totalCalls: 0, errorRate: 0, avgDurationMs: 0, byProcedure: [] });
  });
});
