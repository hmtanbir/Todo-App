import React from "react";
import { Search, SlidersHorizontal, Trash2, ArrowUpDown } from "lucide-react";
import { TodoPriority } from "../types";

interface TaskFilterProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedPriority: string;
  setSelectedPriority: (prio: string) => void;
  sortBy: string;
  setSortBy: (sort: string) => void;
  onClearCompleted: () => void;
  completedCount: number;
}

export default function TaskFilter({
  searchQuery,
  setSearchQuery,
  selectedPriority,
  setSelectedPriority,
  sortBy,
  setSortBy,
  onClearCompleted,
  completedCount,
}: TaskFilterProps) {
  return (
    <div id="filter-wrapper" className="bg-white rounded-xl border border-[#E5E7EB] p-4 mb-6 shadow-xs flex flex-col sm:flex-row items-center gap-4 justify-between">
      {/* Search Input */}
      <div className="relative w-full sm:max-w-md">
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#9CA3AF]">
          <Search size={16} />
        </span>
        <input
          id="search-input"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search engineering sprint tasks..."
          className="w-full pl-9 pr-4 py-1.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[#111827] text-xs placeholder-[#9CA3AF] focus:outline-hidden focus:ring-2 focus:ring-[#2563EB]/15 focus:border-[#2563EB] transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#9CA3AF] hover:text-[#4B5563] text-xs font-semibold"
          >
            Clear
          </button>
        )}
      </div>

      {/* Selectors and Action */}
      <div id="filter-selectors" className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
        {/* Priority Filter */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-[#4B5563] flex items-center gap-1">
            <SlidersHorizontal size={13} className="text-[#9CA3AF]" /> Priority:
          </span>
          <select
            id="priority-filter-select"
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="bg-white border border-[#E5E7EB] text-[#4B5563] rounded-lg px-2 py-1 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-[#2563EB]/15 focus:border-[#2563EB] cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value={TodoPriority.High}>High</option>
            <option value={TodoPriority.Medium}>Medium</option>
            <option value={TodoPriority.Low}>Low</option>
          </select>
        </div>

        {/* Sort Controls */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-[#4B5563] flex items-center gap-1">
            <ArrowUpDown size={13} className="text-[#9CA3AF]" /> Sort:
          </span>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-white border border-[#E5E7EB] text-[#4B5563] rounded-lg px-2 py-1 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-[#2563EB]/15 focus:border-[#2563EB] cursor-pointer"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
            <option value="alphabetical">A-Z</option>
          </select>
        </div>

        {/* Clear Completed Action */}
        {completedCount > 0 && (
          <button
            id="clear-completed-btn"
            onClick={onClearCompleted}
            className="flex items-center gap-1 px-3 py-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 rounded-lg text-xs font-medium transition-all active:scale-98 cursor-pointer"
          >
            <Trash2 size={12} />
            Clear ({completedCount})
          </button>
        )}
      </div>
    </div>
  );
}
