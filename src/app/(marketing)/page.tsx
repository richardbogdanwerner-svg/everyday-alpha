import Link from "next/link";
import {
  ArrowRight,
  Check,
  Command,
  CreditCard,
  Globe,
  Layers,
  Lock,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { PLANS } from "@/config/plans-public";
import { ButtonLink } from "@/components/ui/button";
import { ToolIcon } from "@/components/tools/tool-icon";
import { TOOLS, TOOL_CATEGORIES, getTool } from "@/modules/catalog";

const FEATURED_SLUGS = [
  "pdf-merger",
  "word-counter",
  "json-formatter",
  "image-compressor",
  "qr-code-generator",
  "password-generator",
  "scientific-calculator",
  "ai-summarizer",
];

const PRINCIPLES = [
  {
    icon: Zap,
    title: "Fast and lightweight",
    body: "Browser tools do the work on your device, so results appear instantly. No uploads, no waiting in a queue.",
  },
  {
    icon: Lock,
    title: "Private by design",
    body: "Text, images and PDFs processed in your browser never leave it. AI tools send only the text you submit.",
  },
  {
    icon: Command,
    title: "One workspace",
    body: "Favorites, recent tools, notes, tasks and saved outputs live in one place. Find anything with ⌘K search.",
  },
  {
    icon: Sparkles,
    title: "AI where it helps",
    body: "Summarize, translate, write emails and rewrite text with AI tools and a workspace assistant, paid by plan credits.",
  },
];

const FAQS = [
  {
    q: "Is EVERYDAY free?",
    a: "Yes. The Free plan includes every browser-based tool, the workspace and a small monthly amount of AI credits. Pro and Business plans add more AI credits, storage and team features.",
  },
  {
    q: "Do my files get uploaded?",
    a: "No. PDF, image, text and developer tools run in your browser. Your files stay on your device.",
  },
  {
    q: "Do I need an account?",
    a: "No account is needed for browser tools, and your workspace is saved in your browser. An account is needed for AI tools and subscriptions. The workspace does not sync between devices yet.",
  },
  {
    q: "Can I use EVERYDAY on my phone?",
    a: "Yes. The interface is responsive and works in modern mobile browsers.",
  },
];

export default function LandingPage() {
  const featured = FEATURED_SLUGS.map((slug) => getTool(slug)).filter((tool): tool is NonNullable<typeof tool> => Boolean(tool));
  const browserCount = TOOLS.filter((t) => t.engine === "browser").length;
  const aiCount = TOOLS.filter((t) => t.engine === "ai").length;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: siteConfig.name,
        url: siteConfig.url,
        description: siteConfig.description,
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="hero-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="site-container pb-16 pt-16 sm:pb-24 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              {TOOLS.length} working tools · {TOOL_CATEGORIES.length} categories · one workspace
            </p>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-6xl">
              Everything. <span className="text-gradient">Simplified.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {siteConfig.name} brings your everyday tools into one fast, private workspace — documents, text, images,
              code, focus, money and AI, without the clutter.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <ButtonLink href="/tools" size="lg">
                Explore all tools
                <ArrowRight aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/pricing" size="lg" variant="outline">
                See pricing
              </ButtonLink>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              No sign-up for browser tools · Files stay on your device · Free plan available
            </p>
          </div>

          {/* Featured tool grid */}
          <div className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4">
            {featured.map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="group flex flex-col gap-3 rounded-xl border border-border bg-card/80 p-4 shadow-sm backdrop-blur transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <ToolIcon name={tool.icon} className="size-4" />
                </span>
                <span className="text-sm font-medium tracking-tight">{tool.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section aria-label="EVERYDAY at a glance" className="border-y border-border bg-card/40">
        <div className="site-container grid grid-cols-2 gap-6 py-8 text-center sm:grid-cols-4">
          {[
            { value: String(TOOLS.length), label: "Working tools" },
            { value: String(browserCount), label: "Run in your browser" },
            { value: String(aiCount), label: "AI-powered tools" },
            { value: "⌘K", label: "Instant search" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-2xl font-semibold tracking-tight sm:text-3xl">{stat.value}</p>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="site-container py-16 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Tool directory</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Find the right tool in seconds</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Every tool has real working logic, clear instructions and no clutter. Browse by category or press ⌘K to search.
            </p>
          </div>
          <ButtonLink href="/tools" variant="outline" size="sm">
            All tools
            <ArrowRight aria-hidden="true" />
          </ButtonLink>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOOL_CATEGORIES.map((category) => {
            const tools = TOOLS.filter((tool) => tool.category === category.id);
            const count = tools.length;
            return (
              <Link
                key={category.id}
                href={`/tools?category=${category.id}`}
                className="group min-w-0 rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <ToolIcon name={category.icon} className="size-5" />
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">{count} {count === 1 ? "tool" : "tools"}</span>
                </div>
                <h3 className="mt-3 text-base font-semibold tracking-tight group-hover:text-primary">{category.name}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{category.description}</p>
                <p className="mt-3 truncate text-xs text-muted-foreground">{tools.slice(0, 3).map((t) => t.name).join(" · ")}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Principles */}
      <section className="border-y border-border bg-card/40 py-16 sm:py-20">
        <div className="site-container">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Built on simple principles</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Productivity without the noise</h2>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((item) => (
              <div key={item.title} className="rounded-xl border border-border bg-card p-5">
                <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <item.icon aria-hidden="true" className="size-4" />
                </span>
                <h3 className="mt-3 text-sm font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workspace + AI split */}
      <section className="site-container grid gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Your workspace</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Everything you use often, one keystroke away</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Pin favorite tools, pick up where you left off, keep notes and tasks, and save outputs you want to reuse.
            The workspace remembers your preferences between visits.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            {[
              "Favorite and pin the tools you use every day",
              "Recent activity so you never lose your place",
              "Notes, tasks and saved outputs in one place",
              "Command palette with fuzzy search and keyboard navigation",
              "Export or clear your workspace data at any time",
            ].map((line) => (
              <li key={line} className="flex items-start gap-2.5">
                <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
                <span className="text-muted-foreground">{line}</span>
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href="/dashboard">
              Open dashboard
              <ArrowRight aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/features" variant="outline">See all features</ButtonLink>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-lg sm:p-5">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <span className="flex size-6 items-center justify-center rounded-md bg-gradient-to-br from-violet-500 to-indigo-600 text-[11px] font-bold text-white">E</span>
              Workspace overview
            </div>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">Local preview</span>
          </div>
          <div className="grid gap-3 pt-4 sm:grid-cols-2">
            {[
              { icon: Star, title: "Favorites", text: "Your pinned daily tools" },
              { icon: Layers, title: "Recent tools", text: "Jump back in one click" },
              { icon: Command, title: "Search", text: "Tools, notes and pages" },
              { icon: CreditCard, title: "Plans", text: "Free, Pro, Business, Enterprise" },
            ].map((item) => (
              <div key={item.title} className="rounded-xl border border-border bg-background p-3.5">
                <item.icon aria-hidden="true" className="size-4 text-primary" />
                <p className="mt-2 text-sm font-medium">{item.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{item.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-xl border border-dashed border-border p-3.5">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Globe aria-hidden="true" className="size-3.5" />
              Built for a global audience · English first · ready for localization
            </div>
          </div>
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="border-y border-border bg-card/40 py-16 sm:py-20">
        <div className="site-container">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Simple pricing</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Start free. Upgrade when you need more.</h2>
            <p className="mt-2 text-sm text-muted-foreground">Plan prices and limits are managed from the admin system, not hardcoded in pages.</p>
          </div>
          <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-3">
            {PLANS.filter((p) => p.id !== "enterprise").map((plan) => (
              <div key={plan.id} className={`rounded-xl border bg-card p-5 ${plan.popular ? "border-primary shadow-md" : "border-border"}`}>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">{plan.name}</h3>
                  {plan.popular ? <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">Popular</span> : null}
                </div>
                <p className="mt-2 text-3xl font-semibold tracking-tight">
                  {plan.priceMonthlyUsd === 0 ? "$0" : `$${plan.priceMonthlyUsd}`}
                  <span className="text-sm font-normal text-muted-foreground"> / month</span>
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
                <ButtonLink href="/pricing" variant={plan.popular ? "default" : "outline"} size="sm" className="mt-4 w-full">
                  Compare plans
                </ButtonLink>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="site-container py-16 sm:py-20">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">Questions, answered</h2>
          <div className="mt-8 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {FAQS.map((item) => (
              <details key={item.q} className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium">
                  {item.q}
                  <span aria-hidden="true" className="text-muted-foreground transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="site-container pb-20">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card px-6 py-12 text-center sm:px-12">
          <div className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-48 w-2/3 rounded-full bg-primary/20 blur-3xl" aria-hidden="true" />
          <h2 className="relative text-2xl font-semibold tracking-tight sm:text-3xl">One tab. Everything you need.</h2>
          <p className="relative mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Open a tool and get the job done. No sign-up wall, no clutter, no nonsense.
          </p>
          <div className="relative mt-6 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/tools" size="lg">
              Explore all tools
              <ArrowRight aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/signup" size="lg" variant="outline">Create free account</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
