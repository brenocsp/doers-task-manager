import { TRPCError } from "@trpc/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { TaskForm } from "@/features/tasks/components/task-form";
import { taskIdSchema } from "@/shared/task-schema";
import { serverCaller } from "@/trpc/server";

export const metadata: Metadata = { title: "Edit task" };

// The task lives in memory and can change at any time (ADR-002).
export const dynamic = "force-dynamic";

/** TEL-03 edit task (RF-TSK-03, RF-TSK-05). */
export default async function EditTaskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!taskIdSchema.safeParse(id).success) notFound();

  const task = await serverCaller()
    .task.byId({ id })
    .catch((error: unknown) => {
      // RN-05: a missing task and a deleted task both show "Task not found".
      if (error instanceof TRPCError && error.code === "NOT_FOUND") return null;
      throw error;
    });
  if (!task) notFound();

  return (
    <>
      <PageHeader eyebrow="Edit task" title="Edit task" />
      <div className="rounded-md border bg-surface p-4 md:p-6">
        <TaskForm mode="edit" task={task} />
      </div>
    </>
  );
}
