import "server-only";
import { getTaskRepository } from "@/server/tasks/task-store";
import type { TaskRepository } from "@/server/tasks/task-repository";

/** Where a call came from: the browser through HTTP, or a Server Component (observability §2). */
export type CallSource = "http" | "ssr";

export type TrpcContext = {
  repository: TaskRepository;
  /** Shared by every call in one HTTP batch; shown to the user in error messages (RNF-11). */
  requestId: string;
  source: CallSource;
};

const SAFE_REQUEST_ID = /^[A-Za-z0-9-]{1,64}$/;

/** Uses the `x-request-id` sent by the client when it is safe; otherwise creates a new one. */
export function resolveRequestId(fromHeader?: string | null): string {
  if (fromHeader && SAFE_REQUEST_ID.test(fromHeader)) return fromHeader;
  return crypto.randomUUID().slice(0, 8);
}

export function createContext(options: {
  source: CallSource;
  requestId?: string | null;
  repository?: TaskRepository;
}): TrpcContext {
  return {
    repository: options.repository ?? getTaskRepository(),
    requestId: resolveRequestId(options.requestId),
    source: options.source,
  };
}
