import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { TaskForm } from "@/features/tasks/components/task-form";

export const metadata: Metadata = { title: "New task" };

/** TEL-02 new task (RF-TSK-01). */
export default function NewTaskPage() {
  return (
    <>
      <PageHeader eyebrow="New task" title="Create a task" />
      <div className="rounded-md border bg-surface p-4 md:p-6">
        <TaskForm mode="create" />
      </div>
    </>
  );
}
