import type { Metadata } from "next";
import { BillingPanel } from "@/components/dashboard/billing-panel";
import { getCurrentUser, getSubscriptionForUser } from "@/lib/auth/session";
import { getEffectivePlan } from "@/lib/subscriptions/entitlements";
import { getPlans } from "@/lib/subscriptions/plans";
import { isStripeConfigured, isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Billing" };
export const dynamic = "force-dynamic";

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; checkout?: string }>;
}) {
  const { plan: requestedPlan, checkout } = await searchParams;
  const configured = isSupabaseConfigured();
  const current = configured ? await getCurrentUser() : null;
  const subscription = current ? await getSubscriptionForUser(current.user.id) : null;
  const effectivePlan = getEffectivePlan(subscription);
  const plans = await getPlans();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Plan and billing</h1>
        <p className="mt-1 text-sm text-muted-foreground">Your plan, credits and invoices. Payments are handled by Stripe.</p>
      </div>
      <BillingPanel
        plans={plans.map((item) => ({
          id: item.id,
          name: item.name,
          priceMonthlyUsd: item.priceMonthlyUsd,
          priceYearlyUsd: item.priceYearlyUsd,
          contactSales: item.contactSales,
          features: item.features,
        }))}
        currentPlan={effectivePlan}
        subscriptionStatus={subscription?.status ?? null}
        currentPeriodEnd={subscription?.current_period_end ?? null}
        cancelAtPeriodEnd={subscription?.cancel_at_period_end ?? false}
        credits={current?.profile?.ai_credits ?? 0}
        hasCustomer={Boolean(subscription?.stripe_customer_id)}
        paymentsConfigured={isStripeConfigured()}
        signedIn={Boolean(current)}
        requestedPlan={requestedPlan ?? null}
        checkoutResult={checkout ?? null}
      />
    </div>
  );
}
