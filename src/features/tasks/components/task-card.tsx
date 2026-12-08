"use client";

import { Pencil } from "lucide-react";
import Link from "next/link";
import { LocalDateTime } from "@/components/local-date-time";
import { Button } from "@/components/ui/button";
import type { Task } from "@/shared/task-types";

/** One task in the list (design system §5, "Task item"). */
export function TaskCard({ task, actions }: { task: Task; actions?: React.ReactNode }) {
  // RN-09: "Updated on" only after the first edit.
  const wasEdited = task.updatedAt.getTime() !== task.createdAt.getTime();

  return (
    <article className="grid gap-1 rounded-md border bg-surface p-4 sm:grid-cols-[1fr_auto] sm:gap-x-3 md:p-6">
      <h2 className="text-task-title break-words sm:col-start-1">{task.title}</h2>
      {task.description ? (
        <p
          data-slot="task-description"
          className="line-clamp-3 text-[15px] leading-6 break-words whitespace-pre-line text-muted-foreground sm:col-start-1"
        >
          {task.description}
        </p>
      ) : null}
      <p className="text-caption text-muted-foreground sm:col-start-1">
        Created on <LocalDateTime date={task.createdAt} />
        {wasEdited ? (
          <>
            {" · "}Updated on <LocalDateTime date={task.updatedAt} />
          </>
        ) : null}
      </p>
      <div className="-ml-2.5 flex items-center gap-1 sm:col-start-2 sm:row-span-3 sm:row-start-1 sm:ml-0 sm:items-start">
        {/* Icon button, same look as the delete button; the name comes from aria-label. */}
        <Button
          asChild
          variant="outline"
          size="icon"
          className="border-transparent text-muted-foreground hover:text-foreground"
        >
          <Link href={`/tasks/${task.id}/edit`} aria-label={`Edit task ${task.title}`}>
            <Pencil aria-hidden="true" />
          </Link>
        </Button>
        {actions}
      </div>
    </article>
  );
}
