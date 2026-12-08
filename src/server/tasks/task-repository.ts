import "server-only";
import type { TaskInput } from "@/shared/task-schema";
import type { Task, TaskPage } from "@/shared/task-types";

/** A task to create with a given creation date (used by the sample generator, RN-11). */
export type TaskSeed = TaskInput & { createdAt: Date };

/**
 * Storage of tasks (ADR-003). The app uses the in-memory implementation; a database
 * implementation could replace it without changing the API.
 *
 * Every method that receives an id throws TaskNotFoundError when the task does not exist
 * or was deleted (RN-05). Methods that add tasks throw StorageLimitError when the store
 * is full (RN-14).
 */
export interface TaskRepository {
  /** Active tasks, newest first, one page at a time (RN-06, RN-07, ADR-005). */
  list(options: { cursor?: string | null; limit: number }): TaskPage;
  getById(id: string): Task;
  create(input: TaskInput): Task;
  update(id: string, input: TaskInput): Task;
  /** Soft delete: the task stays in memory with a deletion date (RN-10, ADR-004). */
  softDelete(id: string): { id: string };
  /** Adds several tasks at once; adds none if they do not all fit (RN-14). */
  createMany(seeds: TaskSeed[]): Task[];
  countActive(): number;
}
