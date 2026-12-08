import "server-only";

/*
 * Domain errors. The repository does not know about tRPC; the router translates these errors into
 * tRPC error codes (see src/server/trpc/domain-errors.ts).
 *
 * Each error carries a `domainCode`, and the translation reads that code instead of using
 * `instanceof`. Reason: in development, Next.js reloads modules after a code change, but the
 * repository kept on `globalThis` (ADR-003) still throws errors made from the OLD class, so
 * `instanceof` with the NEW class would be false and the user would get a 500 error.
 */

export type DomainErrorCode = "TASK_NOT_FOUND" | "STORAGE_LIMIT" | "INVALID_CURSOR";

export class DomainError extends Error {
  constructor(
    readonly domainCode: DomainErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "DomainError";
  }
}

/** True for any DomainError, even one created by a previous copy of this module. */
export function isDomainError(error: unknown): error is DomainError {
  return (
    error instanceof Error &&
    "domainCode" in error &&
    typeof (error as { domainCode: unknown }).domainCode === "string"
  );
}

/** RN-05: the task does not exist, or it was deleted. */
export class TaskNotFoundError extends DomainError {
  constructor() {
    super("TASK_NOT_FOUND", "Task not found.");
  }
}

/** RN-14: the store reached its maximum number of tasks. */
export class StorageLimitError extends DomainError {
  constructor(limit: number) {
    super(
      "STORAGE_LIMIT",
      `Storage limit reached: the demo keeps at most ${limit.toLocaleString("en-US")} tasks.`,
    );
  }
}

/** ADR-005: the cursor sent by the client is not one the server created. */
export class InvalidCursorError extends DomainError {
  constructor() {
    super("INVALID_CURSOR", "Invalid request.");
  }
}
