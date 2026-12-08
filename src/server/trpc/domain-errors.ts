import "server-only";
import { TRPCError, type TRPC_ERROR_CODE_KEY } from "@trpc/server";
import { isDomainError, type DomainErrorCode } from "@/server/tasks/task-errors";

/** Domain error → tRPC error code (tech-rules §4). */
const TRPC_CODE: Record<DomainErrorCode, TRPC_ERROR_CODE_KEY> = {
  TASK_NOT_FOUND: "NOT_FOUND",
  STORAGE_LIMIT: "PRECONDITION_FAILED",
  INVALID_CURSOR: "BAD_REQUEST",
};

/**
 * Runs a repository call and translates domain errors into tRPC errors. Any other error is
 * left as it is, and tRPC turns it into INTERNAL_SERVER_ERROR.
 */
export function runDomain<T>(operation: () => T): T {
  try {
    return operation();
  } catch (error) {
    if (isDomainError(error)) {
      throw new TRPCError({
        code: TRPC_CODE[error.domainCode],
        message: error.message,
        cause: error,
      });
    }
    throw error;
  }
}
