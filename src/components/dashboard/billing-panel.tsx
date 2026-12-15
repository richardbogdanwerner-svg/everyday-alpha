"use client";

import * as React from "react";
import Link from "next/link";
import { Check, CreditCard, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/primitives";
import { formatPrice } from "@/lib/subscriptions/format";
import { siteConfig } from "@/config/site";
import type { PlanId } from "@/config/plans";

interface BillingPlan {
  id: PlanId;
  name: string;
  priceMonthlyUsd: number | null;
  priceYearlyUsd: number | null;
  contactSales: boolean;
  features: string[];
}

type Interval = "monthly" | "yearly";

export function BillingPanel({
  plans,
  currentPlan,
  subscriptionStatus,
  currentPeriodEnd,
  cancelAtPeriodEnd,
  credits,
  hasCustomer,
  paymentsConfigured,
  signedIn,
  requestedPlan,
  checkoutResult,
}: {
  plans: BillingPlan[];
  currentPlan: PlanId;
  subscriptionStatus: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  credits: number;
  hasCustomer: boolean;
  paymentsConfigured: boolean;
  signedIn: boolean;
  requestedPlan: string | null;
  checkoutResult: string | null;
}) {
  const [interval, setInterval] = React.useState<Interval>("monthly");
  const [busy, setBusy] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const requested = plans.find((plan) => plan.id === requestedPlan && !plan.contactSales && plan.id !== "free");

  async function startCheckout(planId: PlanId) {
    setBusy(planId);
    setError(null);
    try {
      const response = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId, interval }),
      });
      const data = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setError(data.error ?? "Could not start checkout. Try again.");
        return;
      }
      window.location.assign(data.url);
    } catch {
      setError("Could not reach the payment service. Check your connection and try again.");
    } finally {
      setBusy(null);
    }
  }

  async function openPortal() {
    setBusy("portal");
    setError(null);
    try {
      const response = await fetch("/api/billing/portal", { method: "POST" });
      const data = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setError(data.error ?? "Could not open the billing portal.");
        return;
      }
      window.location.assign(data.url);
    } catch {
      setError("Could not reach the payment service. Check your connection and try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-5">
      {!paymentsConfigured ? (
        <Alert variant="info" title="Online payments are not connected">
          Paid plans cannot be bought on this deployment yet. Add Stripe keys and price IDs on the server, then reload this
          page. See the <Link href="/docs#billing" className="underline">billing setup</Link>.
        </Alert>
      ) : null}

      {!signedIn ? (
        <Alert variant="info" title="Sign in to manage your plan">
          <Link href="/login?next=/dashboard/billing" className="underline">Sign in</Link> or create an account to subscribe.
        </Alert>
      ) : null}

      {checkoutResult === "success" ? (
        <Alert variant="success" title="Payment received">
          Your plan updates when Stripe confirms the subscription. This usually takes a few seconds. Reload the page if the
          plan has not changed.
        </Alert>
      ) : null}
      {checkoutResult === "cancelled" ? (
        <Alert variant="warning" title="Checkout cancelled">No payment was taken. You can try again at any time.</Alert>
      ) : null}

      {requested ? (
        <Alert variant="info" title={`You selected ${requested.name}`}>
          Press “Choose {requested.name}” below to continue to secure checkout.
        </Alert>
      ) : null}

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">Current plan</p>
            <p className="mt-1 flex items-center gap-2 text-xl font-semibold capitalize">
              {currentPlan}
              <Badge variant={subscriptionStatus === "active" || subscriptionStatus === "trialing" ? "success" : "outline"}>
                {subscriptionStatus ?? "no subscription"}
              </Badge>
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">AI credits</p>
            <p className="mt-1 text-xl font-semibold tabular-nums">{credits}</p>
          </div>
        </div>
        {currentPeriodEnd ? (
          <p className="mt-3 text-sm text-muted-foreground">
            {cancelAtPeriodEnd ? "Access ends" : "Renews"} on {new Date(currentPeriodEnd).toLocaleDateString()}.
          </p>
        ) : null}
        {hasCustomer && paymentsConfigured ? (
          <Button variant="outline" className="mt-4" onClick={() => void openPortal()} disabled={busy !== null}>
            <CreditCard aria-hidden="true" /> {busy === "portal" ? "Opening…" : "Manage payment methods and invoices"}
            <ExternalLink aria-hidden="true" className="size-3.5" />
          </Button>
        ) : null}
      </section>

      <div className="flex items-center gap-2" role="group" aria-label="Billing interval">
        <Button variant={interval === "monthly" ? "default" : "outline"} size="sm" onClick={() => setInterval("monthly")}>
          Monthly
        </Button>
        <Button variant={interval === "yearly" ? "default" : "outline"} size="sm" onClick={() => setInterval("yearly")}>
          Yearly (2 months free)
        </Button>
      </div>

      {error ? <Alert variant="error">{error}</Alert> : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan) => {
          const price = interval === "monthly" ? plan.priceMonthlyUsd : plan.priceYearlyUsd;
          const isCurrent = plan.id === currentPlan;
          return (
            <section key={plan.id} className={`flex flex-col rounded-xl border p-5 ${isCurrent ? "border-primary bg-card" : "border-border bg-card"}`}>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">{plan.name}</h2>
                {isCurrent ? <Badge>Current</Badge> : null}
              </div>
              <p className="mt-3 text-2xl font-semibold">
                {plan.contactSales ? "Custom" : formatPrice(price)}
                {!plan.contactSales ? <span className="text-sm font-normal text-muted-foreground"> / {interval === "monthly" ? "month" : "year"}</span> : null}
              </p>
              <ul className="mt-3 flex-1 space-y-1.5">
                {plan.features.slice(0, 4).map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-success" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4">
                {plan.id === "free" ? (
                  <Button variant="outline" className="w-full" disabled>{isCurrent ? "Current plan" : "Included by default"}</Button>
                ) : plan.contactSales ? (
                  <Button variant="outline" className="w-full" onClick={() => window.location.assign(`mailto:${siteConfig.supportEmail}?subject=EVERYDAY%20Enterprise%20inquiry`)}>
                    Contact sales
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    variant={plan.id === "pro" ? "default" : "outline"}
                    disabled={!paymentsConfigured || !signedIn || isCurrent || busy !== null}
                    onClick={() => void startCheckout(plan.id)}
                  >
                    {isCurrent ? "Current plan" : busy === plan.id ? "Opening…" : `Choose ${plan.name}`}
                  </Button>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Prices are shown in US dollars. Your bank may add a currency conversion fee. Cancel any time from the billing
        portal. AI credits reset each billing month and have no cash value.
      </p>
    </div>
  );
}
