import type { Metadata } from "next";
import { Crown, WifiOff } from "lucide-react";
import { ToolDirectory } from "@/components/tools/tool-directory";
import { TOOLS, TOOL_CATEGORIES } from "@/modules/catalog";

export const metadata: Metadata = {
  title: "All tools",
  description: "All EVERYDAY tools in one app. Search by name, filter by category and open a tool in one tap.",
};

export default function MobileToolsPage() {
  const premiumCount = TOOLS.filter((tool) => tool.premium).length;
  const aiCount = TOOLS.filter((tool) => tool.engine === "ai").length;

  return (
    <div className="relative">
      <div className="hero-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-80" aria-hidden="true" />
      <div className="site-container py-8 sm:py-12">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-accent-foreground">
            <Crown aria-hidden="true" className="size-3" />
            Tool directory
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
            Every tool you need, <span className="text-gradient">one tap away</span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {TOOLS.length} tools across {TOOL_CATEGORIES.length} categories, including {premiumCount} premium tools.
            Browser tools work offline in the app. {aiCount} AI tools need the online version.
          </p>
        </div>
        <div className="mt-6">
          <ToolDirectory />
        </div>
        <p className="mt-6 flex items-start gap-2 rounded-xl border border-border/70 bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
          <WifiOff aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-success" />
          Tap any tool to open it. Browser tools keep your data on this device and do not use the internet.
        </p>
      </div>
    </div>
  );
}
