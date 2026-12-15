"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, CornerDownLeft, FileText, Search, StickyNote, Wrench, X } from "lucide-react";
import { cn, truncate } from "@/lib/utils";
import { Kbd } from "@/components/ui/primitives";
import { searchItems, SEARCH_INDEX, type SearchItem } from "./search";
import { useWorkspace } from "@/features/workspace/store";
import { ToolIcon } from "@/components/tools/tool-icon";
import { getTool } from "@/modules/catalog";

const HISTORY_KEY = "everyday.search.history.v1";

const GROUP_ICONS: Record<SearchItem["group"], React.ComponentType<{ className?: string }>> = {
  Tools: Wrench,
  Categories: Wrench,
  Pages: FileText,
  Help: FileText,
};

export function CommandPalette() {
  const router = useRouter();
  const workspace = useWorkspace();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const [history, setHistory] = React.useState<string[]>([]);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);

  const extraItems = React.useMemo<SearchItem[]>(() => {
    const notes: SearchItem[] = workspace.state.notes.map((note) => ({
      id: `note-${note.id}`,
      title: note.title || "Untitled note",
      description: truncate(note.content.replace(/\s+/g, " "), 90) || "Empty note",
      href: "/dashboard/notes",
      group: "Pages",
      keywords: ["note", note.content.slice(0, 200)],
    }));
    const outputs: SearchItem[] = workspace.state.outputs.map((output) => {
      const tool = getTool(output.tool);
      return {
        id: `output-${output.id}`,
        title: output.title || "Saved output",
        description: truncate(output.content.replace(/\s+/g, " "), 90),
        href: tool ? `/tools/${tool.slug}` : "/dashboard",
        group: "Pages",
        keywords: ["saved output", output.tool],
      };
    });
    const recents: SearchItem[] = workspace.state.recents.flatMap((recent) => {
      const tool = getTool(recent.slug);
      if (!tool) return [];
      return [
        {
          id: `recent-${tool.slug}`,
          title: tool.name,
          description: "Recently used",
          href: `/tools/${tool.slug}`,
          group: "Tools" as const,
        },
      ];
    });
    return [...notes, ...outputs, ...recents];
  }, [workspace.state.notes, workspace.state.outputs, workspace.state.recents]);

  const allItems = React.useMemo(() => {
    const seen = new Set<string>();
    const merged: SearchItem[] = [];
    for (const item of [...extraItems, ...SEARCH_INDEX]) {
      // Notes and saved outputs share a page, so they are deduplicated by id.
      // Tools and pages are deduplicated by destination.
      const key = item.group === "Pages" ? `page:${item.id}` : item.href;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(item);
    }
    return merged;
  }, [extraItems]);

  const results = React.useMemo(() => {
    if (query.trim() === "") {
      const recentTools = workspace.state.recents
        .map((r) => SEARCH_INDEX.find((item) => item.href === `/tools/${r.slug}`))
        .filter((item): item is SearchItem => Boolean(item))
        .slice(0, 4);
      const suggestions = SEARCH_INDEX.filter((item) => item.group === "Tools").slice(0, 6);
      const merged: SearchItem[] = [];
      for (const item of [...recentTools, ...suggestions]) {
        if (!merged.some((m) => m.href === item.href)) merged.push(item);
      }
      return merged;
    }
    return searchItems(query, allItems, 14);
  }, [query, allItems, workspace.state.recents]);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(HISTORY_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        // eslint-disable-next-line react-hooks/set-state-in-effect -- Restore search history after mount.
        if (Array.isArray(parsed)) setHistory(parsed.filter((x): x is string => typeof x === "string").slice(0, 5));
      }
    } catch {
      // ignore malformed search history
    }
  }, []);

  React.useEffect(() => {
    // Reset the highlighted row when the query or dialog state changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActive(0);
  }, [query, open]);

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((v) => !v);
      }
      if (event.key === "Escape") setOpen(false);
    }
    function onOpen() {
      setOpen(true);
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("everyday:open-search", onOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("everyday:open-search", onOpen);
    };
  }, []);

  React.useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      const id = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => {
        window.clearTimeout(id);
        document.body.style.overflow = "";
      };
    }
    document.body.style.overflow = "";
  }, [open]);

  function saveHistory(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return;
    const next = [trimmed, ...history.filter((h) => h !== trimmed)].slice(0, 5);
    setHistory(next);
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }

  function navigateTo(item: SearchItem | undefined) {
    if (!item) return;
    if (query.trim()) saveHistory(query);
    setOpen(false);
    setQuery("");
    router.push(item.href);
  }

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => Math.min(results.length - 1, i + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      navigateTo(results[active]);
    }
  }

  React.useEffect(() => {
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    node?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!open) return null;

  let lastGroup = "";
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm sm:pt-[16vh]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search EVERYDAY"
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="Search tools, pages, notes…"
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={results[active] ? `search-item-${active}` : undefined}
            aria-autocomplete="list"
            className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close search"
            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        <div ref={listRef} id="search-results" role="listbox" aria-label="Search results" className="max-h-[56vh] overflow-y-auto p-2">
          {query.trim() === "" && history.length > 0 ? (
            <div className="px-2 pb-2">
              <p className="px-1 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Recent searches</p>
              <div className="flex flex-wrap gap-1.5">
                {history.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setQuery(item);
                      inputRef.current?.focus();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  >
                    <Clock aria-hidden="true" className="size-3" />
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium">No results for “{query.trim()}”</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try a tool name like “pdf” or “json”, or browse <Link className="text-primary underline" href="/tools">all tools</Link>.
              </p>
            </div>
          ) : (
            results.map((item, index) => {
              const tool = item.group === "Tools" && item.href.startsWith("/tools/") ? getTool(item.href.replace("/tools/", "")) : undefined;
              const GroupIcon = GROUP_ICONS[item.group];
              const showHeader = item.group !== lastGroup;
              lastGroup = item.group;
              return (
                <React.Fragment key={item.id}>
                  {showHeader ? (
                    <p className="px-3 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{item.group}</p>
                  ) : null}
                  <button
                    id={`search-item-${index}`}
                    data-index={index}
                    type="button"
                    role="option"
                    aria-selected={index === active}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => navigateTo(item)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                      index === active ? "bg-accent text-accent-foreground" : "hover:bg-muted",
                    )}
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background">
                      {tool ? (
                        <ToolIcon name={tool.icon} className="size-4 text-primary" />
                      ) : item.group === "Pages" && item.href === "/dashboard/notes" ? (
                        <StickyNote aria-hidden="true" className="size-4 text-primary" />
                      ) : (
                        <GroupIcon className="size-4 text-primary" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{item.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">{item.description}</span>
                    </span>
                    {index === active ? <CornerDownLeft aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" /> : null}
                  </button>
                </React.Fragment>
              );
            })
          )}
        </div>

        <div className="flex items-center gap-3 border-t border-border bg-muted/40 px-4 py-2 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> Navigate</span>
          <span className="flex items-center gap-1"><Kbd>↵</Kbd> Open</span>
          <span className="flex items-center gap-1"><Kbd>Esc</Kbd> Close</span>
        </div>
      </div>
    </div>
  );
}
