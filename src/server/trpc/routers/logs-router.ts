import "server-only";
import { summarizeLogs } from "@/server/logging/log-entry";
import type { LogsResult } from "@/shared/log-types";
import { router, unloggedProcedure } from "../init";

/** RF-TSK-09: the log entries kept in memory, newest first, with a summary (RN-12, RN-13).
 * This read is not logged itself (RN-12). */
export const logsRouter = router({
  list: unloggedProcedure.query(({ ctx }): LogsResult => {
    const entries = ctx.logBuffer.list();
    return { entries, summary: summarizeLogs(entries) };
  }),
});
