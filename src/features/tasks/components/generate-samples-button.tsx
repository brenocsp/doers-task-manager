"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SAMPLE_BATCH } from "@/shared/task-schema";
import { useTRPC } from "@/trpc/react";
import { describeError } from "../describe-error";

/**
 * "Generate 50 sample tasks" (RF-TSK-08, QA-09, D-1): anyone testing the app can fill it with
 * fictitious tasks. Each click adds 50 more, until the storage limit (RN-14).
 */
export function GenerateSamplesButton({ size = "default" }: { size?: "default" | "sm" }) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const mutation = useMutation(
    trpc.task.generateSamples.mutationOptions({
      onSuccess: async ({ created }) => {
        await queryClient.invalidateQueries(trpc.task.pathFilter());
        toast.success(`${created} sample tasks added`);
      },
      onError: (error) => {
        toast.error(describeError(error).message);
      },
    }),
  );

  return (
    <Button
      variant="outline"
      size={size}
      disabled={mutation.isPending}
      onClick={() => mutation.mutate()}
    >
      {mutation.isPending ? (
        <>
          <LoaderCircle className="animate-spin" aria-hidden="true" />
          Generating…
        </>
      ) : (
        `Generate ${SAMPLE_BATCH} sample tasks`
      )}
    </Button>
  );
}
