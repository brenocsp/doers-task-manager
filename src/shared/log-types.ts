/** One API call, as recorded by the logging middleware (RN-12, data-model §2). */
export type LogEntry = {
  id: string;
  /** When the call started. */
  timestamp: Date;
  /** Same for every call of one HTTP batch; shown to the user in error messages. */
  requestId: string;
  /** tRPC path, for example "task.update". */
  procedure: string;
  type: "query" | "mutation";
  /** "http" from the browser, "ssr" from a Server Component. */
  source: "http" | "ssr";
  durationMs: number;
  /** "ok" or the tRPC error code. */
  status: string;
  taskId: string | null;
  /** Lengths only: the text of a task is never logged (RN-12). */
  inputMeta: { titleLength?: number; descriptionLength?: number } | null;
};

export type ProcedureSummary = {
  procedure: string;
  calls: number;
  errors: number;
  avgDurationMs: number;
};

export type LogSummary = {
  totalCalls: number;
  /** Between 0 and 1. */
  errorRate: number;
  avgDurationMs: number;
  byProcedure: ProcedureSummary[];
};

export type LogsResult = { entries: LogEntry[]; summary: LogSummary };
