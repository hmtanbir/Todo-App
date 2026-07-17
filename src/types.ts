export enum TodoPriority {
  Low = "low",
  Medium = "medium",
  High = "high",
}

export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: TodoPriority;
  category: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SyncStatus {
  status: "idle" | "syncing" | "success" | "error";
  lastSyncedAt?: string;
}
