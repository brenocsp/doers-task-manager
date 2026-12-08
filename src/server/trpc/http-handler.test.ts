import superjson from "superjson";
import { describe, expect, it } from "vitest";
import { InMemoryTaskRepository } from "@/server/tasks/in-memory-task-repository";
import type { TaskRepository } from "@/server/tasks/task-repository";
import { createFakeClock, createSequentialIds } from "@/test/fakes";
import { handleTrpcRequest } from "./http-handler";

/*
 * Integration tests over the real HTTP handler (no network): they check what the browser
 * receives, including the error shape (api-contract "Error shape", RF-TSK-06, RNF-07).
 */

const BASE = "http://localhost/api/trpc";

type ErrorBody = {
  error: {
    json: {
      message: string;
      data: {
        code: string;
        httpStatus: number;
        requestId: string | null;
        fieldErrors?: Record<string, string[]>;
        stack?: string;
      };
    };
  };
};

function newRepository() {
  return new InMemoryTaskRepository({
    now: createFakeClock().now,
    generateId: createSequentialIds(),
  });
}

function query(path: string, input: unknown, headers: Record<string, string> = {}) {
  const encoded = encodeURIComponent(JSON.stringify(superjson.serialize(input)));
  return new Request(`${BASE}/${path}?input=${encoded}`, { headers });
}

function mutation(path: string, input: unknown) {
  return new Request(`${BASE}/${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(superjson.serialize(input)),
  });
}

describe("tRPC HTTP handler", () => {
  it("when a task is created over HTTP, it returns the task with dates as Date objects", async () => {
    const response = await handleTrpcRequest(mutation("task.create", { title: "Buy coffee" }), {
      repository: newRepository(),
    });
    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      result: { data: Parameters<typeof superjson.deserialize>[0] };
    };
    const task = superjson.deserialize<{ title: string; createdAt: Date }>(body.result.data);
    expect(task.title).toBe("Buy coffee");
    expect(task.createdAt).toBeInstanceOf(Date);
  });

  // AT-05 (over HTTP)
  it("when the title is empty, it answers 400 with the field error and a request id", async () => {
    const response = await handleTrpcRequest(mutation("task.create", { title: "  " }), {
      repository: newRepository(),
    });
    expect(response.status).toBe(400);
    const { error } = (await response.json()) as ErrorBody;
    expect(error.json.message).toBe("Please check the highlighted fields.");
    expect(error.json.data.fieldErrors?.title).toEqual(["Title is required."]);
    expect(error.json.data.requestId).toMatch(/^[A-Za-z0-9-]+$/);
  });

  it("when the task does not exist, it answers 404 'Task not found.'", async () => {
    const response = await handleTrpcRequest(
      query("task.byId", { id: "00000000-0000-4000-8000-0000000000ff" }),
      { repository: newRepository() },
    );
    expect(response.status).toBe(404);
    const { error } = (await response.json()) as ErrorBody;
    expect(error.json.message).toBe("Task not found.");
    expect(error.json.data.code).toBe("NOT_FOUND");
  });

  // AT-36
  it("when something unexpected fails, the message is plain English with the request id, and there is no stack trace", async () => {
    const broken = {
      list: () => {
        throw new Error("internal detail that must not leak");
      },
    } as unknown as TaskRepository;

    const response = await handleTrpcRequest(
      query("task.list", {}, { "x-request-id": "abc-123" }),
      { repository: broken },
    );

    expect(response.status).toBe(500);
    const text = await response.text();
    expect(text).not.toContain("internal detail that must not leak");
    const { error } = JSON.parse(text) as ErrorBody;
    expect(error.json.message).toBe("Something went wrong. Reference: abc-123.");
    expect(error.json.data.stack).toBeUndefined();
    expect(error.json.data.requestId).toBe("abc-123");
  });

  it("sends the request id back in the x-request-id header", async () => {
    const response = await handleTrpcRequest(
      query("task.list", {}, { "x-request-id": "trace-42" }),
      { repository: newRepository() },
    );
    expect(response.headers.get("x-request-id")).toBe("trace-42");
  });

  it("when the x-request-id header is not safe, it creates a new id", async () => {
    const response = await handleTrpcRequest(
      query("task.list", {}, { "x-request-id": "<script>" }),
      { repository: newRepository() },
    );
    expect(response.headers.get("x-request-id")).toMatch(/^[0-9a-f]{8}$/);
  });
});
