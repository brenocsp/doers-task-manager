import "server-only";
import type { TRPCError } from "@trpc/server";
import type { Logger } from "pino";
import type { LogEntry, LogSummary } from "@/shared/log-types";

/*
 * Pure helpers of the logging middleware (observability §2). The middleware itself lives in
 * src/server/trpc/init.ts, because it needs the tRPC instance.
 */

type CallResult = { ok: true; data: unknown } | { ok: false; error: TRPCError };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** RN-12: lengths of the title and the description, never their text. */
function readInputMeta(rawInput: unknown): LogEntry["inputMeta"] {
  if (!isRecord(rawInput)) return null;
  const meta: NonNullable<LogEntry["inputMeta"]> = {};
  if (typeof rawInput.title === "string") meta.titleLength = rawInput.title.length;
  if (typeof rawInput.description === "string") {
    meta.descriptionLength = rawInput.description.length;
  }
  return Object.keys(meta).length > 0 ? meta : null;
}

/** The task id from the input (update, delete, byId) or from the output (create). */
function readTaskId(rawInput: unknown, result: CallResult): string | null {
  if (isRecord(rawInput) && typeof rawInput.id === "string") return rawInput.id.slice(0, 64);
  if (result.ok && isRecord(result.data) && typeof result.data.id === "string") {
    return result.data.id;
  }
  return null;
}

export function buildLogEntry(input: {
  id: string;
  startedAt: Date;
  durationMs: number;
  requestId: string;
  source: LogEntry["source"];
  procedure: string;
  type: string;
  rawInput: unknown;
  result: CallResult;
}): LogEntry {
  return {
    id: input.id,
    timestamp: input.startedAt,
    requestId: input.requestId,
    procedure: input.procedure,
    type: input.type === "mutation" ? "mutation" : "query",
    source: input.source,
    durationMs: Math.round(input.durationMs * 100) / 100,
    status: input.result.ok ? "ok" : input.result.error.code,
    taskId: readTaskId(input.rawInput, input.result),
    inputMeta: readInputMeta(input.rawInput),
  };
}

const CLIENT_ERRORS = new Set(["BAD_REQUEST", "NOT_FOUND", "PRECONDITION_FAILED"]);

/** Levels (observability §3): info for ok, warn for client errors, error (with stack) otherwise. */
export function writeLogLine(logger: Logger, entry: LogEntry, error?: TRPCError): void {
  const fields = { ...entry, timestamp: entry.timestamp.toISOString() };
  if (!error) {
    logger.info(fields, "api call");
  } else if (CLIENT_ERRORS.has(error.code)) {
    logger.warn({ ...fields, errorMessage: error.message }, "api call");
  } else {
    // The stack trace goes to the server log only, never to the API response (RNF-07).
    logger.error({ ...fields, err: error.cause ?? error }, "api call");
  }
}

/** Summary shown on the /logs page (RF-TSK-09). */
export function summarizeLogs(entries: LogEntry[]): LogSummary {
  const totalCalls = entries.length;
  const errors = entries.filter((entry) => entry.status !== "ok").length;
  const totalDuration = entries.reduce((sum, entry) => sum + entry.durationMs, 0);

  const groups = new Map<string, { calls: number; errors: number; duration: number }>();
  for (const entry of entries) {
    const group = groups.get(entry.procedure) ?? { calls: 0, errors: 0, duration: 0 };
    group.calls += 1;
    group.errors += entry.status === "ok" ? 0 : 1;
    group.duration += entry.durationMs;
    groups.set(entry.procedure, group);
  }

  return {
    totalCalls,
    errorRate: totalCalls === 0 ? 0 : errors / totalCalls,
    avgDurationMs: totalCalls === 0 ? 0 : round(totalDuration / totalCalls),
    byProcedure: [...groups.entries()]
      .map(([procedure, group]) => ({
        procedure,
        calls: group.calls,
        errors: group.errors,
        avgDurationMs: round(group.duration / group.calls),
      }))
      .sort((a, b) => b.calls - a.calls || a.procedure.localeCompare(b.procedure)),
  };
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
