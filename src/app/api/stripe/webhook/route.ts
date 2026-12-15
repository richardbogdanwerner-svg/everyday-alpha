import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getStripe, planFromPriceId, readId, readSubscriptionPeriodEnd } from "@/lib/payments/stripe";
import type { SubscriptionStatus } from "@/config/plans";

export const dynamic = "force-dynamic";

const HANDLED_EVENTS = new Set([
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "invoice.paid",
  "invoice.payment_failed",
]);

function normalizeStatus(value: unknown): SubscriptionStatus {
  switch (value) {
    case "active":
    case "trialing":
    case "past_due":
    case "canceled":
    case "incomplete":
    case "unpaid":
    case "paused":
      return value;
    case "incomplete_expired":
      return "canceled";
    default:
      return "canceled";
  }
}

type Admin = NonNullable<ReturnType<typeof createSupabaseAdminClient>>;

async function findUserId(admin: Admin, subscription: Record<string, unknown>): Promise<string | null> {
  const metadata = subscription.metadata as Record<string, unknown> | undefined;
  if (typeof metadata?.user_id === "string") return metadata.user_id;

  const customerId = readId(subscription.customer);
  if (!customerId) return null;

  const { data } = await admin
    .from("subscriptions")
    .select("user_id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  return typeof data?.user_id === "string" ? data.user_id : null;
}

async function syncSubscription(admin: Admin, subscription: Record<string, unknown>): Promise<void> {
  const userId = await findUserId(admin, subscription);
  if (!userId) return;

  const items = subscription.items as { data?: Record<string, unknown>[] } | undefined;
  const price = items?.data?.[0]?.price as { id?: string } | undefined;
  const plan = planFromPriceId(price?.id) ?? "free";
  const status = normalizeStatus(subscription.status);
  const customerId = readId(subscription.customer);
  const subscriptionId = readId(subscription.id);

  const { error } = await admin.from("subscriptions").upsert(
    {
      user_id: userId,
      plan,
      status,
      stripe_customer_id: customerId,
      stripe_subscription_id: subscriptionId,
      current_period_end: readSubscriptionPeriodEnd(subscription),
      cancel_at_period_end: subscription.cancel_at_period_end === true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );

  if (error) throw new Error(`Subscription upsert failed: ${error.message}`);

  await admin.from("profiles").update({ plan }).eq("id", userId);
  await admin.from("admin_audit_logs").insert({
    actor_id: null,
    action: "stripe.subscription_synced",
    target_type: "subscription",
    target_id: subscriptionId,
    metadata: { user_id: userId, plan, status },
  });
}

async function recordInvoice(admin: Admin, invoice: Record<string, unknown>, status: "paid" | "failed"): Promise<void> {
  const customerId = readId(invoice.customer);
  const subscriptionId = readId(invoice.subscription);
  if (!customerId) return;

  const { data } = await admin
    .from("subscriptions")
    .select("user_id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  const userId = typeof data?.user_id === "string" ? data.user_id : null;

  if (userId) {
    await admin.from("payment_records").upsert(
      {
        user_id: userId,
        provider: "stripe",
        provider_payment_id: readId(invoice.id) ?? readId(invoice.payment_intent) ?? "unknown",
        amount_cents: typeof invoice.amount_paid === "number" ? invoice.amount_paid : 0,
        currency: typeof invoice.currency === "string" ? invoice.currency : "usd",
        status,
        description: "Subscription invoice",
        created_at: new Date().toISOString(),
      },
      { onConflict: "provider_payment_id" },
    );
  }

  if (status === "failed" && subscriptionId) {
    await admin
      .from("subscriptions")
      .update({ status: "past_due", updated_at: new Date().toISOString() })
      .eq("stripe_subscription_id", subscriptionId);
  }
}

export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!stripe || !secret) {
    return NextResponse.json({ error: "Stripe webhook is not configured." }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 });
  }

  const payload = await request.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(payload, signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  if (!HANDLED_EVENTS.has(event.type)) {
    return NextResponse.json({ received: true, ignored: true });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Server storage is not configured." }, { status: 503 });
  }

  // Idempotency: the event id is a primary key. A duplicate insert fails and we stop.
  const { error: insertError } = await admin.from("payment_events").insert({
    id: event.id,
    provider: "stripe",
    type: event.type,
    payload: event as unknown as Record<string, unknown>,
  });

  if (insertError) {
    if (insertError.code === "23505") return NextResponse.json({ received: true, duplicate: true });
    return NextResponse.json({ error: "Could not record the event." }, { status: 500 });
  }

  try {
    const object = event.data.object as unknown as Record<string, unknown>;
    if (event.type === "checkout.session.completed") {
      const subscriptionId = readId(object.subscription);
      if (subscriptionId) {
        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        await syncSubscription(admin, subscription as unknown as Record<string, unknown>);
      }
    } else if (event.type.startsWith("customer.subscription.")) {
      await syncSubscription(admin, object);
    } else if (event.type === "invoice.paid") {
      await recordInvoice(admin, object, "paid");
    } else if (event.type === "invoice.payment_failed") {
      await recordInvoice(admin, object, "failed");
    }
  } catch {
    await admin.from("payment_events").delete().eq("id", event.id);
    return NextResponse.json({ error: "Webhook handling failed." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
