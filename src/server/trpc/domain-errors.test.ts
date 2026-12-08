import { TRPCError } from "@trpc/server";
import { describe, expect, it } from "vitest";
import { runDomain } from "./domain-errors";

function codeOf(operation: () => unknown) {
  try {
    operation();
  } catch (error) {
    return error instanceof TRPCError ? error.code : "not a TRPCError";
  }
  return "no error";
}

describe("runDomain", () => {
  it("returns the result when nothing fails", () => {
    expect(runDomain(() => 42)).toBe(42);
  });

  it("translates a domain error made by ANOTHER copy of the error module (dev hot reload)", () => {
    // Simulates an error thrown by a class from a previous module instance: same shape,
    // different class, so `instanceof` would fail.
    class OldTaskNotFoundError extends Error {
      readonly domainCode = "TASK_NOT_FOUND";
    }
    expect(
      codeOf(() =>
        runDomain(() => {
          throw new OldTaskNotFoundError("Task not found.");
        }),
      ),
    ).toBe("NOT_FOUND");
  });

  it("leaves other errors unchanged", () => {
    const original = new Error("boom");
    expect(() =>
      runDomain(() => {
        throw original;
      }),
    ).toThrow(original);
  });
});
