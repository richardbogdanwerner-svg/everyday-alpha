import Link from "next/link";
import { ArrowRight, Check, Crown, Layers, Lock, Sparkles, WifiOff, Zap } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { ToolIcon } from "@/components/tools/tool-icon";
import { TOOLS, TOOL_CATEGORIES } from "@/modules/catalog";

export default function MobileHomePage() {
  const browserTools = TOOLS.filter((tool) => tool.engine === "browser");
  const aiTools = TOOLS.filter((tool) => tool.engine === "ai");
  const premiumTools = TOOLS.filter((tool) => tool.premium);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="hero-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="site-container pb-12 pt-10 sm:pt-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="glass-card inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
              <WifiOff aria-hidden="true" className="size-3.5 text-success" />
              {browserTools.length} tools work offline
            </p>
            <h1 className="mt-6 text-4xl font-bold leading-[1.03] tracking-tight sm:text-6xl">
              Everything.
              <span className="text-gradient mt-1 block pb-2">Simplified.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              Your everyday tools, now as an app on your phone. Documents, text, images, code, money and focus — fast,
              private and ready without a browser tab.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <ButtonLink href="/tools/" size="lg">
                Open all tools
                <ArrowRight aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="#premium" size="lg" variant="outline">
                Premium tools
              </ButtonLink>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
              {["No account needed", "Files stay on your device", "Works offline"].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <Check aria-hidden="true" className="size-3.5 text-success" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Quick stats */}
          <div className="glass-card mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-4 rounded-2xl px-4 py-5 text-center">
            {[
              { value: String(TOOLS.length), label: "Tools in the app" },
              { value: String(browserTools.length), label: "Work offline" },
              { value: String(premiumTools.length), label: "Premium tools" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-gradient text-2xl font-bold tracking-tight sm:text-3xl">{stat.value}</p>
                <p className="mt-1 text-[11px] text-muted-foreground sm:text-xs">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Premium tools */}
      <section id="premium" className="site-container pb-12">
        <div className="premium-panel relative overflow-hidden rounded-3xl px-4 py-8 sm:px-8">
          <div className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-fuchsia-500/30 blur-3xl" aria-hidden="true" />
          <span className="relative inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-amber-200">
            <Crown aria-hidden="true" className="size-3.5" />
            Premium tools
          </span>
          <h2 className="relative mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            Heavy-duty tools. <span className="text-gradient-warm">Zero cost in alpha.</span>
          </h2>
          <p className="relative mt-2 max-w-xl text-sm leading-relaxed text-white/70">
            Organize PDF pages, build invoices, draw signatures, record your screen, plan a loan and read text aloud.
            All on your device.
          </p>
          <div className="relative mt-6 grid gap-3 sm:grid-cols-2">
            {premiumTools.map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}/`}
                className="group flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur transition-all hover:border-amber-300/50 hover:bg-white/[0.1]"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300/30 via-fuchsia-400/20 to-violet-400/20 text-amber-200">
                  <ToolIcon name={tool.icon} className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{tool.name}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-white/65">{tool.description}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="site-container pb-12">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Tool directory</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight">Pick a category</h2>
          </div>
          <ButtonLink href="/tools/" variant="outline" size="sm">
            All
            <ArrowRight aria-hidden="true" />
          </ButtonLink>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {TOOL_CATEGORIES.map((category) => {
            const count = TOOLS.filter((tool) => tool.category === category.id).length;
            return (
              <Link
                key={category.id}
                href="/tools/"
                className="shine-card card-lift group flex items-center gap-3 rounded-2xl border border-border/80 bg-card/70 p-4 backdrop-blur-xl"
              >
                <span className="icon-tile size-10 shrink-0 rounded-xl">
                  <ToolIcon name={category.icon} className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold tracking-tight group-hover:text-primary">{category.name}</span>
                  <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted-foreground">{category.description}</span>
                </span>
                <span className="shrink-0 rounded-full border border-border/80 bg-background/50 px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {count}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Why the app */}
      <section className="site-container pb-12">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: WifiOff, title: "Works offline", body: "Every browser tool opens without internet. No connection, no problem." },
            { icon: Lock, title: "Private by design", body: "Your files and text stay on your device. Nothing is uploaded." },
            { icon: Zap, title: "Made for your phone", body: "A native app shell, touch-friendly controls and no browser bars." },
          ].map((item) => (
            <div key={item.title} className="glass-card rounded-2xl p-4">
              <span className="icon-tile size-9 rounded-xl">
                <item.icon aria-hidden="true" className="size-4" />
              </span>
              <h3 className="mt-3 text-sm font-semibold">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-border/70 bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
          <Sparkles aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-primary" />
          {aiTools.length} AI tools need the online version of EVERYDAY. They are marked in the tool list.
        </p>
      </section>

      {/* Categories quick jump: keep the "Layers" icon used in the directory heading for visual balance */}
      <section className="site-container pb-14">
        <div className="premium-panel relative overflow-hidden rounded-3xl px-6 py-10 text-center">
          <div className="pointer-events-none absolute inset-x-0 -top-20 mx-auto h-40 w-2/3 rounded-full bg-violet-500/40 blur-3xl" aria-hidden="true" />
          <p className="relative flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-amber-200">
            <Layers aria-hidden="true" className="size-3.5" />
            {TOOLS.length} tools in one app
          </p>
          <h2 className="relative mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            Open a tool. <span className="text-gradient-warm">Get it done.</span>
          </h2>
          <div className="relative mt-6 flex justify-center">
            <ButtonLink href="/tools/" size="lg">
              Explore all tools
              <ArrowRight aria-hidden="true" />
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
