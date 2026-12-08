import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithTrpc } from "@/test/render-with-trpc";
import { DeleteTaskDialog } from "./delete-task-dialog";

const task = {
  id: "00000000-0000-4000-8000-000000000001",
  title: "Book a room for the workshop",
  description: null,
  createdAt: new Date("2026-12-08T12:00:00.000Z"),
  updatedAt: new Date("2026-12-08T12:00:00.000Z"),
};

describe("DeleteTaskDialog (RF-TSK-04)", () => {
  it("asks for confirmation, showing the task title and that it cannot be undone", async () => {
    const { user } = renderWithTrpc(<DeleteTaskDialog task={task} onConfirm={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: `Delete task ${task.title}` }));

    const dialog = await screen.findByRole("alertdialog", { name: "Delete this task?" });
    expect(dialog).toHaveTextContent(task.title);
    expect(dialog).toHaveTextContent("This cannot be undone.");
    // The safe choice gets the focus first.
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
  });

  // AT-28
  it("'Cancel' closes the dialog without deleting", async () => {
    const onConfirm = vi.fn();
    const { user } = renderWithTrpc(<DeleteTaskDialog task={task} onConfirm={onConfirm} />);
    await user.click(screen.getByRole("button", { name: `Delete task ${task.title}` }));
    await user.click(await screen.findByRole("button", { name: "Cancel" }));

    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(onConfirm).not.toHaveBeenCalled();
  });

  // AT-28
  it("Esc closes the dialog without deleting", async () => {
    const onConfirm = vi.fn();
    const { user } = renderWithTrpc(<DeleteTaskDialog task={task} onConfirm={onConfirm} />);
    await user.click(screen.getByRole("button", { name: `Delete task ${task.title}` }));
    await screen.findByRole("alertdialog");
    await user.keyboard("{Escape}");

    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("'Delete' confirms", async () => {
    const onConfirm = vi.fn();
    const { user } = renderWithTrpc(<DeleteTaskDialog task={task} onConfirm={onConfirm} />);
    await user.click(screen.getByRole("button", { name: `Delete task ${task.title}` }));
    await user.click(await screen.findByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
