import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithTrpc } from "@/test/render-with-trpc";
import { TaskCard } from "./task-card";

const created = new Date("2026-12-08T14:30:00.000Z");

describe("TaskCard", () => {
  it("shows the title, the description and the creation date", () => {
    renderWithTrpc(
      <TaskCard
        task={{
          id: "00000000-0000-4000-8000-000000000001",
          title: "Prepare the quarterly review",
          description: "Collect the numbers from the sales dashboard.",
          createdAt: created,
          updatedAt: created,
        }}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Prepare the quarterly review" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Collect the numbers from the sales dashboard.")).toBeInTheDocument();
    expect(screen.getByText(/Created on/)).toBeInTheDocument();
  });

  // AT-18
  it("when the task was never edited, it does not show 'Updated on'", () => {
    renderWithTrpc(
      <TaskCard
        task={{
          id: "00000000-0000-4000-8000-000000000001",
          title: "Not edited",
          description: null,
          createdAt: created,
          updatedAt: created,
        }}
      />,
    );
    expect(screen.queryByText(/Updated on/)).not.toBeInTheDocument();
  });

  // AT-18
  it("when the task was edited, it shows 'Updated on'", () => {
    renderWithTrpc(
      <TaskCard
        task={{
          id: "00000000-0000-4000-8000-000000000001",
          title: "Edited",
          description: null,
          createdAt: created,
          updatedAt: new Date("2026-12-08T16:05:00.000Z"),
        }}
      />,
    );
    expect(screen.getByText(/Updated on/)).toBeInTheDocument();
  });

  it("when there is no description, no description paragraph is rendered", () => {
    const { container } = renderWithTrpc(
      <TaskCard
        task={{
          id: "00000000-0000-4000-8000-000000000001",
          title: "No description",
          description: null,
          createdAt: created,
          updatedAt: created,
        }}
      />,
    );
    expect(container.querySelector("[data-slot='task-description']")).toBeNull();
  });

  it("has a pencil icon link, named 'Edit task <title>', to the edit page of the task", () => {
    renderWithTrpc(
      <TaskCard
        task={{
          id: "00000000-0000-4000-8000-000000000001",
          title: "Linked",
          description: null,
          createdAt: created,
          updatedAt: created,
        }}
      />,
    );
    expect(screen.getByRole("link", { name: "Edit task Linked" })).toHaveAttribute(
      "href",
      "/tasks/00000000-0000-4000-8000-000000000001/edit",
    );
  });
});
