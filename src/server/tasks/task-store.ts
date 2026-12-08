import "server-only";
import { InMemoryTaskRepository } from "./in-memory-task-repository";
import type { TaskRepository } from "./task-repository";

/*
 * One repository per server process (ADR-003). It is kept on `globalThis` because, in development,
 * Next.js reloads modules when code changes; a plain module variable would lose every task.
 */
const globalStore = globalThis as typeof globalThis & {
  __doersTaskRepository?: TaskRepository;
};

export function getTaskRepository(): TaskRepository {
  globalStore.__doersTaskRepository ??= new InMemoryTaskRepository();
  return globalStore.__doersTaskRepository;
}
