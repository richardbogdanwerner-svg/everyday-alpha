import type { PlanId } from "@/config/plans";

export type ToolCategoryId =
  | "file"
  | "text"
  | "image"
  | "productivity"
  | "calculators"
  | "developer"
  | "ai"
  | "finance"
  | "personal";

export type ToolEngine = "browser" | "ai" | "server";

export type ToolIconName =
  | "layers"
  | "file-image"
  | "align-left"
  | "type"
  | "case-sensitive"
  | "git-compare"
  | "file-text"
  | "filter"
  | "list-x"
  | "list-filter"
  | "braces"
  | "binary"
  | "fingerprint"
  | "regex"
  | "hash"
  | "link"
  | "key-round"
  | "clock"
  | "percent"
  | "cake"
  | "ruler"
  | "calculator"
  | "sigma"
  | "database"
  | "images"
  | "scaling"
  | "refresh-cw"
  | "pipette"
  | "palette"
  | "qr-code"
  | "timer"
  | "list-todo"
  | "sticky-note"
  | "globe"
  | "dices"
  | "list-checks"
  | "badge-percent"
  | "receipt"
  | "piggy-bank"
  | "sparkles"
  | "languages"
  | "mail"
  | "pen-line"
  | "tag"
  | "replace"
  | "book-open"
  | "list-ordered"
  | "text-wrap"
  | "code"
  | "table"
  | "file-spreadsheet"
  | "arrow-left-right"
  | "route"
  | "files"
  | "video"
  | "signature"
  | "receipt-text"
  | "landmark"
  | "volume-2";

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  /** URL-safe unique id, also used as the route: /tools/[slug] */
  slug: string;
  name: string;
  /** Short description, also used as meta description base */
  description: string;
  category: ToolCategoryId;
  icon: ToolIconName;
  engine: ToolEngine;
  /** Minimum plan required. Enforced in the UI and on the server for AI tools. */
  minPlan: PlanId;
  /** Premium tools are the heavy-duty utilities. They are free to use during the alpha. */
  premium?: boolean;
  keywords: string[];
  howTo: string[];
  faq?: ToolFaq[];
  /** Optional longer documentation shown on the tool page */
  docs?: string;
}

export interface ToolCategory {
  id: ToolCategoryId;
  name: string;
  description: string;
  icon: ToolIconName;
}
