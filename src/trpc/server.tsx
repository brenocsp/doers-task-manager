import "server-only";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import { cache } from "react";
import { createContext } from "@/server/trpc/context";
import { appRouter, createCaller } from "@/server/trpc/routers/app-router";
import { makeQueryClient } from "./query-client";

/*
 * Helpers for Server Components (ADR-002). Calls made here go straight to the router, without
 * HTTP, and are marked with source "ssr" in the logs.
 */

/** One query client and one context per request (React `cache`). */
export const getQueryClient = cache(makeQueryClient);
const getSsrContext = cache(() => createContext({ source: "ssr" }));

/** Prefetch in a page: `await getQueryClient().prefetchQuery(trpc.task.byId.queryOptions(...))`. */
export const trpc = createTRPCOptionsProxy({
  ctx: getSsrContext,
  router: appRouter,
  queryClient: getQueryClient,
});

/** Direct server caller, for pages that need the data itself (for example, to show "not found"). */
export const serverCaller = cache(() => createCaller(getSsrContext()));

/** Sends the prefetched data to the browser, where TanStack Query picks it up (hydration). */
export function HydrateClient({ children }: { children: React.ReactNode }) {
  return <HydrationBoundary state={dehydrate(getQueryClient())}>{children}</HydrationBoundary>;
}
