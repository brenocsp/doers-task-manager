"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { useTRPC } from "@/trpc/react";
import { useDeleteTask } from "../hooks/use-delete-task";
import { getNextTaskPageCursor, TASK_LIST_INPUT } from "../task-list-query";
import { DeleteTaskDialog } from "./delete-task-dialog";
import { EmptyState } from "./empty-state";
import { TaskCard } from "./task-card";

/**
 * TEL-01 task list. On the first load the data is already in the cache, because the page
 * prefetched it on the server (ADR-002); later pages are loaded by the infinite scroll (BL-10).
 */
export function TaskList() {
  const trpc = useTRPC();
  const { deleteTask } = useDeleteTask();
  const query = useInfiniteQuery(
    trpc.task.list.infiniteQueryOptions(TASK_LIST_INPUT, {
      getNextPageParam: getNextTaskPageCursor,
    }),
  );

  const tasks = query.data?.pages.flatMap((page) => page.items) ?? [];
  const totalActive = query.data?.pages[0]?.totalActive ?? 0;

  return (
    <>
      <PageHeader
        eyebrow="Your tasks"
        title="Tasks"
        aside={
          query.isSuccess && totalActive > 0 ? (
            <span className="text-caption text-muted-foreground">
              {totalActive} {totalActive === 1 ? "task" : "tasks"}
            </span>
          ) : null
        }
      />

      {query.isPending ? (
        <TaskListSkeleton />
      ) : query.isError ? (
        <p role="alert" className="rounded-md bg-destructive-soft px-4 py-3 text-destructive">
          {query.error.message}
        </p>
      ) : tasks.length === 0 ? (
        <EmptyState />
      ) : (
        <ul aria-label="Tasks" className="grid gap-3">
          {tasks.map((task) => (
            <li key={task.id}>
              <TaskCard
                task={task}
                actions={<DeleteTaskDialog task={task} onConfirm={() => deleteTask(task)} />}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function TaskListSkeleton() {
  return (
    <div className="grid gap-3" aria-busy="true">
      <span className="sr-only">Loading tasks…</span>
      {[0, 1].map((index) => (
        <div key={index} className="rounded-md border bg-surface p-4">
          <Skeleton className="h-5 w-3/5" />
          <Skeleton className="mt-3 h-4 w-4/5" />
        </div>
      ))}
    </div>
  );
}
