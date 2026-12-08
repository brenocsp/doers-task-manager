import { describe, expect, it } from "vitest";
import { getTaskRepository } from "./task-store";

describe("getTaskRepository (ADR-003)", () => {
  it("returns the same repository on every call, so data survives module reloads", () => {
    const first = getTaskRepository();
    first.create({ title: "Kept in memory", description: null });
    expect(getTaskRepository()).toBe(first);
    expect(getTaskRepository().countActive()).toBe(1);
  });
});
