import type { Metadata } from "next";
import { LogsView } from "@/features/logs/components/logs-view";
import { getQueryClient, HydrateClient, trpc } from "@/trpc/server";

export const metadata: Metadata = { title: "API logs" };

// The logs live in memory and change on every call (ADR-002).
export const dynamic = "force-dynamic";

/** TEL-04 API logs (RF-TSK-09). */
export default async function LogsPage() {
  await getQueryClient().prefetchQuery(trpc.logs.list.queryOptions());
  return (
    <HydrateClient>
      <LogsView />
    </HydrateClient>
  );
}
