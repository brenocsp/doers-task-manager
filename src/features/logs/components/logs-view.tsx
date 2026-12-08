"use client";

import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { LocalDateTime } from "@/components/local-date-time";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import type { LogEntry, LogSummary } from "@/shared/log-types";
import { useTRPC } from "@/trpc/react";

/**
 * TEL-04 API logs (RF-TSK-09). The data was prefetched on the server; "Refresh" loads it again.
 * On Vercel each server instance has its own memory, so this page shows only the instance that
 * answered; the full stream is in the host's runtime logs (ADR-006, observability §7).
 */
export function LogsView() {
  const trpc = useTRPC();
  const query = useQuery(trpc.logs.list.queryOptions());

  return (
    <>
      <PageHeader
        eyebrow="API usage"
        title="API logs"
        aside={
          <Button
            variant="outline"
            size="sm"
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
          >
            <RefreshCw
              className={query.isFetching ? "animate-spin" : undefined}
              aria-hidden="true"
            />
            Refresh
          </Button>
        }
      />

      {query.isPending ? (
        <p role="status" className="text-muted-foreground">
          Loading logs…
        </p>
      ) : query.isError ? (
        <p role="alert" className="rounded-md bg-destructive-soft px-4 py-3 text-destructive">
          {query.error.message}
        </p>
      ) : query.data.entries.length === 0 ? (
        <section
          aria-labelledby="logs-empty"
          className="bg-dots grid justify-items-center gap-2 rounded-md border bg-muted px-6 py-10 text-center"
        >
          <h2 id="logs-empty" className="text-title">
            No API calls yet
          </h2>
          <p className="text-muted-foreground">Use the app and come back here.</p>
        </section>
      ) : (
        <div className="grid min-w-0 gap-6">
          <SummaryCards summary={query.data.summary} />
          <ProcedureTable summary={query.data.summary} />
          <EntriesList entries={query.data.entries} />
        </div>
      )}
    </>
  );
}

function formatMs(value: number) {
  return `${value.toFixed(1)} ms`;
}

function SummaryCards({ summary }: { summary: LogSummary }) {
  const stats = [
    { label: "Total calls", value: summary.totalCalls.toString() },
    { label: "Error rate", value: `${(summary.errorRate * 100).toFixed(1)}%` },
    { label: "Average duration", value: formatMs(summary.avgDurationMs) },
  ];
  return (
    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-md border bg-surface p-4">
          <dt className="text-eyebrow">{stat.label}</dt>
          <dd className="text-title mt-1">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ProcedureTable({ summary }: { summary: LogSummary }) {
  return (
    <section aria-labelledby="by-procedure" className="rounded-md border bg-surface">
      <h2 id="by-procedure" className="text-eyebrow border-b px-4 py-3">
        By procedure
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-2 font-medium">
                Procedure
              </th>
              <th scope="col" className="px-4 py-2 text-right font-medium">
                Calls
              </th>
              <th scope="col" className="px-4 py-2 text-right font-medium">
                Errors
              </th>
              <th scope="col" className="px-4 py-2 text-right font-medium">
                Avg.
              </th>
            </tr>
          </thead>
          <tbody>
            {summary.byProcedure.map((row) => (
              <tr key={row.procedure} className="border-t">
                <td className="px-4 py-2 font-mono text-[13px]">{row.procedure}</td>
                <td className="px-4 py-2 text-right">{row.calls}</td>
                <td className="px-4 py-2 text-right">{row.errors}</td>
                <td className="px-4 py-2 text-right whitespace-nowrap">
                  {formatMs(row.avgDurationMs)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function StatusBadge({ status }: { status: string }) {
  const ok = status === "ok";
  return (
    <span
      className={
        ok
          ? "inline-flex items-center gap-1.5"
          : "inline-flex items-center gap-1.5 font-medium text-destructive"
      }
    >
      <span
        aria-hidden="true"
        className={`size-2 rounded-full ${ok ? "bg-success" : "bg-destructive"}`}
      />
      {status}
    </span>
  );
}

function shortId(id: string | null) {
  return id ? id.slice(0, 8) : "—";
}

/** A table on wide screens; one small card per call on phones (design system §6). */
function EntriesList({ entries }: { entries: LogEntry[] }) {
  return (
    <section aria-labelledby="recent-calls" className="min-w-0 rounded-md border bg-surface">
      <h2 id="recent-calls" className="text-eyebrow border-b px-4 py-3">
        Recent calls ({entries.length})
      </h2>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <caption className="sr-only">Recent API calls, newest first</caption>
          <thead className="text-left text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-2 font-medium">
                Time
              </th>
              <th scope="col" className="px-4 py-2 font-medium">
                Procedure
              </th>
              <th scope="col" className="px-4 py-2 font-medium">
                Type
              </th>
              <th scope="col" className="px-4 py-2 font-medium">
                Source
              </th>
              <th scope="col" className="px-4 py-2 text-right font-medium">
                Duration
              </th>
              <th scope="col" className="px-4 py-2 font-medium">
                Result
              </th>
              <th scope="col" className="px-4 py-2 font-medium">
                Task
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id} className="border-t" data-testid="log-row">
                <td className="px-4 py-2 whitespace-nowrap text-muted-foreground">
                  <LocalDateTime date={entry.timestamp} timeOnly />
                </td>
                <td className="px-4 py-2 font-mono text-[13px]">{entry.procedure}</td>
                <td className="px-4 py-2">{entry.type}</td>
                <td className="px-4 py-2">{entry.source}</td>
                <td className="px-4 py-2 text-right whitespace-nowrap">
                  {formatMs(entry.durationMs)}
                </td>
                <td className="px-4 py-2">
                  <StatusBadge status={entry.status} />
                </td>
                <td
                  className="px-4 py-2 font-mono text-[13px] text-muted-foreground"
                  title={entry.taskId ?? undefined}
                >
                  {shortId(entry.taskId)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="grid md:hidden" aria-label="Recent API calls">
        {entries.map((entry) => (
          <li key={entry.id} className="grid gap-1 border-t px-4 py-3 text-sm first:border-t-0">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[13px]">{entry.procedure}</span>
              <StatusBadge status={entry.status} />
            </div>
            <p className="text-caption text-muted-foreground">
              <LocalDateTime date={entry.timestamp} timeOnly /> · {entry.type} · {entry.source} ·{" "}
              {formatMs(entry.durationMs)} · task {shortId(entry.taskId)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
