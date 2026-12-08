import "server-only";
import { summarizeLogs } from "@/server/logging/log-entry";
import type { LogsResult } from "@/shared/log-types";
import { publicProcedure, router } from "../init";

/** RF-TSK-09: the log entries kept in memory, newest first, with a summary (RN-12, RN-13). */
export const logsRouter = router({
  list: publicProcedure.query(({ ctx }): LogsResult => {
    const entries = ctx.logBuffer.list();
    return { entries, summary: summarizeLogs(entries) };
  }),
});
