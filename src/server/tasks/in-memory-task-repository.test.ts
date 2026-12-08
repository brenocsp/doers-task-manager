import { beforeEach, describe, expect, it } from "vitest";
import { createFakeClock, createSequentialIds, type FakeClock } from "@/test/fakes";
import { InMemoryTaskRepository } from "./in-memory-task-repository";
import { InvalidCursorError, StorageLimitError, TaskNotFoundError } from "./task-errors";

let clock: FakeClock;
let repository: InMemoryTaskRepository;

function createRepository(maxTasks?: number) {
  return new InMemoryTaskRepository({
    now: clock.now,
    generateId: createSequentialIds(),
    maxTasks,
  });
}

/** Creates `count` tasks, one minute apart, titled "Task 1", "Task 2", ... */
function addTasks(count: number) {
  for (let index = 1; index <= count; index += 1) {
    repository.create({ title: `Task ${index}`, description: null });
    clock.advance(60_000);
  }
}

beforeEach(() => {
  clock = createFakeClock();
  repository = createRepository();
});

describe("create", () => {
  it("when a task is created, it gets a new id and createdAt = updatedAt = now (RN-03, RN-04, RN-09)", () => {
    const task = repository.create({ title: "Buy coffee", description: "Two bags" });
    expect(task).toEqual({
      id: "00000000-0000-4000-8000-000000000001",
      title: "Buy coffee",
      description: "Two bags",
      createdAt: new Date("2026-12-08T12:00:00.000Z"),
      updatedAt: new Date("2026-12-08T12:00:00.000Z"),
    });
  });

  it("when two tasks are created, their ids are different", () => {
    const first = repository.create({ title: "One", description: null });
    const second = repository.create({ title: "Two", description: null });
    expect(first.id).not.toBe(second.id);
  });

  it("when a returned task is changed by the caller, the stored task does not change", () => {
    const task = repository.create({ title: "Original", description: null });
    task.title = "Changed outside";
    expect(repository.getById(task.id).title).toBe("Original");
  });
});

describe("update", () => {
  it("when a task is updated, title, description and updatedAt change; id and createdAt do not", () => {
    const task = repository.create({ title: "Buy coffee", description: null });
    clock.advance(5 * 60_000);
    const updated = repository.update(task.id, { title: "Buy tea", description: "Green" });
    expect(updated).toEqual({
      id: task.id,
      title: "Buy tea",
      description: "Green",
      createdAt: task.createdAt,
      updatedAt: new Date("2026-12-08T12:05:00.000Z"),
    });
  });

  it("when the id does not exist, it throws TaskNotFoundError (RN-05)", () => {
    expect(() =>
      repository.update("00000000-0000-4000-8000-0000000000ff", { title: "X", description: null }),
    ).toThrow(TaskNotFoundError);
  });
});

describe("softDelete (RN-10, ADR-004)", () => {
  // AT-25
  it("when a task is deleted, it stays in the store with deletedAt = now, and updatedAt does not change", () => {
    const task = repository.create({ title: "Buy coffee", description: null });
    clock.advance(60_000);
    expect(repository.softDelete(task.id)).toEqual({ id: task.id });

    const stored = repository.inspectForTests(task.id);
    expect(stored?.deletedAt).toEqual(new Date("2026-12-08T12:01:00.000Z"));
    expect(stored?.updatedAt).toEqual(task.updatedAt);
  });

  it("when a task was deleted, getById, update and softDelete throw TaskNotFoundError (RN-05)", () => {
    const task = repository.create({ title: "Buy coffee", description: null });
    repository.softDelete(task.id);
    expect(() => repository.getById(task.id)).toThrow(TaskNotFoundError);
    expect(() => repository.update(task.id, { title: "Again", description: null })).toThrow(
      TaskNotFoundError,
    );
    expect(() => repository.softDelete(task.id)).toThrow(TaskNotFoundError);
  });

  it("when a task was deleted, it is not listed and not counted (RN-06)", () => {
    addTasks(3);
    const page = repository.list({ limit: 10 });
    const middle = page.items[1];
    if (!middle) throw new Error("expected 3 tasks");
    repository.softDelete(middle.id);

    const after = repository.list({ limit: 10 });
    expect(after.items.map((task) => task.title)).toEqual(["Task 3", "Task 1"]);
    expect(after.totalActive).toBe(2);
    expect(repository.countActive()).toBe(2);
  });
});

describe("list (RN-06, RN-07, ADR-005)", () => {
  it("lists active tasks newest first, with nextCursor null when everything fits", () => {
    addTasks(3);
    const page = repository.list({ limit: 10 });
    expect(page.items.map((task) => task.title)).toEqual(["Task 3", "Task 2", "Task 1"]);
    expect(page.nextCursor).toBeNull();
    expect(page.totalActive).toBe(3);
  });

  it("when there are no tasks, it returns an empty page", () => {
    expect(repository.list({ limit: 10 })).toEqual({ items: [], nextCursor: null, totalActive: 0 });
  });

  it("when there are 25 tasks, pages have 10, 10 and 5 items, with no repeated item", () => {
    addTasks(25);
    const first = repository.list({ limit: 10 });
    const second = repository.list({ limit: 10, cursor: first.nextCursor });
    const third = repository.list({ limit: 10, cursor: second.nextCursor });

    expect(first.items).toHaveLength(10);
    expect(second.items).toHaveLength(10);
    expect(third.items).toHaveLength(5);
    expect(third.nextCursor).toBeNull();

    const titles = [...first.items, ...second.items, ...third.items].map((task) => task.title);
    expect(new Set(titles).size).toBe(25);
    expect(titles[0]).toBe("Task 25");
    expect(titles[24]).toBe("Task 1");
  });

  it("when there are exactly 10 tasks, the first page has nextCursor null", () => {
    addTasks(10);
    expect(repository.list({ limit: 10 }).nextCursor).toBeNull();
  });

  // AT-16
  it("when two tasks have the same createdAt, the order uses id descending and is stable", () => {
    repository.create({ title: "First id", description: null });
    repository.create({ title: "Second id", description: null });
    const titles = repository.list({ limit: 10 }).items.map((task) => task.title);
    expect(titles).toEqual(["Second id", "First id"]);
    expect(repository.list({ limit: 10 }).items.map((task) => task.title)).toEqual(titles);
  });

  // AT-40
  it("when a task is created between page 1 and page 2, page 2 has no repeated item", () => {
    addTasks(15);
    const first = repository.list({ limit: 10 });
    repository.create({ title: "Created while scrolling", description: null });
    const second = repository.list({ limit: 10, cursor: first.nextCursor });

    const firstIds = new Set(first.items.map((task) => task.id));
    expect(second.items.some((task) => firstIds.has(task.id))).toBe(false);
    expect(second.items.map((task) => task.title)).toEqual([
      "Task 5",
      "Task 4",
      "Task 3",
      "Task 2",
      "Task 1",
    ]);
  });

  it.each([
    ["not-base64!"],
    ["bm90IGEgY3Vyc29y"],
    [Buffer.from("2026-99-99|x").toString("base64url")],
  ])("when the cursor is %j, it throws InvalidCursorError", (cursor) => {
    addTasks(2);
    expect(() => repository.list({ limit: 10, cursor })).toThrow(InvalidCursorError);
  });
});

describe("storage limit (RN-14)", () => {
  it("when the store is full, create throws StorageLimitError and adds nothing", () => {
    repository = createRepository(3);
    addTasks(3);
    expect(() => repository.create({ title: "One more", description: null })).toThrow(
      StorageLimitError,
    );
    expect(repository.countActive()).toBe(3);
  });

  it("deleted tasks also count toward the limit", () => {
    repository = createRepository(2);
    addTasks(2);
    const first = repository.list({ limit: 10 }).items[0];
    if (!first) throw new Error("expected a task");
    repository.softDelete(first.id);
    expect(() => repository.create({ title: "One more", description: null })).toThrow(
      StorageLimitError,
    );
  });

  it("the error message gives the limit", () => {
    repository = createRepository(1000);
    expect(new StorageLimitError(1000).message).toBe(
      "Storage limit reached: the demo keeps at most 1,000 tasks.",
    );
  });
});

describe("createMany", () => {
  it("adds every seed with its own createdAt (updatedAt = createdAt)", () => {
    const created = repository.createMany([
      { title: "Old", description: null, createdAt: new Date("2026-12-01T09:00:00.000Z") },
      { title: "Older", description: "Note", createdAt: new Date("2026-11-30T09:00:00.000Z") },
    ]);
    expect(created).toHaveLength(2);
    expect(created[0]?.updatedAt).toEqual(new Date("2026-12-01T09:00:00.000Z"));
    expect(repository.list({ limit: 10 }).items.map((task) => task.title)).toEqual([
      "Old",
      "Older",
    ]);
  });

  it("when the seeds do not all fit, it adds none (RN-14)", () => {
    repository = createRepository(3);
    addTasks(2);
    const seeds = [1, 2].map((index) => ({
      title: `Seed ${index}`,
      description: null,
      createdAt: clock.now(),
    }));
    expect(() => repository.createMany(seeds)).toThrow(StorageLimitError);
    expect(repository.countActive()).toBe(2);
  });
});
