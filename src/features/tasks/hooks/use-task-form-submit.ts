"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { UseFormSetError } from "react-hook-form";
import { toast } from "sonner";
import type { TaskFormValues, TaskInput } from "@/shared/task-schema";
import { useTRPC } from "@/trpc/react";
import { describeError } from "../describe-error";

type Options = {
  mode: "create" | "edit";
  taskId?: string;
  setError: UseFormSetError<TaskFormValues>;
};

/**
 * Saves the task form: calls task.create or task.update, refreshes the cached list, shows the
 * success toast and goes back to the list. On failure it maps the server errors to the fields or
 * to a message at the top of the form, and keeps what the user typed (ADR-007, RF-TSK-06).
 */
export function useTaskFormSubmit({ mode, taskId, setError }: Options) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const create = useMutation(trpc.task.create.mutationOptions());
  const update = useMutation(trpc.task.update.mutationOptions());
  const isPending = create.isPending || update.isPending;

  async function submit(values: TaskInput) {
    if (isPending) return; // a second click while saving sends nothing (AT-35)
    setServerError(null);
    try {
      if (mode === "create") {
        await create.mutateAsync(values);
      } else {
        if (!taskId) throw new Error("taskId is required in edit mode");
        await update.mutateAsync({ id: taskId, ...values });
      }
      // Every cached task query (list pages, single task) is now old.
      await queryClient.invalidateQueries(trpc.task.pathFilter());
      toast.success(mode === "create" ? "Task created" : "Task updated");
      router.push("/");
    } catch (error) {
      const described = describeError(error);
      const fields = Object.entries(described.fieldErrors);
      for (const [field, messages] of fields) {
        if (field === "title" || field === "description") {
          setError(field, { message: messages?.[0] }, { shouldFocus: true });
        }
      }
      setServerError(
        described.code === "INTERNAL_SERVER_ERROR" || described.code === "NETWORK"
          ? `Could not save the task. ${described.message}`
          : described.message,
      );
    }
  }

  return { submit, serverError, isPending };
}
