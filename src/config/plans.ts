export type PlanId = "free" | "pro" | "business" | "enterprise";

export type SubscriptionStatus =
  | "active"
  | "trialing"
  | "past_due"
  | "canceled"
  | "incomplete"
  | "unpaid"
  | "paused";

export interface PlanLimits {
  /** -1 means unlimited */
  aiCreditsPerMonth: number;
  maxUploadMb: number;
  batchSize: number;
  workflowRunsPerMonth: number;
  storageMb: number;
  teamMembers: number;
  apiAccess: boolean;
  removeAds: boolean;
}

export interface PlanDefinition {
  id: PlanId;
  name: string;
  description: string;
  priceMonthlyUsd: number | null;
  priceYearlyUsd: number | null;
  contactSales: boolean;
  popular: boolean;
  limits: PlanLimits;
  features: string[];
}

export const PLAN_ORDER: readonly PlanId[] = ["free", "pro", "business", "enterprise"];

/**
 * Default plan catalog. This is the fallback when the database is not
 * configured. When Supabase is connected, the `plans` table is the source
 * of truth and admins can edit prices and limits without a redeploy.
 */
export const PLAN_CATALOG: Record<PlanId, PlanDefinition> = {
  free: {
    id: "free",
    name: "Free",
    description: "Everyday essentials for personal use.",
    priceMonthlyUsd: 0,
    priceYearlyUsd: 0,
    contactSales: false,
    popular: false,
    limits: {
      aiCreditsPerMonth: 5,
      maxUploadMb: 10,
      batchSize: 1,
      workflowRunsPerMonth: 0,
      storageMb: 50,
      teamMembers: 1,
      apiAccess: false,
      removeAds: false,
    },
    features: [
      "All browser-based tools",
      "5 AI credits per month",
      "Basic workspace in your browser",
      "10 MB file limit",
      "50 MB cloud storage",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    description: "For professionals, students and creators who use tools daily.",
    priceMonthlyUsd: 12,
    priceYearlyUsd: 120,
    contactSales: false,
    popular: true,
    limits: {
      aiCreditsPerMonth: 500,
      maxUploadMb: 100,
      batchSize: 20,
      workflowRunsPerMonth: 200,
      storageMb: 5120,
      teamMembers: 1,
      apiAccess: false,
      removeAds: true,
    },
    features: [
      "Everything in Free",
      "500 AI credits per month",
      "Batch processing and workflow automation",
      "5 GB cloud storage",
      "Extended workspace and history",
      "No advertisements",
    ],
  },
  business: {
    id: "business",
    name: "Business",
    description: "For teams and small businesses with shared workflows.",
    priceMonthlyUsd: 39,
    priceYearlyUsd: 390,
    contactSales: false,
    popular: false,
    limits: {
      aiCreditsPerMonth: 3000,
      maxUploadMb: 500,
      batchSize: 100,
      workflowRunsPerMonth: 2000,
      storageMb: 51200,
      teamMembers: 25,
      apiAccess: true,
      removeAds: true,
    },
    features: [
      "Everything in Pro",
      "3,000 AI credits per month",
      "Shared team workspace and workflows",
      "API access",
      "50 GB cloud storage",
      "Team management",
    ],
  },
  enterprise: {
    id: "enterprise",
    name: "Enterprise",
    description: "For organizations with custom security and usage needs.",
    priceMonthlyUsd: null,
    priceYearlyUsd: null,
    contactSales: true,
    popular: false,
    limits: {
      aiCreditsPerMonth: 20000,
      maxUploadMb: 2048,
      batchSize: 500,
      workflowRunsPerMonth: 20000,
      storageMb: 512000,
      teamMembers: -1,
      apiAccess: true,
      removeAds: true,
    },
    features: [
      "Everything in Business",
      "Custom agreements and limits",
      "Organization administration",
      "Priority support",
      "Advanced security options",
      "Single sign-on (on request)",
    ],
  },
};

/** Subscription states that grant paid entitlements. */
export const ENTITLED_STATUSES: readonly SubscriptionStatus[] = ["active", "trialing"];
