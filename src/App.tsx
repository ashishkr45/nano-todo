import React, { useState } from "react";

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

type Filter = "all" | "pending" | "completed";

const STORAGE_KEY = "todos_v1";

function safeParseTodos(raw: string | null): Todo[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Todo[];
    // basic validation
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((t) => t && typeof t.id === "string");
  } catch (e) {
    return [];
  }
}

export default function TodoAddOnly() {
  const [text, setText] = useState<string>("");
  const [todos, setTodos] = useState<Todo[]>(() => safeParseTodos(localStorage.getItem(STORAGE_KEY)));
  const [filter, setFilter] = useState<Filter>("all");
  const [error, setError] = useState<string>("");

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setError("Enter a Task first!")
    }
    const newTodo: Todo = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      text: trimmed,
      completed: false,
      createdAt: Date.now(),
    };
    setTodos((prev) => [newTodo, ...prev]);
    setText("");
  };

  const toggleComplete = (id: string) => {
    setTodos(prev => {
      return prev.map(todo => {
        if (todo.id === id) {
          return { ...todo, completed : !todo.completed };
        }
        return todo;
      });
    });
  };

  const counts = {
    all: todos.length,
    pending: todos.filter((t) => !t.completed).length,
    completed: todos.filter((t) => t.completed).length,
  };

  const visibleTodos = todos.filter((t) => {
    if (filter === "pending") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  return (
    <div className="max-w-xl mx-auto mt-12 p-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg">
      <h2 className="text-2xl font-semibold mb-4 text-slate-800">Todo</h2>

      <form onSubmit={addTodo} className="flex gap-2 mb-4">
        <input
          aria-label="New todo"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-sky-300"
          placeholder="Write a todo and press Enter (or click Add)"
        />
        <button
          type="submit"
          className="cursor-pointer px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-60"
          disabled={!text.trim()}
        >
          Add
        </button>
      </form>

      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => setFilter("all")}
          className={`px-3 py-1 rounded-full border ${filter === "all" ? "bg-sky-600 text-white" : "bg-white text-slate-700"}`}
        >
          All ({counts.all})
        </button>

        <button
          onClick={() => setFilter("pending")}
          className={`px-3 py-1 rounded-full border ${filter === "pending" ? "bg-yellow-400 text-white" : "bg-white text-slate-700"}`}
        >
          Pending ({counts.pending})
        </button>

        <button
          onClick={() => setFilter("completed")}
          className={`px-3 py-1 rounded-full border ${filter === "completed" ? "bg-green-500 text-white" : "bg-white text-slate-700"}`}
        >
          Completed ({counts.completed})
        </button>

        <div className="ml-auto text-sm text-slate-500">Showing: {visibleTodos.length} items</div>
      </div>

      <ul className="space-y-2">
        {visibleTodos.length === 0 ? (
          <li className="text-center text-slate-400 py-6">No todos to show.</li>
        ) : (
          visibleTodos.map((todo) => (
            <li
              key={todo.id}
              className="flex items-center gap-3 p-3 rounded-lg border hover:shadow-sm"
            >
              <label className="flex items-center gap-3 flex-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleComplete(todo.id)}
                  className="w-4 h-4"
                />
                <span className={`${todo.completed ? "line-through text-slate-400" : "text-slate-800"}`}>
                  {todo.text}
                </span>
              </label>

              <span className="text-xs text-slate-400">{new Date(todo.createdAt).toLocaleString()}</span>
            </li>
          ))
        )}
      </ul> 
    </div>
  );
}
