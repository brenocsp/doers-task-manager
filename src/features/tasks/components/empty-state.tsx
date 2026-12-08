import Link from "next/link";
import { Button } from "@/components/ui/button";

/** TEL-01 empty state (design system §6), with room for the "generate samples" button. */
export function EmptyState({ children }: { children?: React.ReactNode }) {
  return (
    <section
      aria-labelledby="empty-title"
      className="bg-dots grid justify-items-center gap-3 rounded-md border bg-muted px-6 py-10 text-center"
    >
      <h2 id="empty-title" className="text-title">
        No tasks yet
      </h2>
      <p className="text-muted-foreground">
        Create your first task, or generate sample tasks to try the app.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/tasks/new">New task</Link>
        </Button>
        {children}
      </div>
    </section>
  );
}
