"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "@/lib/env";

let client: ReturnType<typeof createBrowserClient> | null = null;

/** Browser Supabase client for auth calls (sign in, sign up, password reset). */
export function createSupabaseBrowserClient() {
  if (client) return client;
  const config = getSupabasePublicConfig();
  if (!config) return null;
  client = createBrowserClient(config.url, config.anonKey);
  return client;
}
