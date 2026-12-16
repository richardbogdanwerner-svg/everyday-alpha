"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Crown, Search, X } from "lucide-react";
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

export function ToolDirectory({
  initialCategory = "all",
  initialPremium = false,
}: {
  initialCategory?: string;
  initialPremium?: boolean;
}) {
  const validInitial = TOOL_CATEGORIES.some((c) => c.id === initialCategory) ? initialCategory : "all";
  const [category, setCategory] = React.useState(validInitial);
  const [premiumOnly, setPremiumOnly] = React.useState(initialPremium);
  const [query, setQuery] = React.useState("");
  const premiumCount = TOOLS.filter((tool) => tool.premium).length;

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      if (category !== "all" && tool.category !== category) return false;
      if (premiumOnly && !tool.premium) return false;
      if (!q) return true;
      const haystack = [tool.name, tool.description, tool.slug, ...tool.keywords].join(" ").toLowerCase();
      return q.split(/\s+/).every((term) => haystack.includes(term));
    });
  }, [category, premiumOnly, query]);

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
            className="h-11 rounded-xl pl-9"
          />
        </div>
        <p className="text-sm text-muted-foreground" role="status">
          {filtered.length} {filtered.length === 1 ? "tool" : "tools"}
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button
          type="button"
          onClick={() => {
            setCategory("all");
            setPremiumOnly(false);
          }}
          aria-pressed={category === "all" && !premiumOnly}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
            category === "all" && !premiumOnly
              ? "border-transparent bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-[0_8px_22px_-10px_rgba(124,58,237,0.9)]"
              : "border-border/80 bg-card/60 text-muted-foreground backdrop-blur hover:border-primary/40 hover:text-foreground",
          )}
        >
          All tools ({TOOLS.length})
        </button>
        <button
          type="button"
          onClick={() => setPremiumOnly((value) => !value)}
          aria-pressed={premiumOnly}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
            premiumOnly
              ? "border-transparent bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 text-amber-950 shadow-[0_8px_22px_-10px_rgba(245,158,11,0.9)]"
              : "border-amber-400/50 bg-amber-400/10 text-amber-700 hover:border-amber-400/80 dark:text-amber-200",
          )}
        >
          <Crown aria-hidden="true" className="size-3.5" />
          Premium ({premiumCount})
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
                category === item.id
                  ? "border-transparent bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-[0_8px_22px_-10px_rgba(124,58,237,0.9)]"
                  : "border-border/80 bg-card/60 text-muted-foreground backdrop-blur hover:border-primary/40 hover:text-foreground",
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
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setPremiumOnly(false);
              }}
            >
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
              className={cn(
                "shine-card card-lift group flex flex-col gap-2.5 rounded-2xl border bg-card/75 p-4 backdrop-blur-xl",
                tool.premium
                  ? "border-transparent bg-[linear-gradient(color-mix(in_oklab,var(--card)_82%,transparent),color-mix(in_oklab,var(--card)_82%,transparent))_padding-box,linear-gradient(135deg,#f59e0b,#ec4899_50%,#8b5cf6)_border-box]"
                  : "border-border/80",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="icon-tile size-10 rounded-xl">
                  <ToolIcon name={tool.icon} className="size-4" />
                </span>
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  {tool.premium ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-gradient-to-r from-amber-400/25 to-fuchsia-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-200">
                      <Crown aria-hidden="true" className="size-3" />
                      Premium
                    </span>
                  ) : null}
                  <span className="rounded-full border border-border/80 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {ENGINE_LABEL[tool.engine] ?? tool.engine}
                  </span>
                </div>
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
