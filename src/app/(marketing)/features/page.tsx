import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Command, CreditCard, Files, Languages, Lock, Sparkles, Wand2 } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TOOL_CATEGORIES, TOOLS } from "@/modules/catalog";

export const metadata: Metadata = {
  title: "Features — one workspace for everyday tools",
  description:
    "See what EVERYDAY includes: real browser tools, a command palette, a personal workspace, an AI assistant with credits, and subscription controls.",
  alternates: { canonical: "/features" },
  openGraph: { title: "Features · EVERYDAY", description: "Tools, workspace, AI and billing in one product.", url: "/features" },
};

const FEATURES = [
  {
    icon: Files,
    title: "Real browser tools",
    body: "PDF, text, image, developer and calculator tools run on your device. Files are not uploaded, so private documents stay private.",
  },
  {
    icon: Command,
    title: "Command palette",
    body: "Press ⌘K or Ctrl+K from any page to jump to a tool, a note or a saved result. Search has fuzzy matching and keyboard navigation.",
  },
  {
    icon: Sparkles,
    title: "AI utilities with credits",
    body: "Summarize, translate, rewrite and draft emails. Each request shows its token count and credit cost, and credits are enforced on the server.",
  },
  {
    icon: Wand2,
    title: "Personal workspace",
    body: "Favorites, recent tools, notes, tasks and saved outputs are kept in your browser workspace. Export or clear the data at any time.",
  },
  {
    icon: CreditCard,
    title: "Plans that scale",
    body: "Free, Pro, Business and Enterprise plans change limits and AI credits. Prices and limits are managed by admins, not hardcoded in pages.",
  },
  {
    icon: Lock,
    title: "Privacy first",
    body: "No account is needed for browser tools. Server features use verified sessions, row-level security and server-side authorization.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="site-container py-10 sm:py-14">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Features</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Everything you need, in one quiet place.</h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          {TOOLS.length} working tools today, a fast workspace and an AI assistant. No clutter, no fake buttons.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <section key={feature.title} className="rounded-xl border border-border bg-card p-5">
            <feature.icon aria-hidden="true" className="size-5 text-primary" />
            <h2 className="mt-3 text-base font-semibold">{feature.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
          </section>
        ))}
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Tool categories</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {TOOL_CATEGORIES.map((category) => (
              <li key={category.id}>
                <Link href={`/tools?category=${category.id}`} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted">
                  <span>{category.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {TOOLS.filter((tool) => tool.category === category.id).length}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-xl border border-border bg-card p-6">
          <Badge>AI assistant</Badge>
          <h2 className="mt-3 text-lg font-semibold">Ask, then act.</h2>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {[
              "Summarize, translate or rewrite a document",
              "Explain a topic in simple words",
              "Draft an email or a plan",
              "Find the right tool for a task",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <ButtonLink href="/dashboard/assistant" className="mt-5">
            Open the assistant <ArrowRight aria-hidden="true" />
          </ButtonLink>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Languages aria-hidden="true" className="size-3.5" /> Answers are generated by AI and can be wrong.
          </p>
        </section>
      </div>
    </div>
  );
}
