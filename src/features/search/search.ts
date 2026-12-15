import { TOOLS, TOOL_CATEGORIES } from "@/modules/catalog";

export interface SearchItem {
  id: string;
  title: string;
  description: string;
  href: string;
  group: "Tools" | "Categories" | "Pages" | "Help";
  keywords?: string[];
}

const STATIC_ITEMS: SearchItem[] = [
  { id: "page-home", title: "Home", description: "EVERYDAY overview", href: "/", group: "Pages", keywords: ["landing", "start"] },
  { id: "page-tools", title: "All tools", description: "Browse the full tool directory", href: "/tools", group: "Pages", keywords: ["directory", "catalog"] },
  { id: "page-pricing", title: "Pricing", description: "Compare Free, Pro, Business and Enterprise plans", href: "/pricing", group: "Pages", keywords: ["plans", "subscription", "cost"] },
  { id: "page-features", title: "Features", description: "What EVERYDAY includes", href: "/features", group: "Pages", keywords: ["workspace", "ai", "workflows"] },
  { id: "page-dashboard", title: "Dashboard", description: "Your workspace overview", href: "/dashboard", group: "Pages", keywords: ["workspace", "account"] },
  { id: "page-assistant", title: "AI Assistant", description: "Chat with the EVERYDAY assistant", href: "/dashboard/assistant", group: "Pages", keywords: ["chat", "ai", "assistant"] },
  { id: "page-billing", title: "Billing", description: "Manage your plan and usage", href: "/dashboard/billing", group: "Pages", keywords: ["plan", "credits", "invoices"] },
  { id: "page-settings", title: "Account settings", description: "Profile, preferences and data controls", href: "/dashboard/settings", group: "Pages", keywords: ["account", "privacy", "delete"] },
  { id: "help-docs", title: "Documentation", description: "Setup, architecture and tool guides", href: "/docs", group: "Help", keywords: ["docs", "guide", "setup"] },
  { id: "help-privacy", title: "Privacy policy", description: "How EVERYDAY handles your data", href: "/privacy", group: "Help", keywords: ["privacy", "data"] },
  { id: "help-terms", title: "Terms of service", description: "Rules for using EVERYDAY", href: "/terms", group: "Help", keywords: ["terms", "legal"] },
  { id: "help-contact", title: "Contact", description: "Get in touch with the team", href: "/contact", group: "Help", keywords: ["support", "email"] },
];

export const SEARCH_INDEX: SearchItem[] = [
  ...TOOLS.map(
    (tool): SearchItem => ({
      id: `tool-${tool.slug}`,
      title: tool.name,
      description: tool.description,
      href: `/tools/${tool.slug}`,
      group: "Tools",
      keywords: [tool.slug, ...tool.keywords],
    }),
  ),
  ...TOOL_CATEGORIES.map(
    (category): SearchItem => ({
      id: `category-${category.id}`,
      title: category.name,
      description: category.description,
      href: `/tools?category=${category.id}`,
      group: "Categories",
      keywords: [category.id],
    }),
  ),
  ...STATIC_ITEMS,
];

/**
 * Lightweight fuzzy matcher. Returns a score > 0 for a match, or 0 for no match.
 * Exact title prefix scores highest, then word prefix, then substring, then
 * ordered character subsequence.
 */
export function fuzzyScore(query: string, text: string): number {
  const q = query.trim().toLowerCase();
  const t = text.toLowerCase();
  if (q.length === 0) return 0;
  if (t === q) return 100;
  if (t.startsWith(q)) return 80;
  if (t.split(/[\s\-_/]+/).some((word) => word.startsWith(q))) return 60;
  const idx = t.indexOf(q);
  if (idx >= 0) return 40 - Math.min(15, idx);
  let qi = 0;
  let gaps = 0;
  let last = -1;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      if (last >= 0 && ti - last > 1) gaps++;
      last = ti;
      qi++;
    }
  }
  if (qi === q.length) return Math.max(5, 20 - gaps);
  return 0;
}

export function searchItems(query: string, items: SearchItem[] = SEARCH_INDEX, limit = 12): SearchItem[] {
  const q = query.trim();
  if (q.length === 0) return [];
  const scored = items
    .map((item) => {
      const title = fuzzyScore(q, item.title) * 2;
      const keywords = Math.max(0, ...(item.keywords ?? []).map((k) => fuzzyScore(q, k)));
      const description = fuzzyScore(q, item.description) * 0.5;
      return { item, score: Math.max(title, keywords, description) };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
  return scored.slice(0, limit).map((entry) => entry.item);
}
