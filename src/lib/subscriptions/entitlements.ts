import {
  ENTITLED_STATUSES,
  PLAN_CATALOG,
  PLAN_ORDER,
  type PlanDefinition,
  type PlanId,
  type PlanLimits,
  type SubscriptionStatus,
} from "@/config/plans";

export function isPlanId(value: unknown): value is PlanId {
  return typeof value === "string" && (PLAN_ORDER as readonly string[]).includes(value);
}

export function normalizePlan(value: unknown): PlanId {
  return isPlanId(value) ? value : "free";
}

export function getPlan(plan: PlanId): PlanDefinition {
  return PLAN_CATALOG[plan];
}

export function planRank(plan: PlanId): number {
  return PLAN_ORDER.indexOf(plan);
}

export function planAtLeast(plan: PlanId, required: PlanId): boolean {
  return planRank(plan) >= planRank(required);
}

export interface SubscriptionSnapshot {
  plan: PlanId;
  status: SubscriptionStatus | string;
  currentPeriodEnd?: string | Date | null;
}

/**
 * The single place that decides what a user is entitled to.
 * Never trust a plan value sent from the browser.
 */
export function getEffectivePlan(subscription: SubscriptionSnapshot | null | undefined): PlanId {
  if (!subscription) return "free";
  const plan = normalizePlan(subscription.plan);
  if (plan === "free") return "free";
  if (!ENTITLED_STATUSES.includes(subscription.status as SubscriptionStatus)) return "free";
  if (subscription.currentPeriodEnd) {
    const end = new Date(subscription.currentPeriodEnd).getTime();
    if (Number.isFinite(end) && end < Date.now()) return "free";
  }
  return plan;
}

export function getPlanLimits(plan: PlanId): PlanLimits {
  return getPlan(plan).limits;
}

export function isUnlimited(limit: number): boolean {
  return limit < 0;
}

/** Returns true when `used` is still below `limit`. -1 means unlimited. */
export function withinLimit(used: number, limit: number): boolean {
  if (isUnlimited(limit)) return true;
  return used < limit;
}

export function canUseTool(plan: PlanId, requiredPlan: PlanId | undefined): boolean {
  return planAtLeast(plan, requiredPlan ?? "free");
}

export type FeatureKey = "apiAccess" | "removeAds" | "batchProcessing" | "workflows" | "teamWorkspace";

export function hasFeature(plan: PlanId, feature: FeatureKey): boolean {
  const limits = getPlanLimits(plan);
  switch (feature) {
    case "apiAccess":
      return limits.apiAccess;
    case "removeAds":
      return limits.removeAds;
    case "batchProcessing":
      return limits.batchSize > 1;
    case "workflows":
      return limits.workflowRunsPerMonth > 0;
    case "teamWorkspace":
      return limits.teamMembers !== 1;
  }
}

/** Cost in credits for one AI request based on tokens used. Minimum is 1 credit. */
export function creditsForTokens(totalTokens: number): number {
  if (!Number.isFinite(totalTokens) || totalTokens <= 0) return 1;
  return Math.max(1, Math.ceil(totalTokens / 1000));
}
