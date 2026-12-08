/**
 * Shown only on the public Vercel demo (ADR-006): each serverless instance has its own memory,
 * so data can reset or differ between requests. Local and Docker runs keep one process.
 */
export function DemoBanner({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <div role="note" className="bg-navy-800 text-white">
      <p className="text-caption mx-auto flex max-w-[720px] items-start gap-2 px-4 py-2 md:max-w-[784px] md:px-8">
        <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-orange-500" />
        <span>
          Demo: data is kept in memory and may reset at any time. Run it locally or with Docker for
          a stable session.
        </span>
      </p>
    </div>
  );
}
