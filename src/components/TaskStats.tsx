import React from "react";
import { Todo, TodoPriority } from "../types";
import { CheckCircle2, Circle, AlertCircle, BarChart3, Clock, Calendar } from "lucide-react";

interface TaskStatsProps {
  todos: Todo[];
}

export default function TaskStats({ todos }: TaskStatsProps) {
  const total = todos.length;
  const completed = todos.filter((t) => t.completed).length;
  const active = total - completed;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  const highPriority = todos.filter((t) => !t.completed && t.priority === TodoPriority.High).length;
  const mediumPriority = todos.filter((t) => !t.completed && t.priority === TodoPriority.Medium).length;
  const lowPriority = todos.filter((t) => !t.completed && t.priority === TodoPriority.Low).length;

  const upcomingOverdue = todos.filter((t) => {
    if (t.completed || !t.dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(t.dueDate);
    return due < today;
  }).length;

  return (
    <div id="stats-container" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Progress Card */}
      <div id="progress-card" className="bg-white p-4 rounded-xl border border-[#E5E7EB] shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-[#9CA3AF] mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Completion Progress</span>
            <BarChart3 size={15} className="text-[#2563EB]" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold text-[#111827] tracking-tight">{percent}%</span>
            <span className="text-[11px] text-[#6B7280]">of {total} tasks</span>
          </div>
        </div>
        <div className="mt-3">
          <div className="w-full bg-[#E5E7EB] rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-[#2563EB] h-1.5 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Task Summary Card */}
      <div id="summary-card" className="bg-white p-4 rounded-xl border border-[#E5E7EB] shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-[#9CA3AF] mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Sprint Capacity</span>
            <CheckCircle2 size={15} className="text-[#10B981]" />
          </div>
          <div className="grid grid-cols-2 gap-2 mt-1.5">
            <div>
              <span className="text-xl font-bold text-[#111827] block">{active}</span>
              <span className="text-[9px] text-[#6B7280] font-bold uppercase tracking-wider flex items-center gap-1">
                <Circle size={6} className="fill-[#2563EB] stroke-none" /> Active
              </span>
            </div>
            <div>
              <span className="text-xl font-bold text-[#111827] block">{completed}</span>
              <span className="text-[9px] text-[#6B7280] font-bold uppercase tracking-wider flex items-center gap-1">
                <Circle size={6} className="fill-[#10B981] stroke-none" /> Done
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Priorities Breakdown */}
      <div id="priorities-card" className="bg-white p-4 rounded-xl border border-[#E5E7EB] shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-[#9CA3AF] mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">High Risk</span>
            <AlertCircle size={15} className="text-[#EF4444]" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold text-[#111827] tracking-tight">{highPriority}</span>
            <span className="text-[10px] text-[#EF4444] font-bold uppercase tracking-wider">Critical</span>
          </div>
        </div>
        <div className="flex items-center gap-3 mt-2.5 text-[10px] text-[#6B7280] font-medium">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" /> {mediumPriority} Medium
          </span>
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" /> {lowPriority} Low
          </span>
        </div>
      </div>

      {/* Due/Overdue Card */}
      <div id="due-card" className="bg-white p-4 rounded-xl border border-[#E5E7EB] shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-[#9CA3AF] mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Timeline Alerts</span>
            <Clock size={15} className={`${upcomingOverdue > 0 ? "text-[#F59E0B]" : "text-[#D1D5DB]"}`} />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`text-2xl font-bold tracking-tight ${upcomingOverdue > 0 ? "text-[#EF4444]" : "text-[#111827]"}`}>
              {upcomingOverdue}
            </span>
            <span className="text-[11px] text-[#6B7280]">overdue tasks</span>
          </div>
        </div>
        <div className="mt-2.5 flex items-center gap-1 text-[10px] text-[#9CA3AF] font-medium">
          <Calendar size={11} />
          <span>Real-time milestone tracker</span>
        </div>
      </div>
    </div>
  );
}
