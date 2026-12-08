import { defaultShouldDehydrateQuery, QueryClient } from "@tanstack/react-query";
import superjson from "superjson";

/**
 * TanStack Query client, used on the server (to prefetch and dehydrate) and in the browser
 * (to hydrate). superjson keeps Date objects as dates through hydration (ADR-002).
 */
export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data from the server render is fresh for 30 s, so the browser does not refetch at once.
        staleTime: 30_000,
      },
      dehydrate: {
        serializeData: superjson.serialize,
        // Also send queries that are still loading, so streaming works.
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) || query.state.status === "pending",
      },
      hydrate: {
        deserializeData: superjson.deserialize,
      },
    },
  });
}
