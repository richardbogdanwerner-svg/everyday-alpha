"use client";

import * as React from "react";
import { Check, Plus, StickyNote, Timer, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { EmptyState, Skeleton } from "@/components/ui/primitives";
import { cn, formatDateTime, relativeTime, truncate } from "@/lib/utils";
import { useWorkspace } from "@/features/workspace/store";
import {
  COMMON_TIME_ZONES,
  DEFAULT_CLOCK_ZONES,
  formatDateTimeInZone,
  formatTimeInZone,
  getUtcOffsetLabel,
  getZoneLabel,
  zonedDateTimeToUtc,
} from "@/modules/productivity-tools/time";
import { ErrorAlert, Field } from "./shared";

// ── Pomodoro ────────────────────────────────────────────────
type PomodoroMode = "focus" | "short" | "long";
const POMODORO_LABELS: Record<PomodoroMode, string> = { focus: "Focus", short: "Short break", long: "Long break" };

function playChime() {
  try {
    const AudioCtor = window.AudioContext;
    if (!AudioCtor) return;
    const ctx = new AudioCtor();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.72);
    oscillator.onended = () => {
      void ctx.close().catch(() => undefined);
    };
  } catch {
    // Sound is a nice-to-have. The timer still works without it.
  }
}

export function PomodoroTool() {
  const [durations, setDurations] = React.useState<Record<PomodoroMode, number>>({ focus: 25, short: 5, long: 15 });
  const [mode, setMode] = React.useState<PomodoroMode>("focus");
  const [secondsLeft, setSecondsLeft] = React.useState(25 * 60);
  const [running, setRunning] = React.useState(false);
  const [completed, setCompleted] = React.useState(0);
  const durationsRef = React.useRef(durations);
  React.useEffect(() => {
    durationsRef.current = durations;
  }, [durations]);

  React.useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  React.useEffect(() => {
    if (!running || secondsLeft !== 0) return;
    playChime();
    let nextMode: PomodoroMode;
    if (mode === "focus") {
      const nextCompleted = completed + 1;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCompleted(nextCompleted);
      nextMode = nextCompleted % 4 === 0 ? "long" : "short";
    } else {
      nextMode = "focus";
    }
    setMode(nextMode);
    setSecondsLeft(durationsRef.current[nextMode] * 60);
  }, [secondsLeft, running, mode, completed]);

  const totalSeconds = durations[mode] * 60;
  const progress = totalSeconds > 0 ? 1 - secondsLeft / totalSeconds : 0;
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  function selectMode(next: PomodoroMode) {
    setMode(next);
    setRunning(false);
    setSecondsLeft(durations[next] * 60);
  }

  function updateDuration(key: PomodoroMode, raw: string) {
    const value = Math.min(120, Math.max(1, Math.floor(Number(raw) || 1)));
    setDurations((current) => ({ ...current, [key]: value }));
    if (key === mode && !running) setSecondsLeft(value * 60);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-border bg-card p-1" role="group" aria-label="Timer mode">
          {(Object.keys(POMODORO_LABELS) as PomodoroMode[]).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={mode === item}
              onClick={() => selectMode(item)}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                mode === item ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {POMODORO_LABELS[item]}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground" role="status">Focus sessions completed: <strong className="text-foreground">{completed}</strong></p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">{POMODORO_LABELS[mode]}</p>
        <p className="mt-3 font-mono text-6xl font-semibold tabular-nums tracking-tight sm:text-7xl" aria-live="off">
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </p>
        <div className="mx-auto mt-5 h-2 w-full max-w-md overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label="Session progress">
          <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${progress * 100}%` }} />
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button onClick={() => setRunning((v) => !v)} className="min-w-28">
            {running ? "Pause" : secondsLeft === totalSeconds ? "Start" : "Resume"}
          </Button>
          <Button variant="outline" onClick={() => { setRunning(false); setSecondsLeft(durations[mode] * 60); }}>Reset</Button>
          <Button
            variant="ghost"
            onClick={() => {
              if (mode === "focus") {
                const next = completed + 1;
                setCompleted(next);
                selectMode(next % 4 === 0 ? "long" : "short");
              } else selectMode("focus");
            }}
          >
            Skip
          </Button>
        </div>
      </div>

      <fieldset className="grid gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-3">
        <legend className="px-1 text-xs font-medium text-muted-foreground">Session lengths (minutes)</legend>
        {(Object.keys(POMODORO_LABELS) as PomodoroMode[]).map((key) => (
          <Field key={key} label={POMODORO_LABELS[key]} htmlFor={`pomo-${key}`}>
            <Input id={`pomo-${key}`} type="number" min={1} max={120} value={durations[key]} onChange={(event) => updateDuration(key, event.target.value)} />
          </Field>
        ))}
      </fieldset>
    </div>
  );
}

// ── To-do ───────────────────────────────────────────────────
export function TodoTool() {
  const { state, ready, addTodo, toggleTodo, removeTodo, clearCompletedTodos } = useWorkspace();
  const [text, setText] = React.useState("");
  const [filter, setFilter] = React.useState<"all" | "active" | "completed">("all");

  const todos = state.todos;
  const filtered = todos.filter((todo) => (filter === "active" ? !todo.done : filter === "completed" ? todo.done : true));
  const activeCount = todos.filter((t) => !t.done).length;
  const completedCount = todos.length - activeCount;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    addTodo(text);
    setText("");
  }

  if (!ready) {
    return (
      <div className="space-y-2" aria-busy="true">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="flex gap-2">
        <label htmlFor="todo-input" className="sr-only">New task</label>
        <Input id="todo-input" value={text} onChange={(event) => setText(event.target.value)} placeholder="Add a task and press Enter…" maxLength={500} />
        <Button type="submit" disabled={!text.trim()}>
          <Plus aria-hidden="true" />
          Add
        </Button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-border bg-card p-1" role="group" aria-label="Filter tasks">
          {(["all", "active", "completed"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors",
                filter === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {value}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>{activeCount} active · {completedCount} completed</span>
          {completedCount > 0 ? (
            <button type="button" onClick={clearCompletedTodos} className="font-medium text-primary hover:underline">
              Clear completed
            </button>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Check}
          title={todos.length === 0 ? "No tasks yet" : filter === "completed" ? "Nothing completed yet" : "No active tasks"}
          description={todos.length === 0 ? "Add your first task above. Tasks are saved in your workspace." : "Try another filter."}
        />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {filtered.map((todo) => (
            <li key={todo.id} className="flex items-center gap-3 px-3 py-2.5">
              <button
                type="button"
                role="checkbox"
                aria-checked={todo.done}
                aria-label={todo.done ? `Mark "${todo.text}" as active` : `Mark "${todo.text}" as complete`}
                onClick={() => toggleTodo(todo.id)}
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                  todo.done ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary",
                )}
              >
                {todo.done ? <Check aria-hidden="true" className="size-3" /> : null}
              </button>
              <span className={cn("min-w-0 flex-1 break-words text-sm", todo.done && "text-muted-foreground line-through")}>{todo.text}</span>
              <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">{relativeTime(todo.createdAt)}</span>
              <Button variant="ghost" size="icon" onClick={() => removeTodo(todo.id)} aria-label={`Delete task "${truncate(todo.text, 40)}"`}>
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ── Notes ───────────────────────────────────────────────────
export function NotesTool() {
  const { state, ready, addNote, updateNote, deleteNote } = useWorkspace();
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState("");

  const notes = React.useMemo(
    () => [...state.notes].sort((a, b) => b.updatedAt - a.updatedAt),
    [state.notes],
  );
  const filtered = notes.filter((note) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return note.title.toLowerCase().includes(q) || note.content.toLowerCase().includes(q);
  });
  const active = notes.find((note) => note.id === activeId) ?? null;

  function createNote() {
    const note = addNote();
    setActiveId(note.id);
    setSearch("");
  }

  if (!ready) {
    return (
      <div className="grid gap-4 md:grid-cols-[260px_1fr]" aria-busy="true">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-[260px_1fr]">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3">
        <Button onClick={createNote} size="sm">
          <Plus aria-hidden="true" />
          New note
        </Button>
        <label htmlFor="notes-search" className="sr-only">Search notes</label>
        <Input id="notes-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search notes…" className="h-8 text-xs" />
        {filtered.length === 0 ? (
          <p className="px-1 py-6 text-center text-sm text-muted-foreground">{notes.length === 0 ? "No notes yet." : "No notes match your search."}</p>
        ) : (
          <ul className="flex max-h-[26rem] flex-col gap-1 overflow-y-auto">
            {filtered.map((note) => (
              <li key={note.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(note.id)}
                  aria-current={note.id === activeId ? "true" : undefined}
                  className={cn(
                    "w-full rounded-lg px-2.5 py-2 text-left transition-colors",
                    note.id === activeId ? "bg-accent text-accent-foreground" : "hover:bg-muted",
                  )}
                >
                  <span className="block truncate text-sm font-medium">{note.title || "Untitled note"}</span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                    {note.content.trim() ? truncate(note.content.replace(/\s+/g, " "), 48) : "Empty"} · {relativeTime(note.updatedAt)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {active ? (
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
          <Input
            aria-label="Note title"
            value={active.title}
            onChange={(event) => updateNote(active.id, { title: event.target.value.slice(0, 200) })}
            placeholder="Note title"
            className="border-0 bg-transparent px-0 text-lg font-semibold shadow-none focus-visible:outline-none"
            maxLength={200}
          />
          <Textarea
            aria-label="Note content"
            value={active.content}
            onChange={(event) => updateNote(active.id, { content: event.target.value })}
            placeholder="Start writing… Your note saves automatically in this browser."
            className="min-h-72 resize-y border-0 bg-transparent px-0 shadow-none focus-visible:outline-none"
          />
          <div className="flex items-center justify-between gap-3 border-t border-border pt-3 text-xs text-muted-foreground">
            <span>Last edited {formatDateTime(active.updatedAt)} · {active.content.length.toLocaleString()} characters</span>
            <Button
              size="sm"
              variant="ghost"
              className="text-destructive hover:bg-destructive/10"
              onClick={() => {
                deleteNote(active.id);
                setActiveId(null);
              }}
            >
              <Trash2 aria-hidden="true" />
              Delete
            </Button>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={StickyNote}
          title={notes.length === 0 ? "No notes yet" : "Select or create a note"}
          description="Notes are saved in your workspace in this browser. Use New note to begin."
          action={<Button size="sm" onClick={createNote}><Plus aria-hidden="true" />New note</Button>}
          className="bg-card"
        />
      )}
    </div>
  );
}

// ── World clock ─────────────────────────────────────────────
function localDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function WorldClockTool() {
  const [now, setNow] = React.useState<Date | null>(null);
  const [zones, setZones] = React.useState<string[]>(DEFAULT_CLOCK_ZONES);
  const [date, setDate] = React.useState("");
  const [time, setTime] = React.useState("09:00");
  const [sourceZone, setSourceZone] = React.useState("UTC");

  React.useEffect(() => {
    // Clocks need the local time, which is only known in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
    setDate(localDateString(new Date()));
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const availableZones = COMMON_TIME_ZONES.filter((zone) => !zones.includes(zone.id));

  const meeting = React.useMemo(() => {
    if (!date || !time) return null;
    try {
      return { utc: zonedDateTimeToUtc(date, time, sourceZone), error: null };
    } catch (error) {
      return { utc: null, error: (error as Error).message };
    }
  }, [date, time, sourceZone]);

  return (
    <div className="space-y-6">
      <section aria-labelledby="clocks-heading" className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h3 id="clocks-heading" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Live clocks</h3>
          <div className="flex items-end gap-2">
            <label htmlFor="add-zone" className="sr-only">Add time zone</label>
            <Select
              id="add-zone"
              className="h-8 w-52 text-xs"
              value=""
              onChange={(event) => {
                const id = event.target.value;
                if (id) setZones((current) => [...current, id]);
              }}
            >
              <option value="">Add a time zone…</option>
              {availableZones.map((zone) => (
                <option key={zone.id} value={zone.id}>{zone.label} ({zone.id})</option>
              ))}
            </Select>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {zones.map((zone) => {
            const label = getZoneLabel(zone);
            return (
              <div key={zone} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">{label}</p>
                    <p className="text-[11px] text-muted-foreground">{zone.replace(/_/g, " ")}</p>
                  </div>
                  {zones.length > 1 ? (
                    <button
                      type="button"
                      aria-label={`Remove clock ${label}`}
                      onClick={() => setZones((current) => current.filter((z) => z !== zone))}
                      className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <X aria-hidden="true" className="size-3.5" />
                    </button>
                  ) : null}
                </div>
                <p className="mt-3 font-mono text-2xl font-semibold tabular-nums tracking-tight">
                  {now ? formatTimeInZone(now, zone) : "—:—:—"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {now ? formatDateTimeInZone(now, zone) : ""} {now ? getUtcOffsetLabel(now, zone) : ""}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="planner-heading" className="space-y-3">
        <h3 id="planner-heading" className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          <Timer aria-hidden="true" className="size-4" />
          Meeting planner
        </h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Date" htmlFor="meeting-date">
            <Input id="meeting-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </Field>
          <Field label="Time" htmlFor="meeting-time">
            <Input id="meeting-time" type="time" value={time} onChange={(event) => setTime(event.target.value)} />
          </Field>
          <Field label="Time zone of that time" htmlFor="meeting-zone">
            <Select id="meeting-zone" value={sourceZone} onChange={(event) => setSourceZone(event.target.value)}>
              {COMMON_TIME_ZONES.map((zone) => (
                <option key={zone.id} value={zone.id}>{zone.label} ({zone.id})</option>
              ))}
            </Select>
          </Field>
        </div>
        {meeting && meeting.error ? <ErrorAlert message={meeting.error} /> : null}
        {meeting && meeting.utc ? (
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Meeting time in common time zones</caption>
              <thead className="bg-muted/50 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-2 font-medium">Location</th>
                  <th className="px-4 py-2 font-medium">Local time</th>
                </tr>
              </thead>
              <tbody>
                {COMMON_TIME_ZONES.map((zone) => (
                  <tr key={zone.id} className={cn("border-t border-border", zone.id === sourceZone && "bg-accent/50")}>
                    <td className="px-4 py-2">
                      <span className="font-medium">{zone.label}</span>
                      <span className="ml-2 text-xs text-muted-foreground">{getUtcOffsetLabel(meeting.utc, zone.id)}</span>
                    </td>
                    <td className="px-4 py-2 font-mono text-xs tabular-nums">{formatDateTimeInZone(meeting.utc, zone.id)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        <p className="text-xs text-muted-foreground">Meeting times use the daylight-saving rules of the selected date. Always confirm critical meetings with participants.</p>
      </section>
    </div>
  );
}

export const PRODUCTIVITY_TOOLS = {
  "pomodoro-timer": PomodoroTool,
  "todo-manager": TodoTool,
  "notes-manager": NotesTool,
  "world-clock": WorldClockTool,
} as const;
