import "server-only";
import { LOG_BUFFER_SIZE } from "@/shared/task-schema";
import type { LogEntry } from "@/shared/log-types";

/**
 * The last N log entries, kept in memory for the /logs page (RN-13). When the buffer is full,
 * a new entry pushes out the oldest one.
 */
export class LogBuffer {
  private readonly entries: LogEntry[] = [];

  constructor(private readonly capacity = LOG_BUFFER_SIZE) {}

  add(entry: LogEntry): void {
    this.entries.push(entry);
    if (this.entries.length > this.capacity) this.entries.shift();
  }

  /** Newest first. Returns a copy, so callers cannot change the buffer. */
  list(): LogEntry[] {
    return [...this.entries].reverse();
  }

  get size(): number {
    return this.entries.length;
  }
}

/* One buffer per server process, kept on globalThis like the repository (ADR-003). */
const globalStore = globalThis as typeof globalThis & { __doersLogBuffer?: LogBuffer };

export function getLogBuffer(): LogBuffer {
  globalStore.__doersLogBuffer ??= new LogBuffer();
  return globalStore.__doersLogBuffer;
}
