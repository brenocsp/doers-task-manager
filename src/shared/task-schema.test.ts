import { describe, expect, it } from "vitest";
import {
  DESCRIPTION_MAX,
  TITLE_MAX,
  listInputSchema,
  taskIdSchema,
  taskInputSchema,
  taskUpdateSchema,
} from "./task-schema";

function messagesFor(result: { success: boolean; error?: { issues: { message: string }[] } }) {
  return result.error?.issues.map((issue) => issue.message) ?? [];
}

describe("taskInputSchema", () => {
  // AT-03
  it("when the title is empty, it fails with 'Title is required.'", () => {
    const result = taskInputSchema.safeParse({ title: "" });
    expect(result.success).toBe(false);
    expect(messagesFor(result)).toContain("Title is required.");
  });

  // AT-03
  it("when the title has only spaces, it fails with 'Title is required.'", () => {
    const result = taskInputSchema.safeParse({ title: "   " });
    expect(result.success).toBe(false);
    expect(messagesFor(result)).toContain("Title is required.");
  });

  // AT-06
  it("when the title has 120 characters it passes, and with 121 it fails", () => {
    expect(taskInputSchema.safeParse({ title: "a".repeat(TITLE_MAX) }).success).toBe(true);
    const tooLong = taskInputSchema.safeParse({ title: "a".repeat(TITLE_MAX + 1) });
    expect(tooLong.success).toBe(false);
    expect(messagesFor(tooLong)).toContain("Title must have at most 120 characters.");
  });

  // AT-07
  it("when the description has 1,000 characters it passes, and with 1,001 it fails", () => {
    const ok = taskInputSchema.safeParse({
      title: "Task",
      description: "d".repeat(DESCRIPTION_MAX),
    });
    expect(ok.success).toBe(true);
    const tooLong = taskInputSchema.safeParse({
      title: "Task",
      description: "d".repeat(DESCRIPTION_MAX + 1),
    });
    expect(tooLong.success).toBe(false);
    expect(messagesFor(tooLong)).toContain("Description must have at most 1,000 characters.");
  });

  // AT-07
  it.each([[""], ["   "], [null], [undefined]])(
    "when the description is %j, it becomes null",
    (description) => {
      const result = taskInputSchema.parse({ title: "Task", description });
      expect(result.description).toBeNull();
    },
  );

  // AT-08
  it("when the title and description have spaces around them, they are removed", () => {
    const result = taskInputSchema.parse({ title: "  Buy coffee  ", description: "  Two bags  " });
    expect(result).toEqual({ title: "Buy coffee", description: "Two bags" });
  });

  it("when the title is not a string, it fails", () => {
    expect(taskInputSchema.safeParse({ title: 42 }).success).toBe(false);
  });
});

describe("taskUpdateSchema", () => {
  it("when the id is a UUID and the title is valid, it passes", () => {
    const result = taskUpdateSchema.safeParse({
      id: "00000000-0000-4000-8000-000000000001",
      title: "Buy tea",
    });
    expect(result.success).toBe(true);
  });

  it("when the id is missing, it fails", () => {
    expect(taskUpdateSchema.safeParse({ title: "Buy tea" }).success).toBe(false);
  });
});

describe("taskIdSchema", () => {
  it("when the id is not a UUID, it fails with 'Invalid task id.'", () => {
    const result = taskIdSchema.safeParse("not-a-uuid");
    expect(result.success).toBe(false);
    expect(messagesFor(result)).toContain("Invalid task id.");
  });
});

describe("listInputSchema", () => {
  it("when nothing is sent, it passes", () => {
    expect(listInputSchema.safeParse({}).success).toBe(true);
  });

  it.each([[0], [51], [2.5]])("when limit is %s, it fails", (limit) => {
    expect(listInputSchema.safeParse({ limit }).success).toBe(false);
  });
});
