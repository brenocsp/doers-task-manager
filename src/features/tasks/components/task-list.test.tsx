import { act, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StorageLimitError } from "@/server/tasks/task-errors";
import { triggerIntersection } from "@/test/intersection-observer";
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

  // AT-29
  it("when the user confirms a delete, the card leaves the list and 'Task deleted' appears", async () => {
    const { repository } = createTestRepository();
    const task = repository.create({ title: "Book a room", description: null });
    repository.create({ title: "Keep me", description: null });
    const { user } = renderWithTrpc(<TaskList />, { repository });

    await user.click(await screen.findByRole("button", { name: "Delete task Book a room" }));
    await user.click(await screen.findByRole("button", { name: "Delete" }));

    // AT-37: the toast is announced through the notifications live region.
    const notifications = await screen.findByRole("region", { name: /Notifications/ });
    expect(await within(notifications).findByText("Task deleted")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole("heading", { name: "Book a room" })).not.toBeInTheDocument(),
    );
    expect(screen.getByRole("heading", { name: "Keep me" })).toBeInTheDocument();
    expect(repository.inspectForTests(task.id)?.deletedAt).not.toBeNull();
  });

  // AT-30
  it("when the delete call fails, the card stays and an error toast with 'Try again' appears", async () => {
    const { repository } = createTestRepository();
    repository.create({ title: "Hard to delete", description: null });
    repository.softDelete = () => {
      throw new Error("internal detail");
    };
    const { user } = renderWithTrpc(<TaskList />, { repository });

    await user.click(await screen.findByRole("button", { name: "Delete task Hard to delete" }));
    await user.click(await screen.findByRole("button", { name: "Delete" }));

    expect(await screen.findByText("Could not delete the task.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Hard to delete" })).toBeInTheDocument();
  });

  it("when the task was already deleted elsewhere, it shows 'Task not found.' and removes it", async () => {
    const { repository } = createTestRepository();
    const task = repository.create({ title: "Two tabs test", description: null });
    const { user } = renderWithTrpc(<TaskList />, { repository });

    await user.click(await screen.findByRole("button", { name: "Delete task Two tabs test" }));
    repository.softDelete(task.id); // deleted in "another tab"
    await user.click(await screen.findByRole("button", { name: "Delete" }));

    expect(await screen.findByText("Task not found.")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole("heading", { name: "Two tabs test" })).not.toBeInTheDocument(),
    );
  });

  // RF-TSK-07 (component level; AT-41 runs the same flow in a real browser)
  it("when the end of the list becomes visible, it loads the next 10 tasks, then shows 'No more tasks'", async () => {
    const { repository, clock } = createTestRepository();
    for (let index = 1; index <= 25; index += 1) {
      repository.create({ title: `Task ${index}`, description: null });
      clock.advance(60_000);
    }
    renderWithTrpc(<TaskList />, { repository });

    const list = await screen.findByRole("list", { name: "Tasks" });
    expect(within(list).getAllByRole("article")).toHaveLength(10);
    expect(screen.queryByText("No more tasks")).not.toBeInTheDocument();

    // While the end of the list is out of view, nothing more is loaded.
    act(() => triggerIntersection(false));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(within(list).getAllByRole("article")).toHaveLength(10);

    // When it comes into view, the next pages load until there are no more.
    act(() => triggerIntersection(true));
    await waitFor(() => expect(within(list).getAllByRole("article")).toHaveLength(25));
    expect(await screen.findByText("No more tasks")).toBeInTheDocument();

    const titles = within(list)
      .getAllByRole("heading")
      .map((heading) => heading.textContent);
    expect(new Set(titles).size).toBe(25);
  });

  it("when all tasks fit in one page, it does not show 'No more tasks'", async () => {
    const { repository } = createTestRepository();
    repository.create({ title: "Alone", description: null });
    renderWithTrpc(<TaskList />, { repository });
    await screen.findByRole("heading", { name: "Alone" });
    triggerIntersection();
    expect(screen.queryByText("No more tasks")).not.toBeInTheDocument();
  });

  it("uses the singular for one task", async () => {
    const { repository } = createTestRepository();
    repository.create({ title: "Only one", description: null });
    renderWithTrpc(<TaskList />, { repository });
    expect(await screen.findByText("1 task")).toBeInTheDocument();
  });
});

describe("TaskList — sample tasks (RF-TSK-08)", () => {
  it("in the empty state, 'Generate 50 sample tasks' fills the list and announces it", async () => {
    const { user, repository } = renderWithTrpc(<TaskList />);
    await user.click(await screen.findByRole("button", { name: "Generate 50 sample tasks" }));

    expect(await screen.findByText("50 sample tasks added")).toBeInTheDocument();
    const list = await screen.findByRole("list", { name: "Tasks" });
    expect(within(list).getAllByRole("article")).toHaveLength(10);
    expect(screen.getByText("50 tasks")).toBeInTheDocument();
    expect(repository.countActive()).toBe(50);
  });

  // AT-64
  it("on a tall screen, where the end of the list stays visible, it keeps loading until all tasks are shown", async () => {
    const { user } = renderWithTrpc(<TaskList />);
    await user.click(await screen.findByRole("button", { name: "Generate 50 sample tasks" }));
    // The end of the list is on screen in the empty state and stays there: the observer does
    // not report a change again, so the list must not wait for one.
    act(() => triggerIntersection(true));

    const list = await screen.findByRole("list", { name: "Tasks" });
    await waitFor(() => expect(within(list).getAllByRole("article")).toHaveLength(50), {
      timeout: 5000,
    });
    expect(await screen.findByText("No more tasks")).toBeInTheDocument();
  });

  it("on a list with tasks, the button adds 50 more", async () => {
    const { repository } = createTestRepository();
    repository.create({ title: "Existing", description: null });
    const { user } = renderWithTrpc(<TaskList />, { repository });

    await user.click(await screen.findByRole("button", { name: "Generate 50 sample tasks" }));
    expect(await screen.findByText("51 tasks")).toBeInTheDocument();
  });

  it("when the storage is full, it shows the limit message", async () => {
    const { repository } = createTestRepository();
    repository.create({ title: "Existing", description: null });
    repository.createMany = () => {
      throw new StorageLimitError(1000);
    };
    const { user } = renderWithTrpc(<TaskList />, { repository });

    await user.click(await screen.findByRole("button", { name: "Generate 50 sample tasks" }));
    expect(
      await screen.findByText("Storage limit reached: the demo keeps at most 1,000 tasks."),
    ).toBeInTheDocument();
  });
});
