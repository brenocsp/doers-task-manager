import "server-only";
import { initTRPC, type TRPCError } from "@trpc/server";
import superjson from "superjson";
import { z, ZodError } from "zod";
import { buildLogEntry, writeLogLine } from "@/server/logging/log-entry";
import type { TrpcContext } from "./context";

/** Plain-English message for the user, by error code (api-contract "Error shape"). */
function userMessage(error: TRPCError, requestId: string | null): string {
  if (error.code === "INTERNAL_SERVER_ERROR") {
    // Never show internal details to the user (RNF-07).
    return `Something went wrong. Reference: ${requestId ?? "unknown"}.`;
  }
  if (error.code === "BAD_REQUEST" && error.cause instanceof ZodError) {
    return "Please check the highlighted fields.";
  }
  return error.message;
}

const t = initTRPC.context<TrpcContext>().create({
  // superjson keeps Date objects as dates between server and browser (ADR-001).
  transformer: superjson,
  errorFormatter({ shape, error, ctx }) {
    const requestId = ctx?.requestId ?? null;
    const fieldErrors =
      error.cause instanceof ZodError ? z.flattenError(error.cause).fieldErrors : undefined;
    // The stack trace is removed from every response (RNF-07); it is logged on the server only.
    const data = { ...shape.data };
    delete data.stack;
    return {
      ...shape,
      message: userMessage(error, requestId),
      data: { ...data, requestId, fieldErrors },
    };
  },
});

export const router = t.router;
export const createCallerFactory = t.createCallerFactory;
export const middleware = t.middleware;

/**
 * Logging middleware (QA-15, observability §2): every call, from the browser or from a Server
 * Component, writes one JSON line to stdout and one entry to the in-memory buffer. It only
 * observes: the result goes back unchanged, and a failure while logging never breaks the call.
 */
const logging = t.middleware(async ({ ctx, path, type, next, getRawInput }) => {
  const startedAt = new Date();
  const start = performance.now();
  const result = await next();
  try {
    const rawInput = await getRawInput().catch(() => undefined);
    const entry = buildLogEntry({
      id: crypto.randomUUID(),
      startedAt,
      durationMs: performance.now() - start,
      requestId: ctx.requestId,
      source: ctx.source,
      procedure: path,
      type,
      rawInput,
      result: result.ok ? { ok: true, data: result.data } : { ok: false, error: result.error },
    });
    ctx.logBuffer.add(entry);
    writeLogLine(ctx.logger, entry, result.ok ? undefined : result.error);
  } catch {
    // Logging must never break an API call.
  }
  return result;
});

/** Base for every task procedure: all calls are logged. */
export const publicProcedure = t.procedure.use(logging);

/**
 * Only for `logs.list`: reading the logs is not an API usage worth recording, and logging it
 * would fill the `/logs` page with its own refreshes (RN-12).
 */
export const unloggedProcedure = t.procedure;
