import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { getSiteUrl, getStripePriceId, isStripeConfigured } from "@/lib/env";
import { getStripe, isBillingInterval, isPaidPlan } from "@/lib/payments/stripe";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  plan: z.string().min(1).max(20),
  interval: z.string().min(1).max(20),
});

function jsonError(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST(request: Request) {
  if (!isStripeConfigured()) {
    return jsonError("Online payments are not configured on this deployment. The site owner needs to set STRIPE_SECRET_KEY.", 503);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return jsonError("Sign-in is not configured on this deployment. The site owner needs to set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.", 503);

  const current = await getCurrentUser();
  if (!current) return jsonError("Sign in to change your plan.", 401);

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !isPaidPlan(parsed.data.plan) || !isBillingInterval(parsed.data.interval)) {
    return jsonError("Choose a valid paid plan and billing interval.", 400);
  }

  const priceId = getStripePriceId(parsed.data.plan, parsed.data.interval);
  if (!priceId) {
    return jsonError("This payment plan is not configured yet.", 503);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return jsonError("Billing is not fully configured on this deployment.", 503);

  const stripe = getStripe();
  if (!stripe) return jsonError("Online payments are not configured on this deployment. The site owner needs to set STRIPE_SECRET_KEY.", 503);

  const { data: existing } = await admin
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", current.user.id)
    .maybeSingle();

  let customerId = typeof existing?.stripe_customer_id === "string" ? existing.stripe_customer_id : null;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: current.user.email ?? undefined,
      name: current.profile?.full_name ?? undefined,
      metadata: { user_id: current.user.id },
    });
    customerId = customer.id;
    const { error } = await admin
      .from("subscriptions")
      .upsert(
        { user_id: current.user.id, stripe_customer_id: customerId, plan: "free", status: "inactive" },
        { onConflict: "user_id" },
      );
    if (error) return jsonError("Could not prepare your billing account. Try again.", 503);
  }

  const siteUrl = getSiteUrl();
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    allow_promotion_codes: true,
    client_reference_id: current.user.id,
    subscription_data: { metadata: { user_id: current.user.id, plan: parsed.data.plan } },
    success_url: `${siteUrl}/dashboard/billing?checkout=success`,
    cancel_url: `${siteUrl}/dashboard/billing?checkout=cancelled`,
  }).catch(() => null);

  if (!session?.url) {
    return jsonError("Could not start checkout. Try again in a moment.", 502);
  }

  return NextResponse.json({ url: session.url }, { headers: { "Cache-Control": "no-store" } });
}
