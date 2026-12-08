import "server-only";
import type { Logger } from "pino";
import { getLogBuffer, type LogBuffer } from "@/server/logging/log-buffer";
import { getLogger } from "@/server/logging/logger";
import { getTaskRepository } from "@/server/tasks/task-store";
import type { TaskRepository } from "@/server/tasks/task-repository";

/** Where a call came from: the browser through HTTP, or a Server Component (observability §2). */
export type CallSource = "http" | "ssr";

export type TrpcContext = {
  repository: TaskRepository;
  logger: Logger;
  logBuffer: LogBuffer;
  /** Shared by every call in one HTTP batch; shown to the user in error messages (RNF-11). */
  requestId: string;
  source: CallSource;
  /** The current time. Tests pass the same fake clock as the repository (tech-rules §6). */
  now: () => Date;
};

const SAFE_REQUEST_ID = /^[A-Za-z0-9-]{1,64}$/;

/** Uses the `x-request-id` sent by the client when it is safe; otherwise creates a new one. */
export function resolveRequestId(fromHeader?: string | null): string {
  if (fromHeader && SAFE_REQUEST_ID.test(fromHeader)) return fromHeader;
  return crypto.randomUUID().slice(0, 8);
}

/** Tests pass their own repository, logger, buffer and clock; the app uses the per-process ones. */
export function createContext(options: {
  source: CallSource;
  requestId?: string | null;
  repository?: TaskRepository;
  logger?: Logger;
  logBuffer?: LogBuffer;
  now?: () => Date;
}): TrpcContext {
  return {
    repository: options.repository ?? getTaskRepository(),
    logger: options.logger ?? getLogger(),
    logBuffer: options.logBuffer ?? getLogBuffer(),
    requestId: resolveRequestId(options.requestId),
    source: options.source,
    now: options.now ?? (() => new Date()),
  };
}
