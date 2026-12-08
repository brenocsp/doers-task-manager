import { TRPCError } from "@trpc/server";
import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryTaskRepository } from "@/server/tasks/in-memory-task-repository";
import { createFakeClock, createSequentialIds, type FakeClock } from "@/test/fakes";
import { createContext } from "../context";
import { createCaller } from "./app-router";

/*
 * Integration tests of the task procedures, called through the tRPC server caller with a fresh
 * in-memory repository (test-strategy §1). Scenario ids (AT-NN) come from test-strategy.md.
 */

const UNKNOWN_ID = "00000000-0000-4000-8000-0000000000ff";
let clock: FakeClock;
let repository: InMemoryTaskRepository;
let caller: ReturnType<typeof createCaller>;

function setup(maxTasks?: number) {
  clock = createFakeClock();
  repository = new InMemoryTaskRepository({
    now: clock.now,
    generateId: createSequentialIds(),
    maxTasks,
  });
  caller = createCaller(
    createContext({ source: "ssr", requestId: "test", repository, now: clock.now }),
  );
}

async function expectTrpcError(
  promise: Promise<unknown>,
  code: TRPCError["code"],
  message?: string,
) {
  const error = await promise.then(
    () => null,
    (caught: unknown) => caught,
  );
  expect(error).toBeInstanceOf(TRPCError);
  expect((error as TRPCError).code).toBe(code);
  if (message) expect((error as TRPCError).message).toBe(message);
}

async function addTasks(count: number) {
  for (let index = 1; index <= count; index += 1) {
    await caller.task.create({ title: `Task ${index}` });
    clock.advance(60_000);
  }
}

beforeEach(() => setup());

describe("task.create (RF-TSK-01)", () => {
  // AT-01
  it("when a valid title and description are sent, it creates a task with a new UUID and createdAt = updatedAt = now", async () => {
    const task = await caller.task.create({ title: "Buy coffee", description: "Two bags" });
    expect(task.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(task.title).toBe("Buy coffee");
    expect(task.description).toBe("Two bags");
    expect(task.createdAt).toEqual(new Date("2026-12-08T12:00:00.000Z"));
    expect(task.updatedAt).toEqual(task.createdAt);
  });

  // AT-05
  it("when the title is empty, it returns BAD_REQUEST and saves nothing", async () => {
    await expectTrpcError(caller.task.create({ title: "   " }), "BAD_REQUEST");
    expect(repository.countActive()).toBe(0);
  });

  // AT-46
  it("when the store has reached the limit (deleted tasks included), it returns PRECONDITION_FAILED and changes nothing", async () => {
    setup(3);
    await addTasks(3);
    const first = (await caller.task.list({})).items[0];
    if (!first) throw new Error("expected a task");
    await caller.task.delete({ id: first.id });

    await expectTrpcError(
      caller.task.create({ title: "One more" }),
      "PRECONDITION_FAILED",
      "Storage limit reached: the demo keeps at most 3 tasks.",
    );
    expect(repository.countActive()).toBe(2);
  });
});

describe("task.list (RF-TSK-02, RF-TSK-07)", () => {
  // AT-12
  it("when there are 3 tasks, it returns them newest first, with totalActive 3 and nextCursor null", async () => {
    await addTasks(3);
    const page = await caller.task.list({});
    expect(page.items.map((task) => task.title)).toEqual(["Task 3", "Task 2", "Task 1"]);
    expect(page.totalActive).toBe(3);
    expect(page.nextCursor).toBeNull();
  });

  // AT-15
  it("when some tasks are deleted, they are not returned and not counted", async () => {
    await addTasks(3);
    const [newest] = (await caller.task.list({})).items;
    if (!newest) throw new Error("expected a task");
    await caller.task.delete({ id: newest.id });

    const page = await caller.task.list({});
    expect(page.items.map((task) => task.title)).toEqual(["Task 2", "Task 1"]);
    expect(page.totalActive).toBe(2);
  });

  // AT-38
  it("when there are 25 tasks, pages have 10, 10 and 5 items and the last nextCursor is null", async () => {
    await addTasks(25);
    const first = await caller.task.list({});
    const second = await caller.task.list({ cursor: first.nextCursor });
    const third = await caller.task.list({ cursor: second.nextCursor });
    expect([first.items.length, second.items.length, third.items.length]).toEqual([10, 10, 5]);
    expect(third.nextCursor).toBeNull();
  });

  it("uses a page size of 10 by default and accepts another limit up to 50", async () => {
    await addTasks(12);
    expect((await caller.task.list({})).items).toHaveLength(10);
    expect((await caller.task.list({ limit: 5 })).items).toHaveLength(5);
  });

  // AT-39
  it("when the cursor is not valid, it returns BAD_REQUEST", async () => {
    await addTasks(2);
    await expectTrpcError(caller.task.list({ cursor: "made-up-cursor" }), "BAD_REQUEST");
  });

  // AT-39
  it.each([[0], [51]])("when limit is %s, it returns BAD_REQUEST", async (limit) => {
    await expectTrpcError(caller.task.list({ limit }), "BAD_REQUEST");
  });
});

describe("task.byId (RF-TSK-05)", () => {
  // AT-32
  it("when the id exists, it returns the task", async () => {
    const created = await caller.task.create({ title: "Buy coffee" });
    await expect(caller.task.byId({ id: created.id })).resolves.toEqual(created);
  });

  // AT-33
  it("when the id is not a UUID, it returns BAD_REQUEST", async () => {
    await expectTrpcError(caller.task.byId({ id: "42" }), "BAD_REQUEST");
  });

  it("when the id does not exist, it returns NOT_FOUND 'Task not found.'", async () => {
    await expectTrpcError(caller.task.byId({ id: UNKNOWN_ID }), "NOT_FOUND", "Task not found.");
  });
});

describe("task.update (RF-TSK-03)", () => {
  // AT-19
  it("when a task is updated, title and description change, updatedAt = now, and id and createdAt stay", async () => {
    const created = await caller.task.create({ title: "Buy coffee" });
    clock.advance(10 * 60_000);
    const updated = await caller.task.update({
      id: created.id,
      title: "Buy tea",
      description: "Green tea",
    });
    expect(updated).toEqual({
      id: created.id,
      title: "Buy tea",
      description: "Green tea",
      createdAt: created.createdAt,
      updatedAt: new Date("2026-12-08T12:10:00.000Z"),
    });
  });

  it("when the description is cleared, it becomes null", async () => {
    const created = await caller.task.create({ title: "Buy coffee", description: "Two bags" });
    const updated = await caller.task.update({
      id: created.id,
      title: "Buy coffee",
      description: "",
    });
    expect(updated.description).toBeNull();
  });

  // AT-20
  it("when the new title is empty, it returns BAD_REQUEST and the task does not change", async () => {
    const created = await caller.task.create({ title: "Buy coffee" });
    await expectTrpcError(caller.task.update({ id: created.id, title: "" }), "BAD_REQUEST");
    expect((await caller.task.byId({ id: created.id })).title).toBe("Buy coffee");
  });

  // AT-21
  it("when the id does not exist, it returns NOT_FOUND 'Task not found.'", async () => {
    await expectTrpcError(
      caller.task.update({ id: UNKNOWN_ID, title: "Anything" }),
      "NOT_FOUND",
      "Task not found.",
    );
  });

  // AT-22
  it("when the task was deleted, it returns NOT_FOUND", async () => {
    const created = await caller.task.create({ title: "Buy coffee" });
    await caller.task.delete({ id: created.id });
    await expectTrpcError(caller.task.update({ id: created.id, title: "Again" }), "NOT_FOUND");
  });
});

describe("task.delete (RF-TSK-04)", () => {
  // AT-26
  it("when a task is deleted, it returns { id }, and no output ever contains deletedAt", async () => {
    const created = await caller.task.create({ title: "Buy coffee" });
    const updated = await caller.task.update({ id: created.id, title: "Buy tea" });
    const listed = (await caller.task.list({})).items[0];
    const fetched = await caller.task.byId({ id: created.id });

    for (const output of [created, updated, listed, fetched]) {
      expect(output).toBeDefined();
      expect(Object.keys(output ?? {})).not.toContain("deletedAt");
    }
    await expect(caller.task.delete({ id: created.id })).resolves.toEqual({ id: created.id });
  });

  // AT-27
  it("when the task is already deleted, delete and byId return NOT_FOUND", async () => {
    const created = await caller.task.create({ title: "Buy coffee" });
    await caller.task.delete({ id: created.id });
    await expectTrpcError(caller.task.delete({ id: created.id }), "NOT_FOUND");
    await expectTrpcError(caller.task.byId({ id: created.id }), "NOT_FOUND");
  });
});

describe("task.generateSamples (RF-TSK-08)", () => {
  // AT-42
  it("creates 50 tasks with valid titles and dates in the last 14 days", async () => {
    const before = clock.now().getTime();
    await expect(caller.task.generateSamples()).resolves.toEqual({ created: 50, totalActive: 50 });

    const page = await caller.task.list({ limit: 50 });
    expect(page.items).toHaveLength(50);
    for (const task of page.items) {
      expect(task.title.length).toBeGreaterThan(0);
      expect(task.createdAt.getTime()).toBeLessThanOrEqual(before);
      expect(task.createdAt.getTime()).toBeGreaterThan(before - 15 * 24 * 60 * 60 * 1000);
    }
  });

  // AT-43
  it("when it runs twice, the total grows by 50 each time", async () => {
    await caller.task.generateSamples();
    await expect(caller.task.generateSamples()).resolves.toEqual({
      created: 50,
      totalActive: 100,
    });
  });

  it("tasks created by the user afterwards stay on top of the list (D-2)", async () => {
    await caller.task.generateSamples();
    const mine = await caller.task.create({ title: "Mine" });
    expect((await caller.task.list({})).items[0]?.id).toBe(mine.id);
  });

  // AT-47
  it("when the 50 new tasks would pass the storage limit, it returns PRECONDITION_FAILED and creates none", async () => {
    setup(60);
    await addTasks(11);
    await expectTrpcError(caller.task.generateSamples(), "PRECONDITION_FAILED");
    expect(repository.countActive()).toBe(11);
  });
});
