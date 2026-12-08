import { getNextTaskPageCursor, TASK_LIST_INPUT } from "@/features/tasks/task-list-query";
import { TaskList } from "@/features/tasks/components/task-list";
import { getQueryClient, HydrateClient, trpc } from "@/trpc/server";

/*
 * TEL-01 task list (RF-TSK-02).
 * The tasks live in memory, not in a `fetch`, so Next.js cannot see that they change. Without
 * this line the page would be rendered once at build time, empty, and never change (ADR-002).
 */
export const dynamic = "force-dynamic";

export default async function HomePage() {
  // SSR: the first page of tasks is fetched on the server and sent with the HTML.
  await getQueryClient().prefetchInfiniteQuery(
    trpc.task.list.infiniteQueryOptions(TASK_LIST_INPUT, {
      getNextPageParam: getNextTaskPageCursor,
    }),
  );

  return (
    <HydrateClient>
      <TaskList />
    </HydrateClient>
  );
}
