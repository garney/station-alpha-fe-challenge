import "@testing-library/jest-dom";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

// polyfill crypto
let __id = 0;
const g: any = globalThis;
g.crypto = g.crypto || {};
if (typeof g.crypto.randomUUID !== "function") {
  g.crypto.randomUUID = () => `t${++__id}`;
}

// helpers
const addTodo = async (user: ReturnType<typeof userEvent.setup>, text: string) => {
  const input = screen.getByPlaceholderText("Add a new todo");
  const addBtn = screen.getByRole("button", { name: "Add Todo" });
  await user.clear(input);
  await user.type(input, text);
  await user.click(addBtn);
  await screen.findByText(text);
};

const toggleTodoByText = async (user: ReturnType<typeof userEvent.setup>, text: string) => {
  const item = await screen.findByText(text);
  const container = item.closest("li") ?? item.parentElement!;
  const checkbox = within(container).getByRole("checkbox");
  await user.click(checkbox);
};

const deleteTodoByText = async (user: ReturnType<typeof userEvent.setup>, text: string) => {
  const item = await screen.findByText(text);
  const container = item.closest("li") ?? item.parentElement!;
  const delBtn = within(container).getByRole("button", { name: /delete/i });
  await user.click(delBtn);
};

describe("App integration", () => {
  
  // general
  test("can add todo", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTodo(user, "Task A");
    expect(screen.getByText("Task A")).toBeInTheDocument();
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
  });

  test("can delete todo", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTodo(user, "Task A");
    await addTodo(user, "Task B");
    await deleteTodoByText(user, "Task A");
    expect(screen.queryByText("Task A")).not.toBeInTheDocument();
    expect(screen.getByText("Task B")).toBeInTheDocument();
  });

  test("can clear completed", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTodo(user, "Task A");
    await addTodo(user, "Task B");
    await toggleTodoByText(user, "Task A");
    await user.click(screen.getByRole("button", { name: "Clear completed" }));
    expect(screen.queryByText("Task A")).not.toBeInTheDocument();
    expect(screen.getByText("Task B")).toBeInTheDocument();
  });

  // filters
  test("all should show all the todos", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTodo(user, "Task A");
    await addTodo(user, "Task B");
    await toggleTodoByText(user, "Task A");
    await user.click(screen.getByRole("button", { name: "All" }));
    expect(await screen.findByText("Task A")).toBeInTheDocument();
    expect(screen.getByText("Task B")).toBeInTheDocument();
  });

  test("active should only show the not-completed items", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTodo(user, "Task A");
    await addTodo(user, "Task B");
    await toggleTodoByText(user, "Task A");
    await user.click(screen.getByRole("button", { name: "Active" }));
    expect(screen.queryByText("Task A")).not.toBeInTheDocument();
    expect(screen.getByText("Task B")).toBeInTheDocument();
  });

  test("completed should only show completed items", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTodo(user, "Task A");
    await addTodo(user, "Task B");
    await toggleTodoByText(user, "Task A");
    await user.click(screen.getByRole("button", { name: "Completed" }));
    expect(await screen.findByText("Task A")).toBeInTheDocument();
    expect(screen.queryByText("Task B")).not.toBeInTheDocument();
  });

  // negatives
  test("cant add empty input todo", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Add Todo" }));
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
  });

  test("clear completed doesnt remove other todos", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTodo(user, "Task A");
    await addTodo(user, "Task B");
    await toggleTodoByText(user, "Task A");
    await user.click(screen.getByRole("button", { name: "Clear completed" }));
    expect(screen.queryByText("Task A")).not.toBeInTheDocument();
    expect(screen.getByText("Task B")).toBeInTheDocument();
  });
});
