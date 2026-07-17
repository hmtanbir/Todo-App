import React, { useState } from "react";
import { Plus, Calendar, Tag, AlertCircle, ChevronDown, ChevronUp } from "lucide-react";
import { TodoPriority } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface AddTodoFormProps {
  onAddTodo: (data: {
    title: string;
    description?: string;
    priority: TodoPriority;
    category: string;
    dueDate?: string;
  }) => void;
  categories: string[];
}

export default function AddTodoForm({ onAddTodo, categories }: AddTodoFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TodoPriority>(TodoPriority.Medium);
  const [category, setCategory] = useState("Personal");
  const [newCategory, setNewCategory] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Please specify a task title");
      return;
    }

    const finalCategory = newCategory.trim() ? newCategory.trim() : category;

    onAddTodo({
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      category: finalCategory,
      dueDate: dueDate || undefined,
    });

    // Reset fields
    setTitle("");
    setDescription("");
    setPriority(TodoPriority.Medium);
    setDueDate("");
    setNewCategory("");
    setShowDetails(false);
  };

  return (
    <form
      id="add-todo-form"
      onSubmit={handleSubmit}
      className="bg-white rounded-xl border border-[#E5E7EB] p-4 mb-6 shadow-xs flex flex-col gap-3 transition-all"
    >
      <div className="flex gap-2.5 items-center">
        <input
          id="add-todo-title"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError("");
          }}
          placeholder="Add a task to current sprint..."
          className="flex-1 bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg px-4 py-2 text-[#111827] text-xs placeholder-[#9CA3AF] focus:outline-hidden focus:ring-2 focus:ring-[#2563EB]/15 focus:border-[#2563EB] transition-all"
        />
        <button
          id="toggle-options-btn"
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className={`px-3 py-2 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-all ${
            showDetails
              ? "bg-[#F3F4F6] border-[#D1D5DB] text-[#111827]"
              : "bg-white hover:bg-[#F9FAFB] border-[#E5E7EB] text-[#4B5563]"
          } cursor-pointer`}
        >
          Options
          {showDetails ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>
        <button
          id="submit-todo-btn"
          type="submit"
          className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg px-4 py-2 text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all active:scale-98 cursor-pointer"
        >
          <Plus size={14} />
          New Task
        </button>
      </div>

      {error && (
        <div className="text-[#EF4444] text-[11px] font-semibold flex items-center gap-1 px-1">
          <AlertCircle size={12} /> {error}
        </div>
      )}

      {/* Expanded view for more details */}
      <AnimatePresence initial={false}>
        {showDetails && (
          <motion.div
            id="todo-options-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="pt-3 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-[#E5E7EB] mt-2">
              {/* Left Column: Description */}
              <div className="md:col-span-2 flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Description</label>
                <textarea
                  id="add-todo-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Task notes, reference info, or subtasks..."
                  rows={3}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg px-3 py-2 text-[#111827] text-xs placeholder-[#9CA3AF] focus:outline-hidden focus:ring-2 focus:ring-[#2563EB]/15 focus:border-[#2563EB] transition-all resize-none"
                />
              </div>

              {/* Right Column: Settings */}
              <div className="flex flex-col gap-3">
                {/* Priority */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider flex items-center gap-1">
                    Priority
                  </label>
                  <div className="grid grid-cols-3 gap-1 bg-[#F9FAFB] p-1 border border-[#E5E7EB] rounded-lg">
                    {(Object.values(TodoPriority) as TodoPriority[]).map((prio) => (
                      <button
                        key={prio}
                        type="button"
                        onClick={() => setPriority(prio)}
                        className={`py-1 text-[9px] font-bold uppercase tracking-wider rounded-md transition-all cursor-pointer ${
                          priority === prio
                            ? prio === TodoPriority.High
                              ? "bg-[#EF4444] text-white shadow-xs"
                              : prio === TodoPriority.Medium
                              ? "bg-[#F59E0B] text-white shadow-xs"
                              : "bg-[#3B82F6] text-white shadow-xs"
                            : "text-[#6B7280] hover:bg-[#E5E7EB]/50"
                        }`}
                      >
                        {prio}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Category Selection */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider flex items-center gap-1">
                    Category
                  </label>
                  <div className="flex gap-2">
                    <select
                      id="add-todo-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="flex-1 bg-[#F9FAFB] border border-[#E5E7EB] text-[#4B5563] rounded-lg px-2 py-1.5 text-xs font-medium focus:outline-hidden"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <input
                      id="add-todo-new-category"
                      type="text"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      placeholder="Add custom..."
                      className="w-[100px] bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg px-2 py-1.5 text-[#111827] text-xs placeholder-[#9CA3AF] focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* Due Date */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider flex items-center gap-1">
                    Due Date
                  </label>
                  <input
                    id="add-todo-due"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-[#4B5563] rounded-lg px-2 py-1.5 text-xs font-medium focus:outline-hidden"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}
