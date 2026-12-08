import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { createTestRepository, renderWithTrpc } from "@/test/render-with-trpc";
import { TaskList } from "./task-list";

describe("TaskList", () => {
  // AT-17
  it("when there are no active tasks, it shows the empty state with a 'New task' link", async () => {
    renderWithTrpc(<TaskList />);
    expect(await screen.findByRole("heading", { name: "No tasks yet" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "New task" })).toHaveAttribute("href", "/tasks/new");
  });

  it("shows the tasks newest first and the number of tasks", async () => {
    const { repository, clock } = createTestRepository();
    for (const title of ["Oldest", "Middle", "Newest"]) {
      repository.create({ title, description: null });
      clock.advance(60_000);
    }

    renderWithTrpc(<TaskList />, { repository });

    const list = await screen.findByRole("list", { name: "Tasks" });
    const titles = within(list)
      .getAllByRole("heading")
      .map((heading) => heading.textContent);
    expect(titles).toEqual(["Newest", "Middle", "Oldest"]);
    expect(screen.getByText("3 tasks")).toBeInTheDocument();
  });

  it("uses the singular for one task", async () => {
    const { repository } = createTestRepository();
    repository.create({ title: "Only one", description: null });
    renderWithTrpc(<TaskList />, { repository });
    expect(await screen.findByText("1 task")).toBeInTheDocument();
  });
});
