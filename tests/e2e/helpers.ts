import type { APIRequestContext } from "@playwright/test";

/** A unique, fictitious title, so tests never depend on each other's data. */
export function uniqueTitle(prefix: string) {
  return `${prefix} ${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

type TaskJson = { id: string; title: string };

/** Creates a task through the real tRPC HTTP endpoint (superjson body: { json: input }). */
export async function createTaskViaApi(
  request: APIRequestContext,
  input: { title: string; description?: string },
): Promise<TaskJson> {
  const response = await request.post("/api/trpc/task.create", { data: { json: input } });
  if (!response.ok()) throw new Error(`task.create failed: ${response.status()}`);
  const body = (await response.json()) as { result: { data: { json: TaskJson } } };
  return body.result.data.json;
}

export async function deleteTaskViaApi(request: APIRequestContext, id: string) {
  const response = await request.post("/api/trpc/task.delete", { data: { json: { id } } });
  if (!response.ok()) throw new Error(`task.delete failed: ${response.status()}`);
}
