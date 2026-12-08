import { describe, expect, it } from "vitest";
import type { LogEntry } from "@/shared/log-types";
import { LogBuffer, getLogBuffer } from "./log-buffer";

function entry(index: number): LogEntry {
  return {
    id: `entry-${index}`,
    timestamp: new Date(Date.UTC(2026, 11, 8, 12, 0, index)),
    requestId: "req",
    procedure: "task.list",
    type: "query",
    source: "http",
    durationMs: 1,
    status: "ok",
    taskId: null,
    inputMeta: null,
  };
}

describe("LogBuffer (RN-13)", () => {
  it("lists entries newest first", () => {
    const buffer = new LogBuffer(10);
    [1, 2, 3].forEach((index) => buffer.add(entry(index)));
    expect(buffer.list().map((item) => item.id)).toEqual(["entry-3", "entry-2", "entry-1"]);
  });

  // AT-52
  it("when 501 entries are added, it keeps the last 500, newest first", () => {
    const buffer = new LogBuffer();
    for (let index = 1; index <= 501; index += 1) buffer.add(entry(index));
    const listed = buffer.list();
    expect(listed).toHaveLength(500);
    expect(listed[0]?.id).toBe("entry-501");
    expect(listed.at(-1)?.id).toBe("entry-2");
  });

  it("returns a copy, so the caller cannot change the buffer", () => {
    const buffer = new LogBuffer(10);
    buffer.add(entry(1));
    buffer.list().pop();
    expect(buffer.size).toBe(1);
  });

  it("getLogBuffer returns the same buffer on every call", () => {
    expect(getLogBuffer()).toBe(getLogBuffer());
  });
});
