import Link from "next/link";

/** White panel with a serif title, a short text and a link back to the list (not found, errors). */
export function MessagePanel({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <section
      className="grid gap-2 rounded-md border bg-surface p-6"
      aria-labelledby="message-title"
    >
      <h1 id="message-title" className="text-title">
        {title}
      </h1>
      <p className="text-muted-foreground">{text}</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        {children ?? (
          <Link
            href="/"
            className="font-medium decoration-accent decoration-2 underline-offset-4 hover:underline"
          >
            ← Back to tasks
          </Link>
        )}
      </div>
    </section>
  );
}
