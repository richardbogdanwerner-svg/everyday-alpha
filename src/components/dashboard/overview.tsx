"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Clock, FileOutput, NotebookPen, Pin, Sparkles, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/primitives";
import { useWorkspace } from "@/features/workspace/store";
import { TOOL_MAP } from "@/modules/catalog";
import { formatNumber } from "@/lib/download";

function relativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return new Date(timestamp).toLocaleDateString();
}

export function DashboardOverview({ configured }: { configured: boolean }) {
  const { state, ready, deleteOutput } = useWorkspace();

  const favoriteTools = state.favorites.map((slug) => TOOL_MAP.get(slug)).filter((tool) => tool !== undefined);
  const recentTools = state.recents.map((item) => ({ ...item, tool: TOOL_MAP.get(item.slug) })).filter((item) => item.tool);

  const stats = [
    { label: "Favorites", value: state.favorites.length, icon: Star, href: "/tools" },
    { label: "Recent tools", value: state.recents.length, icon: Clock, href: "/tools" },
    { label: "Notes", value: state.notes.length, icon: NotebookPen, href: "/dashboard/notes" },
    { label: "Saved results", value: state.outputs.length, icon: FileOutput, href: "/dashboard/settings" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Your workspace</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tools, notes and saved results in one place. Saved in this browser until you clear it.
        </p>
      </div>

      {!configured ? (
        <Alert variant="info" title="Running without an account">
          Accounts, AI and billing are not connected on this deployment. Every browser tool and your local workspace still
          work. See the <Link href="/docs#setup" className="underline">setup guide</Link> to turn on server features.
        </Alert>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/40">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <stat.icon aria-hidden="true" className="size-4 text-muted-foreground" />
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{ready ? formatNumber(stat.value, 0) : "—"}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold"><Pin aria-hidden="true" className="size-4" /> Pinned tools</h2>
            <Link href="/tools" className="text-xs text-primary hover:underline">Browse all</Link>
          </div>
          {favoriteTools.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              No favorites yet. Open a tool and press the star to pin it here.
            </p>
          ) : (
            <ul className="mt-3 space-y-1.5">
              {favoriteTools.map((tool) => (
                <li key={tool.slug}>
                  <Link href={`/tools/${tool.slug}`} className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm hover:bg-muted">
                    <span>{tool.name}</span>
                    <ArrowRight aria-hidden="true" className="size-3.5 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold"><Clock aria-hidden="true" className="size-4" /> Recent tools</h2>
            <Link href="/dashboard/assistant" className="text-xs text-primary hover:underline">Open assistant</Link>
          </div>
          {recentTools.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">Tools you open appear here for quick access.</p>
          ) : (
            <ul className="mt-3 space-y-1.5">
              {recentTools.slice(0, 6).map((item) => (
                <li key={item.slug}>
                  <Link href={`/tools/${item.slug}`} className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm hover:bg-muted">
                    <span>{item.tool?.name}</span>
                    <span className="text-xs text-muted-foreground">{relativeTime(item.at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold"><NotebookPen aria-hidden="true" className="size-4" /> Latest note</h2>
            <Link href="/dashboard/notes" className="text-xs text-primary hover:underline">All notes</Link>
          </div>
          {state.notes[0] ? (
            <div className="mt-3">
              <p className="text-sm font-medium">{state.notes[0].title || "Untitled note"}</p>
              <p className="mt-1 line-clamp-4 whitespace-pre-wrap text-sm text-muted-foreground">{state.notes[0].content || "Empty note."}</p>
              <p className="mt-2 text-xs text-muted-foreground">Updated {relativeTime(state.notes[0].updatedAt)}</p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">No notes yet. Write one from the notes page.</p>
          )}
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold"><FileOutput aria-hidden="true" className="size-4" /> Saved results</h2>
            <Badge variant="outline">{state.outputs.length} / 30</Badge>
          </div>
          {state.outputs.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">Use “Save to workspace” under a tool result to keep it here.</p>
          ) : (
            <ul className="mt-3 space-y-1.5">
              {state.outputs.slice(0, 4).map((output) => (
                <li key={output.id} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-muted">
                  <span className="min-w-0 flex-1 truncate">{output.title}</span>
                  <button
                    type="button"
                    onClick={() => deleteOutput(output.id)}
                    className="text-muted-foreground hover:text-destructive"
                    aria-label={`Delete ${output.title}`}
                  >
                    <Trash2 aria-hidden="true" className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="flex flex-wrap gap-2">
        <ButtonLink href="/tools"><Sparkles aria-hidden="true" /> Explore tools</ButtonLink>
        <ButtonLink href="/dashboard/assistant" variant="outline">Ask the assistant</ButtonLink>
      </div>
    </div>
  );
}
