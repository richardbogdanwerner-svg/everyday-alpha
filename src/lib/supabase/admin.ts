import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig, getSupabaseServiceKey } from "@/lib/env";

/**
 * Server-only admin client using the service role key.
 * NEVER import this file in a client component.
 * RLS is bypassed, so every caller must authorize the user first.
 */
export function createSupabaseAdminClient() {
  const config = getSupabasePublicConfig();
  const serviceKey = getSupabaseServiceKey();
  if (!config || !serviceKey) return null;
  return createClient(config.url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
