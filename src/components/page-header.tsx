/** Optional eyebrow + page title + optional actions (design system §6). */
export function PageHeader({
  eyebrow,
  title,
  aside,
}: {
  eyebrow?: string;
  title: string;
  aside?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3 md:mb-6">
      <div>
        {eyebrow ? <p className="text-eyebrow">{eyebrow}</p> : null}
        <h1 className="text-display">{title}</h1>
      </div>
      {aside ? <div className="flex flex-col items-end gap-2">{aside}</div> : null}
    </div>
  );
}
