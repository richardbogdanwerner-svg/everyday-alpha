import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, ChevronRight, Clock, Crown, Shield, Sparkles } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { FavoriteButton } from "@/components/tools/favorite-button";
import { ToolIcon } from "@/components/tools/tool-icon";
import { ToolRunner } from "@/components/tools/tool-runner";
import { TOOLS, getCategory, getRelatedTools, getTool, getToolFaq } from "@/modules/catalog";
import type { ToolEngine } from "@/modules/types";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const ENGINE_INFO: Record<ToolEngine, { label: string; privacy: string }> = {
  browser: {
    label: "Runs in your browser",
    privacy: "Your input never leaves this device. The work happens in your browser with JavaScript and Web APIs.",
  },
  ai: {
    label: "AI powered",
    privacy: "Only the text you submit is sent to our AI provider to create the result. Each run uses plan credits. Do not submit secrets.",
  },
  server: {
    label: "Secure server processing",
    privacy: "Input is processed on our server, validated, and not stored longer than needed to return the result.",
  },
};

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return { title: "Tool not found" };
  const description = `${tool.description} Free to use on EVERYDAY, with clear instructions and no clutter.`;
  const url = `${siteConfig.url}/tools/${tool.slug}`;
  return {
    title: `${tool.name} — Free online tool`,
    description,
    keywords: [tool.name, ...tool.keywords],
    alternates: { canonical: `/tools/${tool.slug}` },
    openGraph: {
      type: "website",
      url,
      title: `${tool.name} · ${siteConfig.name}`,
      description,
      siteName: siteConfig.name,
    },
    twitter: { card: "summary_large_image", title: `${tool.name} · ${siteConfig.name}`, description },
  };
}

export default async function ToolPage({ params }: PageProps) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  const category = getCategory(tool.category);
  const faq = getToolFaq(tool);
  const related = getRelatedTools(tool, 4);
  const engine = ENGINE_INFO[tool.engine];
  const url = `${siteConfig.url}/tools/${tool.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: tool.name,
        applicationCategory: "WebApplication",
        operatingSystem: "Any",
        description: tool.description,
        url,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${siteConfig.url}/tools` },
          { "@type": "ListItem", position: 3, name: tool.name, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <div className="site-container py-8 sm:py-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <ChevronRight aria-hidden="true" className="size-3" />
          <Link href="/tools" className="hover:text-foreground">Tools</Link>
          <ChevronRight aria-hidden="true" className="size-3" />
          <Link href={`/tools?category=${tool.category}`} className="hover:text-foreground">{category?.name ?? "Category"}</Link>
          <ChevronRight aria-hidden="true" className="size-3" />
          <span className="text-foreground" aria-current="page">{tool.name}</span>
        </nav>

        {/* Header */}
        <div className="glass-card relative overflow-hidden rounded-3xl p-5 sm:p-7">
          <div
            className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-fuchsia-500/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-28 left-1/4 size-56 rounded-full bg-cyan-400/20 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span
                  className={`flex size-12 items-center justify-center rounded-2xl shadow-[0_12px_28px_-12px_rgba(139,92,246,0.9)] ${
                    tool.premium
                      ? "bg-gradient-to-br from-amber-300 via-orange-400 to-fuchsia-500 text-white"
                      : "bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 text-white"
                  }`}
                >
                  <ToolIcon name={tool.icon} className="size-5" />
                </span>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{tool.name}</h1>
                  <p className="text-sm text-muted-foreground">{category?.name ?? "Tool"}</p>
                </div>
              </div>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">{tool.description}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {tool.premium ? (
                  <Badge variant="premium">
                    <Crown aria-hidden="true" className="size-3" />
                    Premium tool
                  </Badge>
                ) : null}
                <Badge>
                  {tool.engine === "ai" ? <Sparkles aria-hidden="true" className="size-3" /> : null}
                  {engine.label}
                </Badge>
                <Badge variant="outline">
                  {tool.engine === "ai" ? "Uses plan credits" : tool.premium ? "Free during the alpha" : "Free · no sign-up"}
                </Badge>
                <Badge variant="success">
                  <Check aria-hidden="true" className="size-3" />
                  Live
                </Badge>
              </div>
            </div>
            <FavoriteButton slug={tool.slug} name={tool.name} />
          </div>
        </div>

        {/* Tool + sidebar */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-8">
            <section aria-label={`${tool.name} tool`}>
              <Card className="relative overflow-hidden p-4 sm:p-6">
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-0.5 ${
                    tool.premium
                      ? "bg-gradient-to-r from-amber-400 via-fuchsia-500 to-violet-500"
                      : "bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400"
                  }`}
                />
                <ToolRunner slug={tool.slug} toolName={tool.name} />
              </Card>
            </section>

            {/* FAQ */}
            <section aria-labelledby="faq-heading">
              <h2 id="faq-heading" className="text-lg font-semibold tracking-tight">Frequently asked questions</h2>
              <div className="glass-card mt-3 divide-y divide-border/70 overflow-hidden rounded-2xl">
                {faq.map((item) => (
                  <details key={item.question} className="group px-4 py-3.5 [&_summary::-webkit-details-marker]:hidden sm:px-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium">
                      <span>{item.question}</span>
                      <span aria-hidden="true" className="shrink-0 text-muted-foreground transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-4">
            <Card className="p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Clock aria-hidden="true" className="size-4 text-primary" />
                How to use {tool.name}
              </h2>
              <ol className="mt-3 space-y-3">
                {tool.howTo.map((step, index) => (
                  <li key={index} className="flex gap-3 text-sm">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-accent-foreground">{index + 1}</span>
                    <span className="leading-relaxed text-muted-foreground">{step}</span>
                  </li>
                ))}
              </ol>
            </Card>

            <Card className="p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Shield aria-hidden="true" className="size-4 text-primary" />
                Privacy
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{engine.privacy}</p>
              <Link href="/privacy" className="mt-2 inline-block text-xs font-medium text-primary hover:underline">
                Read the privacy policy
              </Link>
            </Card>

            {tool.docs ? (
              <Card className="p-5">
                <h2 className="text-sm font-semibold">Good to know</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{tool.docs}</p>
              </Card>
            ) : null}

            <Card className="p-5">
              <h2 className="text-sm font-semibold">Related tools</h2>
              <ul className="mt-3 space-y-1">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/tools/${item.slug}`}
                      className="group flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                        <ToolIcon name={item.icon} className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium group-hover:text-primary">{item.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">{item.description}</span>
                      </span>
                      <ArrowRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/tools" className="mt-3 inline-block text-xs font-medium text-primary hover:underline">
                Browse all tools
              </Link>
            </Card>
          </aside>
        </div>
      </div>
    </>
  );
}
