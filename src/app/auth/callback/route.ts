import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { sanitizeNextPath } from "@/lib/security/redirect";

export const dynamic = "force-dynamic";

/**
 * Handles Supabase email links: sign-up verification, magic links and
 * password recovery. Exchanges the one-time code or token for a session,
 * then sends the user to the validated next path.
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  const next = sanitizeNextPath(url.searchParams.get("next"), "/dashboard");

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(new URL("/login?error=link", url.origin));
  }

  let failed = false;
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    failed = Boolean(error);
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as EmailOtpType });
    failed = Boolean(error);
  } else {
    failed = true;
  }

  return NextResponse.redirect(new URL(failed ? "/login?error=link" : next, url.origin));
}
