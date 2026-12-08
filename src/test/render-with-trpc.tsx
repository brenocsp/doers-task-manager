import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createTRPCClient, localLink } from "@trpc/client";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "sonner";
import superjson from "superjson";
import { LogBuffer } from "@/server/logging/log-buffer";
import { InMemoryTaskRepository } from "@/server/tasks/in-memory-task-repository";
import type { TaskRepository } from "@/server/tasks/task-repository";
import { createContext } from "@/server/trpc/context";
import { appRouter, type AppRouter } from "@/server/trpc/routers/app-router";
import { TRPCProvider } from "@/trpc/react";
import { createFakeClock, createSequentialIds } from "./fakes";

/*
 * Renders a component with a real tRPC client that calls the real router in the same process
 * (tRPC `localLink`), backed by a fresh in-memory repository. Component tests therefore use the
 * real validation, rules and error shapes, without HTTP.
 */

export type RenderWithTrpcOptions = {
  repository?: TaskRepository;
  /** In-memory log entries for this test (a new, empty buffer by default). */
  logBuffer?: LogBuffer;
  /** Awaited before every call; lets a test hold a response to check loading states. */
  beforeCall?: () => Promise<void>;
};

export function createTestRepository() {
  const clock = createFakeClock();
  const repository = new InMemoryTaskRepository({
    now: clock.now,
    generateId: createSequentialIds(),
  });
  return { clock, repository };
}

export function renderWithTrpc(ui: React.ReactElement, options: RenderWithTrpcOptions = {}) {
  const repository = options.repository ?? createTestRepository().repository;
  const logBuffer = options.logBuffer ?? new LogBuffer();
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const trpcClient = createTRPCClient<AppRouter>({
    links: [
      localLink({
        router: appRouter,
        transformer: superjson,
        createContext: async () => {
          await options.beforeCall?.();
          return createContext({ source: "http", requestId: "test-req", repository, logBuffer });
        },
      }),
    ],
  });

  const result = render(
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        {ui}
        <Toaster />
      </TRPCProvider>
    </QueryClientProvider>,
  );

  return { ...result, repository, logBuffer, queryClient, user: userEvent.setup() };
}

/** A promise the test resolves by hand (to hold a server response). */
export function createGate() {
  let open: () => void = () => undefined;
  const promise = new Promise<void>((resolve) => {
    open = resolve;
  });
  return { wait: () => promise, open };
}
