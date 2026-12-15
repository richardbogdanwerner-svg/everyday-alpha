/**
 * Resolves the public site URL. The explicit variable wins. On Vercel the
 * production domain is used so canonical links are not left on localhost.
 */
export function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;
  return "http://localhost:3000";
}

export const siteConfig = {
  name: "EVERYDAY",
  tagline: "Everything. Simplified.",
  description:
    "EVERYDAY is a unified digital workspace with everyday tools for documents, text, images, developers, productivity, finance and AI — fast, private and simple.",
  url: resolveSiteUrl(),
  locale: "en",
  supportEmail: (process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "support@everyday.app").trim(),
  nav: [
    { href: "/tools", label: "Tools" },
    { href: "/pricing", label: "Pricing" },
    { href: "/features", label: "Features" },
    { href: "/docs", label: "Docs" },
  ],
  footer: {
    product: [
      { href: "/tools", label: "All tools" },
      { href: "/features", label: "Features" },
      { href: "/pricing", label: "Pricing" },
      { href: "/docs", label: "Documentation" },
    ],
    company: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
    ],
    legal: [
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of service" },
    ],
  },
} as const;

export type SiteConfig = typeof siteConfig;
