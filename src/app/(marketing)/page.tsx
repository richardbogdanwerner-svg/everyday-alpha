import Link from "next/link";
import {
  ArrowRight,
  Check,
  Command,
  CreditCard,
  Crown,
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
  "pdf-page-organizer",
  "invoice-generator",
  "word-counter",
  "image-compressor",
  "json-formatter",
  "qr-code-generator",
  "password-generator",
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
    q: "What are premium tools?",
    a: "Premium tools are the heavy-duty utilities: PDF Page Organizer, Invoice Generator, Signature Maker, Screen Recorder, Loan Calculator and Text to Speech. They are free to use during the alpha. If they ever move behind a plan, you will see the plan on the tool page before you open it.",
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
  const premiumTools = TOOLS.filter((t) => t.premium);
  const half = Math.ceil(TOOLS.length / 2);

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
        <div className="site-container pb-14 pt-16 sm:pb-20 sm:pt-24">
          <div className="mx-auto max-w-4xl text-center">
            <p className="glass-card inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-fuchsia-400 opacity-70" />
                <span className="relative inline-flex size-2 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" />
              </span>
              {TOOLS.length} working tools · {premiumTools.length} premium · {TOOL_CATEGORIES.length} categories
            </p>
            <h1 className="mt-7 text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">
              Everything.
              <span className="text-gradient mt-1 block pb-2">Simplified.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {siteConfig.name} brings your everyday tools into one fast, private workspace — documents, text, images,
              code, focus, money and AI, without the clutter.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <ButtonLink href="/tools" size="lg">
                Explore all tools
                <ArrowRight aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/pricing" size="lg" variant="outline">
                See pricing
              </ButtonLink>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
              {["No sign-up for browser tools", "Files stay on your device", "Free plan available"].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <Check aria-hidden="true" className="size-3.5 text-success" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Featured tool grid */}
          <div className="mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="shine-card card-lift group flex flex-col gap-3 rounded-2xl border border-border/80 bg-card/70 p-4 shadow-sm backdrop-blur-xl"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="icon-tile size-10 rounded-xl">
                    <ToolIcon name={tool.icon} className="size-4" />
                  </span>
                  {tool.premium ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-gradient-to-r from-amber-400/20 to-fuchsia-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-600 dark:text-amber-200">
                      <Crown aria-hidden="true" className="size-3" />
                      Premium
                    </span>
                  ) : null}
                </div>
                <div>
                  <span className="block text-sm font-semibold tracking-tight group-hover:text-primary">{tool.name}</span>
                  <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-muted-foreground">{tool.description}</span>
                </div>
                <span className="mt-auto inline-flex items-center gap-1 text-xs font-medium text-primary">
                  Open tool
                  <ArrowRight aria-hidden="true" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Tool marquee */}
      <section aria-label="All tools" className="border-y border-border/60 bg-card/40 py-4 backdrop-blur">
        <div className="marquee">
          <div className="marquee-track gap-8 pr-8">
            {TOOLS.slice(0, half).map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="flex shrink-0 items-center gap-2 whitespace-nowrap text-sm text-muted-foreground transition-colors hover:text-primary"
              >
                <ToolIcon name={tool.icon} className="size-3.5" />
                {tool.name}
              </Link>
            ))}
            {TOOLS.slice(0, half).map((tool) => (
              <span key={`dup-${tool.slug}`} className="flex shrink-0 items-center gap-2 whitespace-nowrap text-sm text-muted-foreground" aria-hidden="true">
                <ToolIcon name={tool.icon} className="size-3.5" />
                {tool.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section aria-label="EVERYDAY at a glance" className="site-container py-10 sm:py-12">
        <div className="glass-card grid grid-cols-2 gap-6 rounded-2xl px-5 py-7 text-center sm:grid-cols-4">
          {[
            { value: String(TOOLS.length), label: "Working tools" },
            { value: String(browserCount), label: "Run in your browser" },
            { value: String(aiCount), label: "AI-powered tools" },
            { value: "⌘K", label: "Instant search" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-gradient text-3xl font-bold tracking-tight sm:text-4xl">{stat.value}</p>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Premium tools */}
      <section className="site-container pb-16 sm:pb-20">
        <div className="premium-panel relative overflow-hidden rounded-3xl px-5 py-10 sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-fuchsia-500/30 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-28 left-1/3 size-72 rounded-full bg-cyan-400/20 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-200">
                <Crown aria-hidden="true" className="size-3.5" />
                Premium tools
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Heavy-duty tools. <span className="text-gradient-warm">Zero cost in alpha.</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70">
                Organize PDF pages, build invoices, draw signatures, record your screen, plan a loan and read text aloud.
                They run on your device with the same speed and privacy as the rest of EVERYDAY.
              </p>
            </div>
            <ButtonLink
              href="/tools?premium=1"
              variant="outline"
              size="sm"
              className="border-white/20 bg-white/5 text-white hover:border-amber-300/60 hover:bg-white/10 hover:text-white"
            >
              See all premium tools
              <ArrowRight aria-hidden="true" />
            </ButtonLink>
          </div>
          <div className="relative mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {premiumTools.map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="group relative flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur transition-all duration-200 hover:-translate-y-1 hover:border-amber-300/50 hover:bg-white/[0.1] hover:shadow-[0_18px_40px_-20px_rgba(251,191,36,0.55)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300/30 via-fuchsia-400/20 to-violet-400/20 text-amber-600 dark:text-amber-200">
                    <ToolIcon name={tool.icon} className="size-4" />
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-200">
                    <Crown aria-hidden="true" className="size-3" />
                    Premium
                  </span>
                </div>
                <h3 className="mt-2 text-base font-semibold">{tool.name}</h3>
                <p className="text-sm leading-relaxed text-white/65">{tool.description}</p>
                <span className="mt-auto pt-3 inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-200">
                  Open tool
                  <ArrowRight aria-hidden="true" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
          <p className="relative mt-5 text-xs text-white/50">Premium tools are free to use during the alpha. No account is needed for browser tools.</p>
        </div>
      </section>

      {/* Categories */}
      <section className="site-container pb-16 sm:pb-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-accent-foreground">
              <Layers aria-hidden="true" className="size-3" />
              Tool directory
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">Find the right tool in seconds</h2>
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
                className="shine-card card-lift group min-w-0 rounded-2xl border border-border/80 bg-card/70 p-5 backdrop-blur-xl"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="icon-tile size-10 rounded-xl">
                    <ToolIcon name={category.icon} className="size-5" />
                  </span>
                  <span className="rounded-full border border-border/80 bg-background/50 px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    {count} {count === 1 ? "tool" : "tools"}
                  </span>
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
      <section className="relative border-y border-border/60 py-16 sm:py-20">
        <div className="site-container">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Built on simple principles</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Productivity without the noise</h2>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((item) => (
              <div key={item.title} className="shine-card glass-card rounded-2xl p-5">
                <span className="icon-tile size-10 rounded-xl">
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
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Everything you use often, one keystroke away</h2>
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
                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-success/15">
                  <Check aria-hidden="true" className="size-3 text-success" />
                </span>
                <span className="text-muted-foreground">{line}</span>
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href="/dashboard">
              Open dashboard
              <ArrowRight aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/features" variant="outline">
              See all features
            </ButtonLink>
          </div>
        </div>

        <div className="glass-card relative overflow-hidden rounded-3xl p-4 shadow-lg sm:p-5">
          <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-fuchsia-500/25 blur-3xl" aria-hidden="true" />
          <div className="relative flex items-center justify-between border-b border-border/70 pb-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <span className="flex size-6 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 text-[11px] font-bold text-white">E</span>
              Workspace overview
            </div>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">Local preview</span>
          </div>
          <div className="relative grid gap-3 pt-4 sm:grid-cols-2">
            {[
              { icon: Star, title: "Favorites", text: "Your pinned daily tools" },
              { icon: Layers, title: "Recent tools", text: "Jump back in one click" },
              { icon: Command, title: "Search", text: "Tools, notes and pages" },
              { icon: CreditCard, title: "Plans", text: "Free, Pro, Business, Enterprise" },
            ].map((item) => (
              <div key={item.title} className="rounded-xl border border-border/70 bg-background/50 p-3.5 backdrop-blur">
                <item.icon aria-hidden="true" className="size-4 text-primary" />
                <p className="mt-2 text-sm font-medium">{item.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{item.text}</p>
              </div>
            ))}
          </div>
          <div className="relative mt-3 rounded-xl border border-dashed border-border/80 p-3.5">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Globe aria-hidden="true" className="size-3.5" />
              Built for a global audience · English first · ready for localization
            </div>
          </div>
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="relative border-y border-border/60 py-16 sm:py-20">
        <div className="site-container">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Simple pricing</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Start free. Upgrade when you need more.</h2>
            <p className="mt-2 text-sm text-muted-foreground">Plan prices and limits are managed from the admin system, not hardcoded in pages.</p>
          </div>
          <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-3">
            {PLANS.filter((p) => p.id !== "enterprise").map((plan) => (
              <div
                key={plan.id}
                className={`shine-card card-lift rounded-2xl border bg-card/75 p-5 backdrop-blur-xl ${
                  plan.popular
                    ? "border-transparent bg-[linear-gradient(var(--card),var(--card))_padding-box,linear-gradient(135deg,#8b5cf6,#ec4899,#06b6d4)_border-box] shadow-[0_20px_50px_-24px_rgba(139,92,246,0.8)]"
                    : "border-border/80"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">{plan.name}</h3>
                  {plan.popular ? (
                    <span className="rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-2 py-0.5 text-[11px] font-medium text-white">Popular</span>
                  ) : null}
                </div>
                <p className="mt-2 text-3xl font-bold tracking-tight">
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
          <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">Questions, answered</h2>
          <div className="glass-card mt-8 divide-y divide-border/70 overflow-hidden rounded-2xl">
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
        <div className="premium-panel relative overflow-hidden rounded-3xl px-6 py-14 text-center sm:px-12">
          <div className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-56 w-2/3 rounded-full bg-violet-500/40 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 right-10 size-56 rounded-full bg-cyan-400/25 blur-3xl" aria-hidden="true" />
          <p className="relative text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-200">One tab. Everything you need.</p>
          <h2 className="relative mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Open a tool. <span className="text-gradient-warm">Get it done.</span>
          </h2>
          <p className="relative mx-auto mt-3 max-w-md text-sm text-white/70">
            No sign-up wall, no clutter, no nonsense. Files stay on your device.
          </p>
          <div className="relative mt-7 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/tools" size="lg">
              Explore all tools
              <ArrowRight aria-hidden="true" />
            </ButtonLink>
            <ButtonLink
              href="/signup"
              size="lg"
              variant="outline"
              className="border-white/20 bg-white/5 text-white hover:border-white/40 hover:bg-white/10 hover:text-white"
            >
              Create free account
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
