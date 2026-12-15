import Stripe from "stripe";
import { getStripePriceId } from "@/lib/env";
import type { PlanId } from "@/config/plans";

let cached: { key: string; client: Stripe } | null = null;

/** Returns a Stripe client, or null when the secret key is not set. */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  if (!cached || cached.key !== key) {
    cached = { key, client: new Stripe(key, { appInfo: { name: "EVERYDAY" } }) };
  }
  return cached.client;
}

export type PaidPlan = "pro" | "business";
export type BillingInterval = "monthly" | "yearly";

export function isPaidPlan(value: unknown): value is PaidPlan {
  return value === "pro" || value === "business";
}

export function isBillingInterval(value: unknown): value is BillingInterval {
  return value === "monthly" || value === "yearly";
}

/** Maps a Stripe price ID back to a plan. Configured price IDs win. */
export function planFromPriceId(priceId: string | null | undefined): PlanId | null {
  if (!priceId) return null;
  for (const plan of ["pro", "business"] as const) {
    for (const interval of ["monthly", "yearly"] as const) {
      if (getStripePriceId(plan, interval) === priceId) return plan;
    }
  }
  return null;
}

/** Reads a unix timestamp field and returns an ISO string or null. */
export function toIsoDate(value: unknown): string | null {
  return typeof value === "number" && Number.isFinite(value) ? new Date(value * 1000).toISOString() : null;
}

/**
 * Stripe moved period end onto subscription items in newer API versions.
 * Read both places so the billing page always has a date when Stripe sends one.
 */
export function readSubscriptionPeriodEnd(subscription: Record<string, unknown>): string | null {
  const direct = toIsoDate(subscription.current_period_end);
  if (direct) return direct;
  const items = subscription.items as { data?: Record<string, unknown>[] } | undefined;
  const first = items?.data?.[0];
  return first ? toIsoDate(first.current_period_end) : null;
}

export function readId(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (typeof value === "object" && value !== null && "id" in value) {
    const id = (value as { id?: unknown }).id;
    return typeof id === "string" ? id : null;
  }
  return null;
}
