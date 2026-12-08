import { TRPCClientError } from "@trpc/client";
import type { AppRouter } from "@/server/trpc/routers/app-router";

export type DescribedError = {
  /** tRPC error code, or "NETWORK" when the server did not answer. */
  code: string;
  /** Plain-English message from the server (already safe to show, RNF-07). */
  message: string;
  /** Messages per field, when the input broke a rule (RN-01, RN-02). */
  fieldErrors: Partial<Record<string, string[]>>;
};

/** Turns any error from a tRPC call into something the UI can show (RF-TSK-06). */
export function describeError(error: unknown): DescribedError {
  if (error instanceof TRPCClientError) {
    const typed = error as TRPCClientError<AppRouter>;
    const data = typed.data;
    if (data) {
      return {
        code: data.code,
        message: typed.message,
        fieldErrors: data.fieldErrors ?? {},
      };
    }
  }
  return {
    code: "NETWORK",
    message: "The server did not answer. Please check your connection and try again.",
    fieldErrors: {},
  };
}
