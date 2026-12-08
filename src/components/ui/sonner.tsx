"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

/**
 * Toasts (design system §5): navy background, white text, a colored dot on the left.
 * Sonner already gives success toasts role="status" and error toasts role="alert"
 * through its live region.
 */
function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="light"
      position="bottom-right"
      duration={4000}
      icons={{
        success: <span aria-hidden="true" className="block size-2 rounded-full bg-dot-success" />,
        error: <span aria-hidden="true" className="block size-2 rounded-full bg-dot-error" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-full items-center gap-3 rounded-md bg-navy-900 px-4 py-3 text-[15px] text-white shadow-pop",
          icon: "flex size-2 items-center",
          actionButton:
            "ml-auto rounded-sm bg-transparent px-1 font-medium text-orange-500 hover:underline",
          closeButton: "text-white/70",
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
