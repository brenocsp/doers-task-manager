"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { useTRPC } from "@/trpc/react";
import { useDeleteTask } from "../hooks/use-delete-task";
import { useIsVisible } from "../hooks/use-is-visible";
import { getNextTaskPageCursor, TASK_LIST_INPUT } from "../task-list-query";
import { DeleteTaskDialog } from "./delete-task-dialog";
import { EmptyState } from "./empty-state";
import { GenerateSamplesButton } from "./generate-samples-button";
import { TaskCard } from "./task-card";

/**
 * TEL-01 task list. On the first load the data is already in the cache, because the page
 * prefetched it on the server (ADR-002). Later pages load when a sentinel at the end of the list
 * becomes visible (infinite scroll, RF-TSK-07); the cursor keeps pages free of repeats (ADR-005).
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

  const { hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = query;
  const sentinel = useIsVisible<HTMLDivElement>();
  const { isVisible: sentinelVisible, isNearScreen } = sentinel;
  const pageCount = query.data?.pages.length ?? 0;
  // Load the next page while the end of the list is on screen. `pageCount` makes this run again
  // after every page (a fast answer can leave every other value unchanged), so a tall screen
  // keeps loading until the screen is full. `isNearScreen()` checks the real position, because
  // the visible state can be one frame old. After a failure it waits for "Try again".
  useEffect(() => {
    if (!sentinelVisible || !hasNextPage || isFetchingNextPage || isFetchNextPageError) return;
    if (isNearScreen()) void fetchNextPage();
  }, [
    sentinelVisible,
    pageCount,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
    isNearScreen,
  ]);

  return (
    <>
      <PageHeader
        title="Tasks"
        aside={
          query.isSuccess && totalActive > 0 ? (
            <>
              <span className="text-caption text-muted-foreground">
                {totalActive} {totalActive === 1 ? "task" : "tasks"}
              </span>
              <GenerateSamplesButton size="sm" />
            </>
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
        <EmptyState>
          <GenerateSamplesButton />
        </EmptyState>
      ) : (
        <>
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
          {isFetchingNextPage ? <TaskListSkeleton label="Loading more tasks…" /> : null}
          {query.isFetchNextPageError ? (
            <p
              role="alert"
              className="mt-3 rounded-md bg-destructive-soft px-4 py-3 text-destructive"
            >
              Could not load more tasks.{" "}
              <button
                type="button"
                className="font-medium underline"
                onClick={() => void fetchNextPage()}
              >
                Try again
              </button>
            </p>
          ) : null}
          {!hasNextPage && query.data.pages.length > 1 ? (
            <p className="text-eyebrow py-4 text-center">No more tasks</p>
          ) : null}
        </>
      )}
      {/* Sentinel for the infinite scroll: always rendered, so the observer is set up once. */}
      <div ref={sentinel.ref} aria-hidden="true" className="h-px" />
    </>
  );
}

function TaskListSkeleton({ label = "Loading tasks…" }: { label?: string }) {
  return (
    <div className="mt-3 grid gap-3" aria-busy="true">
      <span className="sr-only" role="status">
        {label}
      </span>
      {[0, 1].map((index) => (
        <div key={index} className="rounded-md border bg-surface p-4">
          <Skeleton className="h-5 w-3/5" />
          <Skeleton className="mt-3 h-4 w-4/5" />
        </div>
      ))}
    </div>
  );
}
