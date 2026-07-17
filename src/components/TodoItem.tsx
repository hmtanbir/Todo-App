import React, { useState } from "react";
import { Todo, TodoPriority } from "../types";
import { Trash2, Edit2, Calendar, Check, X, Tag, AlertTriangle, Eye, EyeOff } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface TodoItemProps {
  key?: string;
  todo: Todo;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Todo>) => void;
  categories: string[];
}

export default function TodoItem({ todo, onToggle, onDelete, onUpdate, categories }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDesc, setEditDesc] = useState(todo.description || "");
  const [editPriority, setEditPriority] = useState<TodoPriority>(todo.priority);
  const [editCategory, setEditCategory] = useState(todo.category);
  const [editDueDate, setEditDueDate] = useState(todo.dueDate || "");
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSave = () => {
    if (!editTitle.trim()) return;

    onUpdate(todo.id, {
      title: editTitle.trim(),
      description: editDesc.trim() || undefined,
      priority: editPriority,
      category: editCategory,
      dueDate: editDueDate || undefined,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditTitle(todo.title);
    setEditDesc(todo.description || "");
    setEditPriority(todo.priority);
    setEditCategory(todo.category);
    setEditDueDate(todo.dueDate || "");
    setIsEditing(false);
  };

  // Border and badge color scheme by priority
  const getPriorityStyles = (prio: TodoPriority) => {
    switch (prio) {
      case TodoPriority.High:
        return {
          border: "border-l-4 border-l-[#EF4444]",
          badge: "bg-[#FEE2E2] text-[#B91C1C] border-none",
          checkbox: "border-[#EF4444] text-[#EF4444] focus:ring-[#EF4444]/15",
        };
      case TodoPriority.Medium:
        return {
          border: "border-l-4 border-l-[#F59E0B]",
          badge: "bg-[#FEF3C7] text-[#D97706] border-none",
          checkbox: "border-[#F59E0B] text-[#F59E0B] focus:ring-[#F59E0B]/15",
        };
      case TodoPriority.Low:
        return {
          border: "border-l-4 border-l-[#3B82F6]",
          badge: "bg-[#DBEAFE] text-[#1D4ED8] border-none",
          checkbox: "border-[#3B82F6] text-[#3B82F6] focus:ring-[#3B82F6]/15",
        };
    }
  };

  const styles = getPriorityStyles(todo.priority);

  // Check if task is overdue
  const isOverdue = () => {
    if (todo.completed || !todo.dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(todo.dueDate);
    return due < today;
  };

  return (
    <motion.div
      id={`todo-item-${todo.id}`}
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={`bg-white rounded-xl border border-[#E5E7EB] shadow-xs overflow-hidden transition-all duration-200 hover:shadow-sm ${
        styles.border
      } ${todo.completed ? "opacity-60 bg-[#F9FAFB]/50" : ""}`}
    >
      {!isEditing ? (
        <div className="p-4">
          <div className="flex items-start gap-3">
            {/* Custom Interactive Checkbox */}
            <div className="flex items-center h-6">
              <button
                id={`check-btn-${todo.id}`}
                onClick={() => onToggle(todo.id, !todo.completed)}
                className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                  todo.completed
                    ? "bg-[#10B981] border-[#10B981] text-white"
                    : `bg-white border-[#D1D5DB] hover:border-[#9CA3AF]`
                }`}
              >
                {todo.completed && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 25 }}
                  >
                    <Check size={11} className="stroke-[3]" />
                  </motion.span>
                )}
              </button>
            </div>

            {/* Todo Title & Basic Details */}
            <div
              className="flex-1 min-w-0 cursor-pointer"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <h3
                className={`text-xs font-bold tracking-tight text-[#111827] transition-all truncate ${
                  todo.completed ? "line-through text-[#9CA3AF] font-medium" : ""
                }`}
              >
                {todo.title}
              </h3>

              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                {/* Category Badge */}
                <span className="flex items-center gap-1 text-[9px] font-bold text-[#6B7280] bg-[#F3F4F6] px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                  <Tag size={9} />
                  {todo.category}
                </span>

                {/* Priority Badge */}
                <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md ${styles.badge}`}>
                  {todo.priority}
                </span>

                {/* Due Date badge */}
                {todo.dueDate && (
                  <span
                    className={`flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider ${
                      isOverdue()
                        ? "bg-[#FEE2E2] text-[#EF4444]"
                        : "bg-[#F3F4F6] text-[#4B5563]"
                    }`}
                  >
                    <Calendar size={9} />
                    {new Date(todo.dueDate).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}
                    {isOverdue() && <span className="text-[8px] uppercase tracking-wide ml-0.5 font-bold">(Overdue)</span>}
                  </span>
                )}
              </div>
            </div>

            {/* Item Controls */}
            <div className="flex items-center gap-1">
              <button
                id={`expand-btn-${todo.id}`}
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 text-[#9CA3AF] hover:text-[#4B5563] rounded-md hover:bg-[#F3F4F6] transition-all cursor-pointer"
                title={isExpanded ? "Collapse notes" : "Expand notes"}
              >
                {isExpanded ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
              <button
                id={`edit-btn-${todo.id}`}
                onClick={() => {
                  setIsEditing(true);
                  setIsExpanded(true); // Always expand to show edit panel
                }}
                className="p-1.5 text-[#9CA3AF] hover:text-[#4B5563] rounded-md hover:bg-[#F3F4F6] transition-all cursor-pointer"
                title="Edit task"
              >
                <Edit2 size={14} />
              </button>
              <button
                id={`delete-btn-${todo.id}`}
                onClick={() => onDelete(todo.id)}
                className="p-1.5 text-[#9CA3AF] hover:text-[#EF4444] rounded-md hover:bg-red-50/60 transition-all cursor-pointer"
                title="Delete task"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          {/* Description / Expanded Section */}
          <AnimatePresence initial={false}>
            {isExpanded && (todo.description || todo.dueDate || todo.createdAt) && (
              <motion.div
                id={`expanded-todo-${todo.id}`}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.18, ease: "easeInOut" }}
                className="overflow-hidden mt-3 pt-3 border-t border-[#E5E7EB]"
              >
                {todo.description && (
                  <div className="text-[11px] text-[#4B5563] leading-relaxed bg-[#F9FAFB] p-2.5 rounded-lg border border-[#E5E7EB] font-medium">
                    {todo.description}
                  </div>
                )}
                <div className="flex justify-between items-center mt-2.5 text-[9px] text-[#9CA3AF] font-bold uppercase tracking-wider px-0.5">
                  <span>Created: {new Date(todo.createdAt).toLocaleString()}</span>
                  {todo.updatedAt !== todo.createdAt && (
                    <span>Updated: {new Date(todo.updatedAt).toLocaleTimeString()}</span>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        /* EDITING MODE FORM */
        <div id={`editing-todo-item-${todo.id}`} className="p-4 flex flex-col gap-3">
          <div className="flex gap-2">
            <input
              id={`edit-title-input-${todo.id}`}
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Task Title"
              className="flex-1 bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-xs font-bold text-[#111827] focus:outline-hidden focus:ring-2 focus:ring-[#2563EB]/15 focus:border-[#2563EB]"
            />
            <div className="flex items-center gap-1">
              <button
                id={`edit-save-btn-${todo.id}`}
                onClick={handleSave}
                className="p-1.5 bg-[#2563EB] text-white rounded-lg hover:bg-[#1D4ED8] transition-all shadow-xs cursor-pointer"
                title="Save changes"
              >
                <Check size={13} />
              </button>
              <button
                id={`edit-cancel-btn-${todo.id}`}
                onClick={handleCancel}
                className="p-1.5 bg-white border border-[#E5E7EB] text-[#4B5563] rounded-lg hover:bg-[#F9FAFB] transition-all cursor-pointer"
                title="Cancel"
              >
                <X size={13} />
              </button>
            </div>
          </div>

          <textarea
            id={`edit-desc-input-${todo.id}`}
            value={editDesc}
            onChange={(e) => setEditDesc(e.target.value)}
            placeholder="Detailed description..."
            rows={2}
            className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-xs text-[#4B5563] focus:outline-hidden focus:ring-2 focus:ring-[#2563EB]/15 focus:border-[#2563EB] resize-none"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Priority SELECT */}
            <div className="flex flex-col gap-1">
              <span className="text-[9px] font-bold text-[#9CA3AF] uppercase tracking-wider">Priority</span>
              <select
                id={`edit-prio-select-${todo.id}`}
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value as TodoPriority)}
                className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg px-2 py-1 text-xs text-[#4B5563] focus:outline-hidden"
              >
                <option value={TodoPriority.High}>High</option>
                <option value={TodoPriority.Medium}>Medium</option>
                <option value={TodoPriority.Low}>Low</option>
              </select>
            </div>

            {/* Category select or text */}
            <div className="flex flex-col gap-1">
              <span className="text-[9px] font-bold text-[#9CA3AF] uppercase tracking-wider">Category</span>
              <select
                id={`edit-cat-select-${todo.id}`}
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg px-2 py-1 text-xs text-[#4B5563] focus:outline-hidden"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Due date input */}
            <div className="flex flex-col gap-1">
              <span className="text-[9px] font-bold text-[#9CA3AF] uppercase tracking-wider">Due Date</span>
              <input
                id={`edit-due-input-${todo.id}`}
                type="date"
                value={editDueDate}
                onChange={(e) => setEditDueDate(e.target.value)}
                className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg px-2 py-1 text-xs text-[#4B5563] focus:outline-hidden"
              />
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
