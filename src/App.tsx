import React, { useState, useEffect, useRef } from "react";
import { Todo, TodoPriority, SyncStatus } from "./types";
import TaskStats from "./components/TaskStats";
import TaskFilter from "./components/TaskFilter";
import AddTodoForm from "./components/AddTodoForm";
import TodoItem from "./components/TodoItem";
import { ListTodo, CheckSquare, RefreshCw, Layers, CloudLightning, LayoutDashboard, Briefcase, TrendingUp, Settings } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Default categories
const DEFAULT_CATEGORIES = ["Personal", "Work", "Shopping", "Ideas", "Urgent"];

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({ status: "idle" });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [errorToast, setErrorToast] = useState("");

  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Derive active categories
  const categories = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...todos.map((t) => t.category)])
  ).filter(Boolean);

  // Fetch all todos from API
  const fetchTodos = async (silent = false) => {
    if (!silent) {
      setSyncStatus({ status: "syncing" });
    }
    try {
      const response = await fetch("/api/todos");
      if (!response.ok) {
        throw new Error("Failed to load tasks");
      }
      const data = await response.json();
      
      // Only set todos if they've actually changed or if we are not editing to avoid disrupting user experience
      // A simple stringify comparison does the trick cleanly!
      setTodos((prev) => {
        const prevOptimisticFiltered = prev.filter((t) => !t.id.startsWith("opt-"));
        if (JSON.stringify(prevOptimisticFiltered) !== JSON.stringify(data)) {
          // Keep optimistic items if any exist
          const optimisticItems = prev.filter((t) => t.id.startsWith("opt-"));
          return [...optimisticItems, ...data];
        }
        return prev;
      });
      
      setSyncStatus({ status: "success", lastSyncedAt: new Date().toLocaleTimeString() });
    } catch (err: any) {
      console.error(err);
      setSyncStatus({ status: "error" });
      triggerError("Could not sync with cloud server. Retrying...");
    }
  };

  // Setup periodic sync polling (5 seconds) to handle "real-time task updates"
  useEffect(() => {
    fetchTodos();

    pollIntervalRef.current = setInterval(() => {
      fetchTodos(true);
    }, 5000);

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, []);

  const triggerError = (msg: string) => {
    setErrorToast(msg);
    setTimeout(() => {
      setErrorToast("");
    }, 4000);
  };

  // Add todo (optimistic update)
  const handleAddTodo = async (newTodoData: {
    title: string;
    description?: string;
    priority: TodoPriority;
    category: string;
    dueDate?: string;
  }) => {
    const tempId = `opt-${Math.random().toString(36).substring(2, 9)}`;
    const now = new Date().toISOString();
    const optimisticTodo: Todo = {
      id: tempId,
      ...newTodoData,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };

    // Optimistic UI insert
    setTodos((prev) => [optimisticTodo, ...prev]);
    setSyncStatus({ status: "syncing" });

    try {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTodoData),
      });

      if (!response.ok) {
        throw new Error("Server rejected creating task");
      }

      const savedTodo = await response.json();

      // Swap optimistic todo with saved server todo
      setTodos((prev) =>
        prev.map((t) => (t.id === tempId ? savedTodo : t))
      );
      setSyncStatus({ status: "success", lastSyncedAt: new Date().toLocaleTimeString() });
    } catch (err) {
      console.error(err);
      // Revert optimistic UI update
      setTodos((prev) => prev.filter((t) => t.id !== tempId));
      setSyncStatus({ status: "error" });
      triggerError("Add task failed. Reverted local change.");
    }
  };

  // Toggle complete (optimistic update)
  const handleToggleComplete = async (id: string, completed: boolean) => {
    let originalTodo: Todo | undefined;

    // Apply optimistic state changes
    setTodos((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          originalTodo = { ...t };
          return { ...t, completed, updatedAt: new Date().toISOString() };
        }
        return t;
      })
    );
    setSyncStatus({ status: "syncing" });

    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
      });

      if (!response.ok) {
        throw new Error("Update complete failed");
      }

      setSyncStatus({ status: "success", lastSyncedAt: new Date().toLocaleTimeString() });
    } catch (err) {
      console.error(err);
      // Revert to original on error
      if (originalTodo) {
        setTodos((prev) => prev.map((t) => (t.id === id ? originalTodo! : t)));
      }
      setSyncStatus({ status: "error" });
      triggerError("Action failed. Reverted state.");
    }
  };

  // Update other todo attributes (optimistic update)
  const handleUpdateTodo = async (id: string, updates: Partial<Todo>) => {
    let originalTodo: Todo | undefined;

    setTodos((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          originalTodo = { ...t };
          return { ...t, ...updates, updatedAt: new Date().toISOString() };
        }
        return t;
      })
    );
    setSyncStatus({ status: "syncing" });

    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error("Update task failed");
      }

      const savedTodo = await response.json();
      // Sync exact server timestamp
      setTodos((prev) => prev.map((t) => (t.id === id ? savedTodo : t)));
      setSyncStatus({ status: "success", lastSyncedAt: new Date().toLocaleTimeString() });
    } catch (err) {
      console.error(err);
      if (originalTodo) {
        setTodos((prev) => prev.map((t) => (t.id === id ? originalTodo! : t)));
      }
      setSyncStatus({ status: "error" });
      triggerError("Task edit failed. Changes reverted.");
    }
  };

  // Delete todo (optimistic update)
  const handleDeleteTodo = async (id: string) => {
    let originalTodo: Todo | undefined;

    setTodos((prev) => {
      originalTodo = prev.find((t) => t.id === id);
      return prev.filter((t) => t.id !== id);
    });
    setSyncStatus({ status: "syncing" });

    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Delete failed");
      }

      setSyncStatus({ status: "success", lastSyncedAt: new Date().toLocaleTimeString() });
    } catch (err) {
      console.error(err);
      if (originalTodo) {
        setTodos((prev) => [originalTodo!, ...prev]);
      }
      setSyncStatus({ status: "error" });
      triggerError("Delete failed. Restored task.");
    }
  };

  // Clear completed (optimistic update)
  const handleClearCompleted = async () => {
    const completedTodos = todos.filter((t) => t.completed);
    if (completedTodos.length === 0) return;

    // Optimistically filter them out
    setTodos((prev) => prev.filter((t) => !t.completed));
    setSyncStatus({ status: "syncing" });

    try {
      const response = await fetch("/api/todos/clear-completed", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Clear completed failed");
      }

      setSyncStatus({ status: "success", lastSyncedAt: new Date().toLocaleTimeString() });
    } catch (err) {
      console.error(err);
      // Fetch full list again from backend on error to restore
      fetchTodos();
      triggerError("Clear completed failed. Restored task states.");
    }
  };

  // Filter & Sort Logic
  const getFilteredAndSortedTodos = () => {
    return todos
      .filter((todo) => {
        const matchesSearch =
          todo.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (todo.description || "").toLowerCase().includes(searchQuery.toLowerCase());

        const matchesCategory =
          selectedCategory === "all" || todo.category === selectedCategory;

        const matchesPriority =
          selectedPriority === "all" || todo.priority === selectedPriority;

        return matchesSearch && matchesCategory && matchesPriority;
      })
      .sort((a, b) => {
        if (sortBy === "oldest") {
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        }
        if (sortBy === "dueDate") {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
        if (sortBy === "priority") {
          const priorityWeight = { high: 3, medium: 2, low: 1 };
          return priorityWeight[b.priority] - priorityWeight[a.priority];
        }
        if (sortBy === "alphabetical") {
          return a.title.localeCompare(b.title);
        }
        // Default: newest
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  };

  const filteredTodos = getFilteredAndSortedTodos();
  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <div id="todo-app-root" className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans antialiased text-[#111827]">
      {/* Top Navigation Header */}
      <header id="app-header" className="h-14 border-b border-[#E5E7EB] bg-white px-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-2.5">
          <div className="bg-[#2563EB] text-white p-1.5 rounded-lg">
            <CheckSquare size={16} className="stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-[#111827] flex items-center gap-1.5 font-display">
              LeptosTask <span className="font-mono text-[10px] text-[#9CA3AF] font-medium">v0.6.4</span>
            </h1>
          </div>
        </div>

        {/* Sync & Realtime Status badge */}
        <div className="flex items-center gap-4">
          <div id="sync-status" className="flex items-center gap-2 px-2.5 py-1 bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg">
            <span className="relative flex h-1.5 w-1.5">
              {syncStatus.status === "syncing" && (
                <>
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500"></span>
                </>
              )}
              {syncStatus.status === "success" && (
                <>
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-30"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#10B981]"></span>
                </>
              )}
              {syncStatus.status === "error" && (
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#EF4444]"></span>
              )}
              {syncStatus.status === "idle" && (
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#9CA3AF]"></span>
              )}
            </span>
            <span className="text-[10px] font-bold text-[#4B5563] uppercase tracking-wider flex items-center gap-1">
              {syncStatus.status === "syncing" && "Syncing"}
              {syncStatus.status === "success" && "API Connected"}
              {syncStatus.status === "error" && "Offline / Retry"}
              {syncStatus.status === "idle" && "Idle"}
              {syncStatus.lastSyncedAt && (
                <span className="text-[9px] text-[#9CA3AF] font-medium normal-case">
                  ({syncStatus.lastSyncedAt})
                </span>
              )}
            </span>
            <button
              id="force-sync-btn"
              onClick={() => fetchTodos()}
              className="p-0.5 hover:bg-[#E5E7EB]/55 text-[#9CA3AF] hover:text-[#4B5563] rounded-md transition-all cursor-pointer ml-0.5"
              title="Force refresh tasks"
            >
              <RefreshCw size={10} className={`${syncStatus.status === "syncing" ? "animate-spin text-[#2563EB]" : ""}`} />
            </button>
          </div>

          <div className="h-7 w-px bg-[#E5E7EB]" />

          {/* User lead */}
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-full bg-[#E5E7EB] border border-[#D1D5DB] flex items-center justify-center text-[10px] font-bold text-[#4B5563]">
              SL
            </div>
            <span className="text-[11px] font-bold text-[#4B5563] hidden sm:inline">Sprint Lead</span>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar Layout */}
        <aside className="w-64 border-r border-[#E5E7EB] bg-white p-5 flex flex-col justify-between hidden md:flex">
          <div className="flex flex-col gap-6">
            {/* Quick Navigation filters */}
            <div>
              <h2 className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider mb-2.5">
                Sprint Views
              </h2>
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => setSelectedCategory("all")}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedCategory === "all"
                      ? "bg-[#EFF6FF] text-[#2563EB]"
                      : "text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <LayoutDashboard size={14} />
                    All Sprint Tasks
                  </span>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                    selectedCategory === "all" ? "bg-[#2563EB]/10 text-[#2563EB]" : "bg-[#F3F4F6] text-[#6B7280]"
                  }`}>
                    {todos.length}
                  </span>
                </button>
              </div>
            </div>

            {/* Category selection list */}
            <div>
              <h2 className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider mb-2.5">
                Project Categories
              </h2>
              <div className="flex flex-col gap-1">
                {categories.map((cat, idx) => {
                  const catCount = todos.filter((t) => t.category === cat).length;
                  const isActive = selectedCategory === cat;
                  
                  // Simple aesthetic project dot colors
                  const colors = ["bg-[#3B82F6]", "bg-[#10B981]", "bg-[#F59E0B]", "bg-[#EC4899]", "bg-[#8B5CF6]"];
                  const dotColor = colors[idx % colors.length];

                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#EFF6FF] text-[#2563EB]"
                          : "text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                        {cat}
                      </span>
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                        isActive ? "bg-[#2563EB]/10 text-[#2563EB]" : "bg-[#F3F4F6] text-[#6B7280]"
                      }`}>
                        {catCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Leptos DX Productivity tracker */}
          <div className="p-3.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-[#4B5563] uppercase tracking-wider flex items-center gap-1">
                <TrendingUp size={12} className="text-[#2563EB]" /> Leptos Productivity
              </span>
              <span className="text-[10px] font-bold text-[#2563EB]">
                {todos.length > 0 ? Math.round((todos.filter(t => t.completed).length / todos.length) * 100) : 0}%
              </span>
            </div>
            <div className="w-full bg-[#E5E7EB] h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-[#2563EB] h-full transition-all duration-300"
                style={{
                  width: `${todos.length > 0 ? (todos.filter(t => t.completed).length / todos.length) * 100 : 0}%`
                }}
              />
            </div>
            <span className="text-[9px] font-semibold text-[#9CA3AF] uppercase tracking-wider">
              {todos.filter(t => t.completed).length} of {todos.length} completed
            </span>
          </div>
        </aside>

        {/* Right main board backlog */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 flex flex-col gap-6">
          {/* Main workspace title bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg md:text-xl font-bold font-display tracking-tight text-[#111827]">
                Today's Sprint Backlog
              </h2>
              <p className="text-xs text-[#6B7280] font-medium mt-0.5">
                Current backlog for the <span className="text-[#2563EB] font-bold">{selectedCategory === "all" ? "Sprint" : selectedCategory}</span> project
              </p>
            </div>
            <div className="text-right flex sm:flex-col items-center sm:items-end justify-between sm:justify-center text-[11px] text-[#9CA3AF] font-bold uppercase tracking-wider gap-1.5">
              <span>{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</span>
            </div>
          </div>

          {/* Global Error Banner */}
          <AnimatePresence>
            {errorToast && (
              <motion.div
                id="error-banner"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-red-50 border border-red-100 text-red-600 text-xs font-semibold rounded-lg p-3 flex items-center gap-2 shadow-xs"
              >
                <CloudLightning size={14} />
                {errorToast}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Task statistics cards */}
          <TaskStats todos={todos} />

          {/* Input Form */}
          <AddTodoForm onAddTodo={handleAddTodo} categories={categories} />

          {/* Task list filters & actions */}
          <TaskFilter
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedPriority={selectedPriority}
            setSelectedPriority={setSelectedPriority}
            sortBy={sortBy}
            setSortBy={setSortBy}
            onClearCompleted={handleClearCompleted}
            completedCount={completedCount}
          />

          {/* Tasks Render List */}
          <div id="todo-items-list" className="flex flex-col gap-2.5">
            <AnimatePresence initial={false}>
              {filteredTodos.length > 0 ? (
                filteredTodos.map((todo) => (
                  <TodoItem
                    key={todo.id}
                    todo={todo}
                    onToggle={handleToggleComplete}
                    onDelete={handleDeleteTodo}
                    onUpdate={handleUpdateTodo}
                    categories={categories}
                  />
                ))
              ) : (
                <motion.div
                  id="empty-state"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-10 bg-white rounded-xl border border-[#E5E7EB]"
                >
                  <div className="mx-auto w-10 h-10 bg-[#F9FAFB] text-[#9CA3AF] rounded-lg flex items-center justify-center mb-3">
                    <Layers size={18} />
                  </div>
                  <p className="text-xs font-bold text-[#111827]">No backlog items found</p>
                  <p className="text-[11px] text-[#6B7280] mt-0.5 font-medium">Try tweaking your search input, categories, or filters</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer info banner */}
          <footer className="text-center mt-auto pt-8 text-[10px] text-[#9CA3AF] font-bold uppercase tracking-wider">
            <p>© 2026 Leptos DX Todo Engine. Secure file-backed JSON REST persistence.</p>
          </footer>
        </main>

      </div>
    </div>
  );
}
