import { notFound, redirect } from "next/navigation";
import { getCurrentUser, isAdminUser, type CurrentUser } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/env";
import type { SupabaseClient } from "@supabase/supabase-js";

export interface AdminContext {
  current: CurrentUser;
  admin: SupabaseClient;
}

/**
 * Server-side admin gate. Returns null when the deployment has no Supabase
 * config. Otherwise it redirects signed-out users and hides the area from
 * accounts that are not admins.
 */
export async function requireAdmin(): Promise<AdminContext | null> {
  if (!isSupabaseConfigured()) return null;

  const current = await getCurrentUser();
  if (!current) redirect("/login?next=/admin");
  if (!isAdminUser(current)) notFound();

  const admin = createSupabaseAdminClient();
  if (!admin || !isSupabaseAdminConfigured()) notFound();

  return { current, admin };
}
