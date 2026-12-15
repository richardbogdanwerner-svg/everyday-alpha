"use client";

/* eslint-disable react-hooks/set-state-in-effect -- Load browser storage after mount to avoid a server/client mismatch. */

import * as React from "react";

export interface WorkspaceNote {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
}

export interface WorkspaceTodo {
  id: string;
  text: string;
  done: boolean;
  createdAt: number;
}

export interface SavedOutput {
  id: string;
  tool: string;
  title: string;
  content: string;
  createdAt: number;
}

export interface RecentTool {
  slug: string;
  at: number;
}

export interface WorkspaceState {
  version: 1;
  favorites: string[];
  recents: RecentTool[];
  notes: WorkspaceNote[];
  todos: WorkspaceTodo[];
  outputs: SavedOutput[];
}

const STORAGE_KEY = "everyday.workspace.v1";

const EMPTY_STATE: WorkspaceState = {
  version: 1,
  favorites: [],
  recents: [],
  notes: [],
  todos: [],
  outputs: [],
};

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseState(raw: string | null): WorkspaceState {
  if (!raw) return { ...EMPTY_STATE };
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data)) return { ...EMPTY_STATE };
    const favorites = Array.isArray(data.favorites) ? data.favorites.filter((x): x is string => typeof x === "string") : [];
    const recents = Array.isArray(data.recents)
      ? data.recents
          .filter((x): x is RecentTool => isRecord(x) && typeof x.slug === "string" && typeof x.at === "number")
          .slice(0, 12)
      : [];
    const notes = Array.isArray(data.notes)
      ? data.notes
          .filter(
            (x): x is WorkspaceNote =>
              isRecord(x) && typeof x.id === "string" && typeof x.content === "string" && typeof x.updatedAt === "number",
          )
          .map((n) => ({ ...n, title: typeof n.title === "string" ? n.title : "" }))
      : [];
    const todos = Array.isArray(data.todos)
      ? data.todos.filter(
          (x): x is WorkspaceTodo =>
            isRecord(x) &&
            typeof x.id === "string" &&
            typeof x.text === "string" &&
            typeof x.done === "boolean" &&
            typeof x.createdAt === "number",
        )
      : [];
    const outputs = Array.isArray(data.outputs)
      ? data.outputs
          .filter(
            (x): x is SavedOutput =>
              isRecord(x) &&
              typeof x.id === "string" &&
              typeof x.tool === "string" &&
              typeof x.title === "string" &&
              typeof x.content === "string" &&
              typeof x.createdAt === "number",
          )
          .slice(0, 30)
      : [];
    return { version: 1, favorites, recents, notes, todos, outputs };
  } catch {
    return { ...EMPTY_STATE };
  }
}

interface WorkspaceContextValue {
  state: WorkspaceState;
  ready: boolean;
  isFavorite: (slug: string) => boolean;
  toggleFavorite: (slug: string) => void;
  recordRecent: (slug: string) => void;
  addNote: () => WorkspaceNote;
  updateNote: (id: string, patch: Partial<Pick<WorkspaceNote, "title" | "content">>) => void;
  deleteNote: (id: string) => void;
  addTodo: (text: string) => void;
  toggleTodo: (id: string) => void;
  removeTodo: (id: string) => void;
  clearCompletedTodos: () => void;
  saveOutput: (tool: string, title: string, content: string) => void;
  deleteOutput: (id: string) => void;
  clearAll: () => void;
  exportData: () => string;
}

const WorkspaceContext = React.createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<WorkspaceState>(EMPTY_STATE);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    setState(parseState(window.localStorage.getItem(STORAGE_KEY)));
    setReady(true);
  }, []);

  React.useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage is full or blocked. The app keeps working in memory.
    }
  }, [state, ready]);

  const value = React.useMemo<WorkspaceContextValue>(() => {
    const patch = (updater: (current: WorkspaceState) => WorkspaceState) => setState(updater);

    return {
      state,
      ready,
      isFavorite: (slug) => state.favorites.includes(slug),
      toggleFavorite: (slug) =>
        patch((s) => ({
          ...s,
          favorites: s.favorites.includes(slug) ? s.favorites.filter((x) => x !== slug) : [...s.favorites, slug],
        })),
      recordRecent: (slug) =>
        patch((s) => ({
          ...s,
          recents: [{ slug, at: Date.now() }, ...s.recents.filter((r) => r.slug !== slug)].slice(0, 12),
        })),
      addNote: () => {
        const note: WorkspaceNote = { id: createId(), title: "", content: "", updatedAt: Date.now() };
        patch((s) => ({ ...s, notes: [note, ...s.notes] }));
        return note;
      },
      updateNote: (id, notePatch) =>
        patch((s) => ({
          ...s,
          notes: s.notes.map((n) => (n.id === id ? { ...n, ...notePatch, updatedAt: Date.now() } : n)),
        })),
      deleteNote: (id) => patch((s) => ({ ...s, notes: s.notes.filter((n) => n.id !== id) })),
      addTodo: (text) => {
        const trimmed = text.trim();
        if (!trimmed) return;
        const todo: WorkspaceTodo = { id: createId(), text: trimmed.slice(0, 500), done: false, createdAt: Date.now() };
        patch((s) => ({ ...s, todos: [todo, ...s.todos] }));
      },
      toggleTodo: (id) =>
        patch((s) => ({ ...s, todos: s.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) })),
      removeTodo: (id) => patch((s) => ({ ...s, todos: s.todos.filter((t) => t.id !== id) })),
      clearCompletedTodos: () => patch((s) => ({ ...s, todos: s.todos.filter((t) => !t.done) })),
      saveOutput: (tool, title, content) => {
        const output: SavedOutput = {
          id: createId(),
          tool,
          title: title.slice(0, 120),
          content: content.slice(0, 100_000),
          createdAt: Date.now(),
        };
        patch((s) => ({ ...s, outputs: [output, ...s.outputs].slice(0, 30) }));
      },
      deleteOutput: (id) => patch((s) => ({ ...s, outputs: s.outputs.filter((o) => o.id !== id) })),
      clearAll: () => setState({ ...EMPTY_STATE }),
      exportData: () => JSON.stringify(state, null, 2),
    };
  }, [state, ready]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const context = React.useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used inside WorkspaceProvider.");
  return context;
}
