import superjson from "superjson";
import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryTaskRepository } from "@/server/tasks/in-memory-task-repository";
import type { TaskRepository } from "@/server/tasks/task-repository";
import { createContext } from "@/server/trpc/context";
import { handleTrpcRequest } from "@/server/trpc/http-handler";
import { createCaller } from "@/server/trpc/routers/app-router";
import { createFakeClock, createSequentialIds } from "@/test/fakes";
import { LogBuffer } from "./log-buffer";
import { createLogger } from "./logger";

/*
 * Integration tests of the logging middleware (RN-12, RNF-11, observability §2). The logger
 * writes into an array, so the tests can read the exact JSON lines that go to stdout.
 */

let lines: string[];
let buffer: LogBuffer;
let repository: InMemoryTaskRepository;

function captureLogger() {
  return createLogger({ write: (line: string) => void lines.push(line) }, "info");
}

function callerWith(options: { repository?: TaskRepository; logBuffer?: LogBuffer } = {}) {
  return createCaller(
    createContext({
      source: "ssr",
      requestId: "req-1",
      repository: options.repository ?? repository,
      logger: captureLogger(),
      logBuffer: options.logBuffer ?? buffer,
    }),
  );
}

function parsedLines() {
  return lines.map((line) => JSON.parse(line) as Record<string, unknown>);
}

beforeEach(() => {
  lines = [];
  buffer = new LogBuffer();
  repository = new InMemoryTaskRepository({
    now: createFakeClock().now,
    generateId: createSequentialIds(),
  });
});

describe("logging middleware", () => {
  // AT-48
  it("when a procedure succeeds, it writes one JSON line with every RN-12 field and adds one entry to the buffer", async () => {
    const task = await callerWith().task.create({ title: "Buy coffee", description: "Two bags" });

    expect(lines).toHaveLength(1);
    const [line] = parsedLines();
    expect(line).toMatchObject({
      level: 30, // info
      msg: "api call",
      requestId: "req-1",
      procedure: "task.create",
      type: "mutation",
      source: "ssr",
      status: "ok",
      taskId: task.id,
      inputMeta: { titleLength: 10, descriptionLength: 8 },
    });
    expect(typeof line?.durationMs).toBe("number");
    expect(typeof line?.timestamp).toBe("string");

    const [entry] = buffer.list();
    expect(entry).toMatchObject({ procedure: "task.create", status: "ok", taskId: task.id });
  });

  // AT-49
  it("records source 'http' for calls that come through the HTTP handler", async () => {
    const response = await handleTrpcRequest(
      new Request(
        "http://localhost/api/trpc/task.list?input=" +
          encodeURIComponent(JSON.stringify(superjson.serialize({}))),
      ),
      { repository, logger: captureLogger(), logBuffer: buffer },
    );
    expect(response.status).toBe(200);
    expect(buffer.list()[0]).toMatchObject({
      procedure: "task.list",
      source: "http",
      type: "query",
    });
  });

  it("logs client errors with level warn and the error code as status", async () => {
    await expect(
      callerWith().task.byId({ id: "00000000-0000-4000-8000-0000000000ff" }),
    ).rejects.toThrow();
    const [line] = parsedLines();
    expect(line).toMatchObject({ level: 40, status: "NOT_FOUND", errorMessage: "Task not found." });
    expect(line?.taskId).toBe("00000000-0000-4000-8000-0000000000ff");
  });

  it("logs invalid input too (validation runs inside the logged call)", async () => {
    await expect(callerWith().task.create({ title: "" })).rejects.toThrow();
    expect(buffer.list()[0]).toMatchObject({
      status: "BAD_REQUEST",
      inputMeta: { titleLength: 0 },
    });
  });

  // AT-50
  it("when a procedure throws an unexpected error, it logs level error with the stack trace (console only)", async () => {
    const broken = {
      list: () => {
        throw new Error("disk on fire");
      },
    } as unknown as TaskRepository;

    await expect(callerWith({ repository: broken }).task.list({})).rejects.toThrow();
    const [line] = parsedLines();
    expect(line).toMatchObject({ level: 50, status: "INTERNAL_SERVER_ERROR" });
    expect(JSON.stringify(line?.err)).toContain("disk on fire");
    expect(JSON.stringify(line?.err)).toContain("stack");
    // The buffer (shown on the /logs page) has no error details.
    expect(JSON.stringify(buffer.list())).not.toContain("disk on fire");
  });

  // AT-51
  it("never logs the text of a task: only its length", async () => {
    await callerWith().task.create({ title: "Call Maria about the contract" });
    const everything = lines.join("\n") + JSON.stringify(buffer.list());
    expect(everything).not.toContain("Maria");
    expect(buffer.list()[0]?.inputMeta).toEqual({ titleLength: 29 });
  });

  // AT-54
  it("when writing the log fails, the procedure result is still returned", async () => {
    const failingBuffer = {
      add: () => {
        throw new Error("buffer broken");
      },
      list: () => [],
    } as unknown as LogBuffer;

    const task = await callerWith({ logBuffer: failingBuffer }).task.create({
      title: "Still saved",
    });
    expect(task.title).toBe("Still saved");
    expect(repository.countActive()).toBe(1);
  });
});
