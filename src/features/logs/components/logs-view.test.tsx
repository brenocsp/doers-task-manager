import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LogBuffer } from "@/server/logging/log-buffer";
import type { LogEntry } from "@/shared/log-types";
import { renderWithTrpc } from "@/test/render-with-trpc";
import { LogsView } from "./logs-view";

function entry(overrides: Partial<LogEntry>): LogEntry {
  return {
    id: crypto.randomUUID(),
    timestamp: new Date("2026-12-08T14:30:05.000Z"),
    requestId: "req",
    procedure: "task.create",
    type: "mutation",
    source: "http",
    durationMs: 3.4,
    status: "ok",
    taskId: "7f3e9c2a-0000-4000-8000-000000000001",
    inputMeta: { titleLength: 24 },
    ...overrides,
  };
}

describe("LogsView (RF-TSK-09)", () => {
  // AT-56
  it("when there are no calls, it shows 'No API calls yet'", async () => {
    renderWithTrpc(<LogsView />);
    expect(await screen.findByRole("heading", { name: "No API calls yet" })).toBeInTheDocument();
  });

  it("shows the summary and one row per call, newest first, with error codes", async () => {
    const logBuffer = new LogBuffer();
    logBuffer.add(entry({ procedure: "task.create" }));
    logBuffer.add(entry({ procedure: "task.byId", type: "query", status: "NOT_FOUND" }));
    renderWithTrpc(<LogsView />, { logBuffer });

    expect(await screen.findByText("Total calls")).toBeInTheDocument();
    expect(screen.getByText("50.0%")).toBeInTheDocument(); // 1 error out of 2 calls

    const table = screen.getByRole("table", { name: /Recent API calls/ });
    const rows = within(table).getAllByTestId("log-row");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent("task.byId");
    expect(rows[0]).toHaveTextContent("NOT_FOUND");
    expect(rows[1]).toHaveTextContent("task.create");
    expect(rows[1]).toHaveTextContent("7f3e9c2a");
  });
});
