"use client";

import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Task, TaskPage } from "@/shared/task-types";
import { useTRPC } from "@/trpc/react";
import { describeError } from "../describe-error";

/**
 * Deletes a task (soft delete, RN-10) and gives feedback (RF-TSK-04, RF-TSK-06):
 * - success: the card leaves the cached list at once, then the list is refreshed;
 * - "not found" (already deleted elsewhere): a message, and the list is refreshed;
 * - any other failure: the card stays and the error toast offers "Try again".
 */
export function useDeleteTask() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const mutation = useMutation(trpc.task.delete.mutationOptions());

  function removeFromCachedList(id: string) {
    queryClient.setQueriesData<InfiniteData<TaskPage>>(trpc.task.list.pathFilter(), (old) =>
      old
        ? {
            ...old,
            pages: old.pages.map((page) => {
              const items = page.items.filter((item) => item.id !== id);
              const removed = page.items.length - items.length;
              return { ...page, items, totalActive: page.totalActive - removed };
            }),
          }
        : old,
    );
  }

  function deleteTask(task: Task) {
    mutation.mutate(
      { id: task.id },
      {
        onSuccess: async () => {
          removeFromCachedList(task.id);
          toast.success("Task deleted");
          await queryClient.invalidateQueries(trpc.task.pathFilter());
        },
        onError: async (error) => {
          const described = describeError(error);
          if (described.code === "NOT_FOUND") {
            removeFromCachedList(task.id);
            toast.error("Task not found.");
            await queryClient.invalidateQueries(trpc.task.pathFilter());
            return;
          }
          toast.error("Could not delete the task.", {
            description: described.code === "NETWORK" ? described.message : undefined,
            action: { label: "Try again", onClick: () => deleteTask(task) },
            duration: Infinity,
          });
        },
      },
    );
  }

  return { deleteTask, isPending: mutation.isPending };
}
