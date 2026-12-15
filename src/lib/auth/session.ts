import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getAdminEmails, isSupabaseConfigured } from "@/lib/env";
import { normalizePlan } from "@/lib/subscriptions/entitlements";
import type { PlanId, SubscriptionStatus } from "@/config/plans";

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  role: string;
  plan: PlanId;
  ai_credits: number;
  created_at: string;
}

export interface CurrentUser {
  user: User;
  profile: Profile | null;
}

function normalizeProfile(row: Record<string, unknown>, user: User): Profile {
  return {
    id: String(row.id ?? user.id),
    email: (row.email as string | null) ?? user.email ?? null,
    full_name: (row.full_name as string | null) ?? null,
    role: typeof row.role === "string" ? row.role : "user",
    plan: normalizePlan(row.plan),
    ai_credits: typeof row.ai_credits === "number" ? row.ai_credits : 0,
    created_at: typeof row.created_at === "string" ? row.created_at : new Date().toISOString(),
  };
}

/**
 * Returns the signed-in user from a verified Supabase session, or null.
 * Always uses auth.getUser() so the token is validated with Supabase.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    const { data: profileRow } = await supabase
      .from("profiles")
      .select("id, email, full_name, role, plan, ai_credits, created_at")
      .eq("id", user.id)
      .maybeSingle();
    return {
      user,
      profile: profileRow ? normalizeProfile(profileRow as Record<string, unknown>, user) : null,
    };
  } catch {
    return null;
  }
}

export async function requireUser(nextPath = "/dashboard"): Promise<CurrentUser> {
  const current = await getCurrentUser();
  if (!current) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return current;
}

export function isAdminUser(current: CurrentUser | null): boolean {
  if (!current) return false;
  if (current.profile?.role === "admin") return true;
  const email = current.user.email?.toLowerCase();
  return Boolean(email && getAdminEmails().includes(email));
}

export interface SubscriptionRecord {
  plan: PlanId;
  status: SubscriptionStatus | string;
  current_period_end: string | null;
  cancel_at_period_end: boolean | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
}

export async function getSubscriptionForUser(userId: string): Promise<SubscriptionRecord | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("subscriptions")
    .select("plan, status, current_period_end, cancel_at_period_end, stripe_customer_id, stripe_subscription_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (!data) return null;
  const row = data as Record<string, unknown>;
  return {
    plan: normalizePlan(row.plan),
    status: typeof row.status === "string" ? row.status : "inactive",
    current_period_end: (row.current_period_end as string | null) ?? null,
    cancel_at_period_end: (row.cancel_at_period_end as boolean | null) ?? null,
    stripe_customer_id: (row.stripe_customer_id as string | null) ?? null,
    stripe_subscription_id: (row.stripe_subscription_id as string | null) ?? null,
  };
}

export { isSupabaseConfigured };
