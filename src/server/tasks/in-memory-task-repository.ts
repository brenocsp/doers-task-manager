import "server-only";
import { STORE_MAX_TASKS, taskInputSchema, type TaskInput } from "@/shared/task-schema";
import type { Task, TaskPage } from "@/shared/task-types";
import { decodeCursor, encodeCursor, isAfterCursor, compareNewestFirst } from "./task-cursor";
import { StorageLimitError, TaskNotFoundError } from "./task-errors";
import type { TaskRepository, TaskSeed } from "./task-repository";

/** How a task is stored. `deletedAt` stays on the server only (ADR-004). */
export type TaskRecord = Task & { deletedAt: Date | null };

export type InMemoryTaskRepositoryOptions = {
  /** Clock; tests pass a fake one (ADR-003). */
  now?: () => Date;
  /** Id generator; tests pass a sequential one. */
  generateId?: () => string;
  /** RN-14: maximum number of stored tasks, deleted ones included. */
  maxTasks?: number;
};

/**
 * Tasks kept in a Map in the server memory (F-02, ADR-003).
 *
 * Node.js runs JavaScript on one thread and every method here is synchronous, so two requests
 * can never change the same task at the same time inside one process.
 */
export class InMemoryTaskRepository implements TaskRepository {
  private readonly tasks = new Map<string, TaskRecord>();
  private readonly now: () => Date;
  private readonly generateId: () => string;
  private readonly maxTasks: number;

  constructor(options: InMemoryTaskRepositoryOptions = {}) {
    this.now = options.now ?? (() => new Date());
    this.generateId = options.generateId ?? (() => crypto.randomUUID());
    this.maxTasks = options.maxTasks ?? STORE_MAX_TASKS;
  }

  list({ cursor, limit }: { cursor?: string | null; limit: number }): TaskPage {
    const position = cursor ? decodeCursor(cursor) : null;
    const active = this.activeRecords().sort(compareNewestFirst);
    const remaining = position ? active.filter((task) => isAfterCursor(task, position)) : active;
    const items = remaining.slice(0, limit);
    const last = items.at(-1);
    const hasMore = remaining.length > limit;

    return {
      items: items.map(toTask),
      nextCursor: hasMore && last ? encodeCursor(last) : null,
      totalActive: active.length,
    };
  }

  getById(id: string): Task {
    return toTask(this.findActive(id));
  }

  create(input: TaskInput): Task {
    this.ensureRoomFor(1);
    const now = this.now();
    const record = this.buildRecord(input, now);
    this.tasks.set(record.id, record);
    return toTask(record);
  }

  update(id: string, input: TaskInput): Task {
    const record = this.findActive(id);
    // The schema runs again here so the rules hold even for callers that skip the API (RN-08).
    const { title, description } = taskInputSchema.parse(input);
    record.title = title;
    record.description = description;
    record.updatedAt = this.now(); // RN-09; createdAt never changes (RN-04)
    return toTask(record);
  }

  softDelete(id: string): { id: string } {
    const record = this.findActive(id);
    record.deletedAt = this.now(); // RN-10: hidden forever, never removed from memory
    return { id: record.id };
  }

  createMany(seeds: TaskSeed[]): Task[] {
    // All or nothing: either every seed fits, or none is added (RN-14).
    this.ensureRoomFor(seeds.length);
    const records = seeds.map((seed) => this.buildRecord(seed, seed.createdAt));
    for (const record of records) {
      this.tasks.set(record.id, record);
    }
    return records.map(toTask);
  }

  countActive(): number {
    return this.activeRecords().length;
  }

  /** Only for tests: the stored record, including `deletedAt`. */
  inspectForTests(id: string): TaskRecord | undefined {
    const record = this.tasks.get(id);
    return record ? { ...record } : undefined;
  }

  private buildRecord(input: TaskInput, createdAt: Date): TaskRecord {
    const { title, description } = taskInputSchema.parse(input);
    return {
      id: this.generateId(),
      title,
      description,
      createdAt: new Date(createdAt),
      updatedAt: new Date(createdAt), // RN-09: equal to createdAt until the first edit
      deletedAt: null,
    };
  }

  private activeRecords(): TaskRecord[] {
    return [...this.tasks.values()].filter((task) => task.deletedAt === null);
  }

  /** RN-05: a missing task and a deleted task give the same error. */
  private findActive(id: string): TaskRecord {
    const record = this.tasks.get(id);
    if (!record || record.deletedAt !== null) {
      throw new TaskNotFoundError();
    }
    return record;
  }

  private ensureRoomFor(count: number): void {
    if (this.tasks.size + count > this.maxTasks) {
      throw new StorageLimitError(this.maxTasks);
    }
  }
}

/** Copy without `deletedAt`, so callers can never change the stored record (ADR-004). */
function toTask(record: TaskRecord): Task {
  return {
    id: record.id,
    title: record.title,
    description: record.description,
    createdAt: new Date(record.createdAt),
    updatedAt: new Date(record.updatedAt),
  };
}
