import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { TOOL_CATEGORIES, TOOLS } from "@/modules/catalog";
import { ToolDirectory } from "@/components/tools/tool-directory";

export const metadata: Metadata = {
  title: "All tools — Free everyday utilities",
  description: `Browse ${TOOLS.length} working tools on EVERYDAY: PDF and image tools, text utilities, calculators, developer tools, productivity and finance helpers, and AI writing tools. Most run fully in your browser.`,
  alternates: { canonical: "/tools" },
  openGraph: {
    title: "All tools · EVERYDAY",
    description: `${TOOLS.length} free everyday tools in one fast, private workspace.`,
    url: "/tools",
  },
};

interface PageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function ToolsPage({ searchParams }: PageProps) {
  const { category } = await searchParams;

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
    <div className="site-container py-10 sm:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Tool directory</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Every tool you need, ready to use</h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          {TOOLS.length} working tools across {TOOL_CATEGORIES.length} categories. Browser tools keep your data on your
          device. AI tools use plan credits. No fake buttons, no dead links.
        </p>
      </div>
      <div className="mt-8">
        <ToolDirectory initialCategory={category} />
      </div>
    </div>
  );
}
