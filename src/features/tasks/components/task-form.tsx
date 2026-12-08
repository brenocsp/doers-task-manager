"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DESCRIPTION_MAX,
  TITLE_MAX,
  taskInputSchema,
  type TaskFormValues,
  type TaskInput,
} from "@/shared/task-schema";
import type { Task } from "@/shared/task-types";
import { useTaskFormSubmit } from "../hooks/use-task-form-submit";

/**
 * Create / edit form (TEL-02, TEL-03). State is handled with hooks: `useForm` (React Hook Form)
 * with the shared Zod schema, plus `useTaskFormSubmit` for the API call (F-14, ADR-007).
 */
export function TaskForm({ mode, task }: { mode: "create" | "edit"; task?: Task }) {
  const form = useForm<TaskFormValues, unknown, TaskInput>({
    resolver: zodResolver(taskInputSchema),
    defaultValues: { title: task?.title ?? "", description: task?.description ?? "" },
  });
  const { submit, serverError, isPending } = useTaskFormSubmit({
    mode,
    taskId: task?.id,
    setError: form.setError,
  });

  const errors = form.formState.errors;
  const titleLength = (form.watch("title") ?? "").length;
  const descriptionLength = (form.watch("description") ?? "").length;

  return (
    <form onSubmit={form.handleSubmit(submit)} noValidate className="grid gap-5">
      {serverError ? (
        <p
          role="alert"
          className="rounded-md bg-destructive-soft px-4 py-3 text-[15px] text-destructive"
        >
          {serverError}
        </p>
      ) : null}

      <fieldset disabled={isPending} className="grid gap-5">
        <div className="grid gap-1.5">
          <Label htmlFor="title">
            Title <span className="font-normal text-muted-foreground">(required)</span>
          </Label>
          <Input
            id="title"
            autoComplete="off"
            placeholder="For example: Buy coffee"
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? "title-error title-count" : "title-count"}
            {...form.register("title")}
          />
          <div className="flex justify-between gap-3">
            <FieldError id="title-error" message={errors.title?.message} />
            <span id="title-count" className="text-caption ml-auto text-muted-foreground">
              {titleLength} / {TITLE_MAX}
            </span>
          </div>
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            placeholder="Add details (optional)"
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={
              errors.description ? "description-error description-count" : "description-count"
            }
            {...form.register("description")}
          />
          <div className="flex justify-between gap-3">
            <FieldError id="description-error" message={errors.description?.message} />
            <span id="description-count" className="text-caption ml-auto text-muted-foreground">
              {descriptionLength} / {DESCRIPTION_MAX}
            </span>
          </div>
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <>
              <LoaderCircle className="animate-spin" aria-hidden="true" />
              Saving…
            </>
          ) : (
            "Save task"
          )}
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-caption flex items-center gap-1.5 text-destructive">
      <CircleAlert className="size-3.5" aria-hidden="true" />
      {message}
    </p>
  );
}
