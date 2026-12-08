/**
 * A task as the API returns it. `deletedAt` is never part of it (ADR-004).
 */
export type Task = {
  id: string;
  title: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
};

/** One page of the task list (ADR-005). */
export type TaskPage = {
  items: Task[];
  /** Opaque cursor of the next page, or null on the last page. */
  nextCursor: string | null;
  /** Number of active (not deleted) tasks. */
  totalActive: number;
};
