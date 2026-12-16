import type { Metadata } from "next";
import { Crown } from "lucide-react";
import { siteConfig } from "@/config/site";
import { TOOL_CATEGORIES, TOOLS } from "@/modules/catalog";
import { ToolDirectory } from "@/components/tools/tool-directory";

const PREMIUM_COUNT = TOOLS.filter((tool) => tool.premium).length;

export const metadata: Metadata = {
  title: "All tools — Free everyday utilities",
  description: `Browse ${TOOLS.length} working tools on EVERYDAY, including ${PREMIUM_COUNT} premium tools: PDF and image tools, text utilities, calculators, developer tools, productivity and finance helpers, and AI writing tools. Most run fully in your browser.`,
  alternates: { canonical: "/tools" },
  openGraph: {
    title: "All tools · EVERYDAY",
    description: `${TOOLS.length} free everyday tools in one fast, private workspace.`,
    url: "/tools",
  },
};

interface PageProps {
  searchParams: Promise<{ category?: string; premium?: string }>;
}

export default async function ToolsPage({ searchParams }: PageProps) {
  const { category, premium } = await searchParams;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "EVERYDAY tools",
    description: "The full EVERYDAY tool directory.",
    hasPart: TOOL_CATEGORIES.flatMap((cat) =>
      TOOLS.filter((tool) => tool.category === cat.id).map((tool) => ({
        "@type": "SoftwareApplication",
        name: tool.name,
        applicationCategory: "WebApplication",
        url: `${siteConfig.url}/tools/${tool.slug}`,
      })),
    ),
  };

  return (
    <div className="relative">
      <div className="hero-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-[26rem]" aria-hidden="true" />
      <div className="site-container py-10 sm:py-14">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-accent-foreground">
            <Crown aria-hidden="true" className="size-3" />
            Tool directory
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
            Every tool you need, <span className="text-gradient">ready to use</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            {TOOLS.length} working tools across {TOOL_CATEGORIES.length} categories, including {PREMIUM_COUNT} premium
            tools. Browser tools keep your data on your device. AI tools use plan credits. No fake buttons, no dead links.
          </p>
        </div>
        <div className="mt-9">
          <ToolDirectory initialCategory={category} initialPremium={premium === "1"} />
        </div>
      </div>
    </div>
  );
}
