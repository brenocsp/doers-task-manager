import "server-only";
import { createCallerFactory, router } from "../init";
import { taskRouter } from "./task-router";

/** Root router. `logs` is added in BL-12. */
export const appRouter = router({
  task: taskRouter,
});

export type AppRouter = typeof appRouter;

/** Calls procedures directly, without HTTP (Server Components and tests). */
export const createCaller = createCallerFactory(appRouter);
