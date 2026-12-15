import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { getSiteUrl, isStripeConfigured } from "@/lib/env";
import { getStripe } from "@/lib/payments/stripe";

export const dynamic = "force-dynamic";

function jsonError(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST() {
  if (!isStripeConfigured()) {
    return jsonError("Online payments are not configured on this deployment. The site owner needs to set STRIPE_SECRET_KEY.", 503);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return jsonError("Sign-in is not configured on this deployment. The site owner needs to set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.", 503);

  const current = await getCurrentUser();
  if (!current) return jsonError("Sign in to manage your billing.", 401);

  const admin = createSupabaseAdminClient();
  if (!admin) return jsonError("Billing is not fully configured on this deployment.", 503);

  const stripe = getStripe();
  if (!stripe) return jsonError("Online payments are not configured on this deployment. The site owner needs to set STRIPE_SECRET_KEY.", 503);

  const { data } = await admin
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", current.user.id)
    .maybeSingle();

  const customerId = typeof data?.stripe_customer_id === "string" ? data.stripe_customer_id : null;
  if (!customerId) {
    return jsonError("You do not have a billing account yet. Choose a paid plan first.", 400);
  }

  const session = await stripe.billingPortal.sessions
    .create({ customer: customerId, return_url: `${getSiteUrl()}/dashboard/billing` })
    .catch(() => null);

  if (!session?.url) {
    return jsonError("Could not open the billing portal. Try again in a moment.", 502);
  }

  return NextResponse.json({ url: session.url }, { headers: { "Cache-Control": "no-store" } });
}
