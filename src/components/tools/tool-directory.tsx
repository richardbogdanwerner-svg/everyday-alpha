"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import { TOOLS, TOOL_CATEGORIES, getCategoryName } from "@/modules/catalog";
import { ToolIcon } from "./tool-icon";

const ENGINE_LABEL: Record<string, string> = {
  browser: "Browser",
  ai: "AI",
  server: "Server",
};

export function ToolDirectory({ initialCategory = "all" }: { initialCategory?: string }) {
  const validInitial = TOOL_CATEGORIES.some((c) => c.id === initialCategory) ? initialCategory : "all";
  const [category, setCategory] = React.useState(validInitial);
  const [query, setQuery] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      if (category !== "all" && tool.category !== category) return false;
      if (!q) return true;
      const haystack = [tool.name, tool.description, tool.slug, ...tool.keywords].join(" ").toLowerCase();
      return q.split(/\s+/).every((term) => haystack.includes(term));
    });
  }, [category, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tools by name or task…"
            aria-label="Search tools"
            className="h-10 pl-9"
          />
        </div>
        <p className="text-sm text-muted-foreground" role="status">
          {filtered.length} {filtered.length === 1 ? "tool" : "tools"}
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button
          type="button"
          onClick={() => setCategory("all")}
          aria-pressed={category === "all"}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
            category === "all" ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground",
          )}
        >
          All tools ({TOOLS.length})
        </button>
        {TOOL_CATEGORIES.map((item) => {
          const count = TOOLS.filter((tool) => tool.category === item.id).length;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategory(item.id)}
              aria-pressed={category === item.id}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                category === item.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {item.name} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No tools match your search"
          description="Try a different word, or clear the filters to see all tools."
          action={
            <Button variant="outline" size="sm" onClick={() => { setQuery(""); setCategory("all"); }}>
              <X aria-hidden="true" />
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <Link
              key={tool.slug}
              href={`/tools/${tool.slug}`}
              className="group flex flex-col gap-2.5 rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <ToolIcon name={tool.icon} className="size-4" />
                </span>
                <span className="rounded-full border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                  {ENGINE_LABEL[tool.engine] ?? tool.engine}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-semibold tracking-tight group-hover:text-primary">{tool.name}</h3>
                <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{tool.description}</p>
              </div>
              <div className="mt-auto flex items-center justify-between pt-1 text-xs text-muted-foreground">
                <span>{getCategoryName(tool.category)}</span>
                <ArrowRight aria-hidden="true" className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
