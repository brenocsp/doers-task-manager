"use client";

import { MessagePanel } from "@/components/message-panel";
import { Button } from "@/components/ui/button";

/**
 * Shown when a page fails to render on the server (for example, an unexpected error in a
 * procedure). The technical details stay in the server log; the user gets a plain message and
 * the error digest as a reference (RF-TSK-06, RNF-07).
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <MessagePanel
      title="Something went wrong"
      text={`Please try again.${error.digest ? ` Reference: ${error.digest}.` : ""}`}
    >
      <Button onClick={reset}>Try again</Button>
    </MessagePanel>
  );
}
