import { PAID_PLAN_BASELINE, PLAN_CATALOG, PLAN_ORDER, type PlanDefinition, type PlanId } from "@/config/plans";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function toNumberOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** Reads a boolean from a JSON value, so a string from the database cannot grant or lose a feature by accident. */
function toBooleanOrNull(value: unknown): boolean | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    if (value === "true") return true;
    if (value === "false") return false;
  }
  return null;
}

/**
 * Returns the plan catalog. When Supabase is configured, the `plans` table
 * is the source of truth so admins can change prices and limits without a
 * redeploy. Falls back to the static default catalog otherwise.
 */
export async function getPlans(): Promise<PlanDefinition[]> {
  const defaults = PLAN_ORDER.map((id) => PLAN_CATALOG[id]);

  const supabase = await createSupabaseServerClient();
  if (!supabase) return defaults;

  try {
    const { data, error } = await supabase
      .from("plans")
      .select("id, name, description, price_monthly_usd, price_yearly_usd, contact_sales, popular, limits, features, active")
      .eq("active", true);
    if (error || !data || data.length === 0) return defaults;

    const rows = data as Record<string, unknown>[];
    return PLAN_ORDER.map((id) => {
      const base = PLAN_CATALOG[id];
      const row = rows.find((r) => r.id === id);
      if (!row) return base;
      const rawLimits = typeof row.limits === "object" && row.limits !== null ? (row.limits as Record<string, unknown>) : {};
      const limits =
        Object.keys(base.limits).length === 0 && Object.keys(rawLimits).length === 0
          ? { ...PAID_PLAN_BASELINE }
          : { ...base.limits };
      for (const key of Object.keys(limits) as (keyof typeof limits)[]) {
        const value = rawLimits[key];
        if (typeof value === "boolean") {
          if (typeof limits[key] === "boolean") (limits[key] as boolean) = value;
        } else if (typeof value === "number" && Number.isFinite(value)) {
          if (typeof limits[key] === "number") (limits[key] as number) = value;
        }
      }
      return {
        ...base,
        name: typeof row.name === "string" && row.name ? row.name : base.name,
        description: typeof row.description === "string" && row.description ? row.description : base.description,
        priceMonthlyUsd: toNumberOrNull(row.price_monthly_usd) ?? base.priceMonthlyUsd,
        priceYearlyUsd: toNumberOrNull(row.price_yearly_usd) ?? base.priceYearlyUsd,
        contactSales: toBooleanOrNull(row.contact_sales) ?? base.contactSales,
        popular: toBooleanOrNull(row.popular) ?? base.popular,
        limits,
        features: Array.isArray(row.features)
          ? row.features.filter((f): f is string => typeof f === "string")
          : base.features,
      } satisfies PlanDefinition;
    });
  } catch {
    return defaults;
  }
}

export { formatPrice } from "./format";

export function getPlanById(plans: PlanDefinition[], id: PlanId): PlanDefinition | undefined {
  return plans.find((plan) => plan.id === id);
}
