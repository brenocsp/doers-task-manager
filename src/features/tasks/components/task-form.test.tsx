import { screen, waitFor } from "@testing-library/react";
import { TRPCError } from "@trpc/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { taskInputSchema } from "@/shared/task-schema";
import { createGate, createTestRepository, renderWithTrpc } from "@/test/render-with-trpc";
import { TaskForm } from "./task-form";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh: vi.fn(), back: vi.fn() }),
}));

beforeEach(() => push.mockReset());

function titleField() {
  return screen.getByLabelText(/Title/);
}

describe("TaskForm — create (RF-TSK-01)", () => {
  // AT-02
  it("when the user fills the form and submits, it creates the task, shows 'Task created' and goes to the list", async () => {
    const { user, repository } = renderWithTrpc(<TaskForm mode="create" />);

    await user.type(titleField(), "Buy coffee");
    await user.type(screen.getByLabelText(/Description/), "Two bags");
    await user.click(screen.getByRole("button", { name: "Save task" }));

    expect(await screen.findByText("Task created")).toBeInTheDocument();
    expect(push).toHaveBeenCalledWith("/");
    const [task] = repository.list({ limit: 10 }).items;
    expect(task).toMatchObject({ title: "Buy coffee", description: "Two bags" });
  });

  // AT-04
  it("when the title is empty, it shows 'Title is required.' under the field and does not call the API", async () => {
    let calls = 0;
    const { user, repository } = renderWithTrpc(<TaskForm mode="create" />, {
      beforeCall: async () => {
        calls += 1;
      },
    });

    await user.type(titleField(), "   ");
    await user.click(screen.getByRole("button", { name: "Save task" }));

    expect(await screen.findByText("Title is required.")).toBeInTheDocument();
    expect(titleField()).toHaveAttribute("aria-invalid", "true");
    expect(titleField()).toHaveFocus();
    expect(calls).toBe(0);
    expect(repository.countActive()).toBe(0);
  });

  it("shows character counters for the title and the description", async () => {
    const { user } = renderWithTrpc(<TaskForm mode="create" />);
    expect(screen.getByText("0 / 120")).toBeInTheDocument();
    await user.type(titleField(), "Buy coffee");
    expect(screen.getByText("10 / 120")).toBeInTheDocument();
    expect(screen.getByText("0 / 1000")).toBeInTheDocument();
  });

  // AT-09
  it("when the server returns field errors, it shows them under the right field", async () => {
    const { repository } = createTestRepository();
    const zodError = taskInputSchema.safeParse({ title: "" }).error;
    repository.create = () => {
      throw new TRPCError({ code: "BAD_REQUEST", cause: zodError });
    };
    const { user } = renderWithTrpc(<TaskForm mode="create" />, { repository });

    await user.type(titleField(), "Looks valid in the browser");
    await user.click(screen.getByRole("button", { name: "Save task" }));

    expect(await screen.findByText("Title is required.")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Please check the highlighted fields.");
    expect(push).not.toHaveBeenCalled();
  });

  // AT-10
  it("when the server fails, it shows 'Could not save the task' with the request id and keeps the values", async () => {
    const { repository } = createTestRepository();
    repository.create = () => {
      throw new Error("internal detail");
    };
    const { user } = renderWithTrpc(<TaskForm mode="create" />, { repository });

    await user.type(titleField(), "Keep me");
    await user.click(screen.getByRole("button", { name: "Save task" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Could not save the task.");
    expect(alert).toHaveTextContent("Reference: test-req");
    expect(alert).not.toHaveTextContent("internal detail");
    expect(titleField()).toHaveValue("Keep me");
    expect(push).not.toHaveBeenCalled();
  });

  // AT-35
  it("while saving, the button shows 'Saving…', is disabled, and a second click sends nothing", async () => {
    const gate = createGate();
    let calls = 0;
    const { user, repository } = renderWithTrpc(<TaskForm mode="create" />, {
      beforeCall: async () => {
        calls += 1;
        await gate.wait();
      },
    });

    await user.type(titleField(), "Slow save");
    await user.click(screen.getByRole("button", { name: "Save task" }));

    const saving = await screen.findByRole("button", { name: /Saving/ });
    expect(saving).toBeDisabled();
    await user.click(saving);
    expect(calls).toBe(1);

    gate.open();
    await waitFor(() => expect(repository.countActive()).toBe(1));
  });
});

describe("TaskForm — edit (RF-TSK-03)", () => {
  it("starts with the current values and saves the changes", async () => {
    const { repository } = createTestRepository();
    const task = repository.create({ title: "Buy coffee", description: "Two bags" });
    const { user } = renderWithTrpc(<TaskForm mode="edit" task={task} />, { repository });

    expect(titleField()).toHaveValue("Buy coffee");
    await user.clear(titleField());
    await user.type(titleField(), "Buy tea");
    await user.click(screen.getByRole("button", { name: "Save task" }));

    expect(await screen.findByText("Task updated")).toBeInTheDocument();
    expect(repository.getById(task.id).title).toBe("Buy tea");
    expect(push).toHaveBeenCalledWith("/");
  });

  // AT-24
  it("when the task was deleted meanwhile, it shows 'Task not found.'", async () => {
    const { repository } = createTestRepository();
    const task = repository.create({ title: "Soon deleted", description: null });
    repository.softDelete(task.id);
    const { user } = renderWithTrpc(<TaskForm mode="edit" task={task} />, { repository });

    await user.click(screen.getByRole("button", { name: "Save task" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Task not found.");
    expect(push).not.toHaveBeenCalled();
  });
});
