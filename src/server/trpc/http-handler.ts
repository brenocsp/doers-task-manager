import "server-only";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import type { Logger } from "pino";
import type { LogBuffer } from "@/server/logging/log-buffer";
import type { TaskRepository } from "@/server/tasks/task-repository";
import { createContext } from "./context";
import { appRouter } from "./routers/app-router";

export const TRPC_ENDPOINT = "/api/trpc";

/**
 * Handles a tRPC call from the browser (CON-03). Kept apart from the Next.js route file so
 * integration tests can call it with a plain `Request` and their own repository.
 */
export function handleTrpcRequest(
  request: Request,
  options: { repository?: TaskRepository; logger?: Logger; logBuffer?: LogBuffer } = {},
) {
  return fetchRequestHandler({
    endpoint: TRPC_ENDPOINT,
    req: request,
    router: appRouter,
    createContext: () =>
      createContext({
        source: "http",
        requestId: request.headers.get("x-request-id"),
        repository: options.repository,
        logger: options.logger,
        logBuffer: options.logBuffer,
      }),
    // Sends the request id back, so a problem seen in the browser can be found in the logs.
    responseMeta: ({ ctx }) => ({
      headers: ctx ? new Headers({ "x-request-id": ctx.requestId }) : new Headers(),
    }),
  });
}
