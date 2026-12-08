import * as React from "react";
import { cn } from "cn";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-30 w-full rounded-md border border-input bg-white px-3 py-2 text-base text-foreground transition-colors outline-none placeholder:text-subtle-foreground disabled:cursor-not-allowed disabled:border-slate-300 disabled:opacity-60 aria-invalid:border-destructive",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
