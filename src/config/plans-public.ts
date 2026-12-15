import { PLAN_CATALOG, PLAN_ORDER, type PlanId } from "./plans";

/**
 * Static default plan list for marketing pages that cannot query the database
 * (for example the landing page). The pricing page uses the database-backed
 * `getPlans()` so admin edits are always reflected there.
 */
export const PLAN_IDS: readonly PlanId[] = PLAN_ORDER;
export const PLANS = PLAN_ORDER.map((id) => PLAN_CATALOG[id]);
