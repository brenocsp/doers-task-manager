import "server-only";
import { createCallerFactory, router } from "../init";
import { logsRouter } from "./logs-router";
import { taskRouter } from "./task-router";

/** Root router (api-contract.md). */
export const appRouter = router({
  task: taskRouter,
  logs: logsRouter,
});

export type AppRouter = typeof appRouter;

/** Calls procedures directly, without HTTP (Server Components and tests). */
export const createCaller = createCallerFactory(appRouter);
