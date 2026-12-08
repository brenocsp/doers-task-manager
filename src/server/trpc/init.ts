import "server-only";
import { initTRPC, type TRPCError } from "@trpc/server";
import superjson from "superjson";
import { z, ZodError } from "zod";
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
/** Base for every procedure. The logging middleware is added here in BL-12. */
export const publicProcedure = t.procedure;
