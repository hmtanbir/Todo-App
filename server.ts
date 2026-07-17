import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
  category: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

const PORT = 3000;
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "todos.json");

// Ensure data directory and file exist
function initDatabase() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DATA_FILE)) {
    const initialTodos: Todo[] = [
      {
        id: "1",
        title: "Welcome to your collaborative Todo List! 👋",
        description: "This app is fully connected to an Express backend. Any changes you make are saved in real-time across devices.",
        completed: false,
        priority: "high",
        category: "Personal",
        dueDate: new Date(Date.now() + 86400000).toISOString().split("T")[0], // Tomorrow
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "2",
        title: "Explore filtering and sorting capabilities",
        description: "You can filter tasks by Category (Work, Personal, Shopping, etc.), search by text, or filter by Priority.",
        completed: false,
        priority: "medium",
        category: "Work",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "3",
        title: "Try out real-time sync",
        description: "Open this app in multiple browser tabs. Notice the sync indicator and watch how changes propagate smoothly.",
        completed: true,
        priority: "low",
        category: "Ideas",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    ];
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialTodos, null, 2), "utf8");
  }
}

function readTodos(): Todo[] {
  try {
    initDatabase();
    const data = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading todos file:", err);
    return [];
  }
}

function writeTodos(todos: Todo[]) {
  try {
    initDatabase();
    fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing todos file:", err);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Initialize DB before routing
  initDatabase();

  // API - Get all todos
  app.get("/api/todos", (req, res) => {
    const todos = readTodos();
    res.json(todos);
  });

  // API - Create new todo
  app.post("/api/todos", (req, res) => {
    const { title, description, priority, category, dueDate } = req.body;
    
    if (!title || typeof title !== "string") {
       res.status(400).json({ error: "Title is required" });
       return;
    }

    const todos = readTodos();
    const newTodo: Todo = {
      id: Math.random().toString(36).substring(2, 11),
      title: title.trim(),
      description: description ? String(description).trim() : undefined,
      completed: false,
      priority: priority || "medium",
      category: category || "General",
      dueDate: dueDate || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    todos.unshift(newTodo); // Put new tasks at the top
    writeTodos(todos);
    res.status(201).json(newTodo);
  });

  // API - Update a todo
  app.put("/api/todos/:id", (req, res) => {
    const { id } = req.params;
    const { title, description, completed, priority, category, dueDate } = req.body;
    const todos = readTodos();
    const todoIndex = todos.findIndex((t) => t.id === id);

    if (todoIndex === -1) {
       res.status(404).json({ error: "Todo not found" });
       return;
    }

    const existingTodo = todos[todoIndex];
    const updatedTodo: Todo = {
      ...existingTodo,
      title: title !== undefined ? String(title).trim() : existingTodo.title,
      description: description !== undefined ? String(description).trim() : existingTodo.description,
      completed: completed !== undefined ? Boolean(completed) : existingTodo.completed,
      priority: priority !== undefined ? priority : existingTodo.priority,
      category: category !== undefined ? String(category).trim() : existingTodo.category,
      dueDate: dueDate !== undefined ? (dueDate || undefined) : existingTodo.dueDate,
      updatedAt: new Date().toISOString(),
    };

    todos[todoIndex] = updatedTodo;
    writeTodos(todos);
    res.json(updatedTodo);
  });

  // API - Delete a todo
  app.delete("/api/todos/:id", (req, res) => {
    const { id } = req.params;
    const todos = readTodos();
    const filteredTodos = todos.filter((t) => t.id !== id);

    if (todos.length === filteredTodos.length) {
       res.status(404).json({ error: "Todo not found" });
       return;
    }

    writeTodos(filteredTodos);
    res.json({ success: true, id });
  });

  // API - Clear completed todos
  app.post("/api/todos/clear-completed", (req, res) => {
    const todos = readTodos();
    const activeTodos = todos.filter((t) => !t.completed);
    writeTodos(activeTodos);
    res.json({ success: true, clearedCount: todos.length - activeTodos.length });
  });

  // API - Reorder todos
  app.post("/api/todos/reorder", (req, res) => {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) {
       res.status(400).json({ error: "orderedIds must be an array of string IDs" });
       return;
    }

    const todos = readTodos();
    // Reorder the todos array matching the provided orderedIds.
    // Keep any todos that might not be in the orderedIds at the end.
    const reordered: Todo[] = [];
    const todoMap = new Map(todos.map((t) => [t.id, t]));
    
    for (const id of orderedIds) {
      const todo = todoMap.get(id);
      if (todo) {
        reordered.push(todo);
        todoMap.delete(id);
      }
    }
    
    // Append remaining
    for (const todo of todoMap.values()) {
      reordered.push(todo);
    }

    writeTodos(reordered);
    res.json(reordered);
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
