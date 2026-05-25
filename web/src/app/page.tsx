/**
 * Home page — Server Component that fetches initial todos.
 *
 * The page calls the repository directly (no HTTP round-trip on first paint).
 * The TodoListView client component handles all subsequent interactions.
 */
import { todosRepository } from "@/lib/todos";
import { toTodoDto } from "@/lib/types";
import { TodoListView } from "./components/todo-list-view";

export const dynamic = "force-dynamic";

export default async function Home() {
  const todos = await todosRepository.listTodos();
  const todoDtos = todos.map(toTodoDto);

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Todo App</h1>
          <p className="text-gray-600 mt-1">
            Keep track of what needs doing.
          </p>
        </header>

        <TodoListView initial={todoDtos} />
      </div>
    </main>
  );
}
