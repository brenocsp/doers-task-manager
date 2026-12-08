import type { TaskPage } from "@/shared/task-types";

/*
 * The task list query must use the SAME key on the server (prefetch) and in the browser
 * (useInfiniteQuery), otherwise the hydrated data would not be found (ADR-002).
 */

/** Input of task.list without the cursor; tRPC adds the cursor for each page. */
export const TASK_LIST_INPUT = {};

export function getNextTaskPageCursor(lastPage: TaskPage): string | undefined {
  return lastPage.nextCursor ?? undefined;
}
