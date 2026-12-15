# Architecture

## Overview

EVERYDAY is a Next.js App Router application with four layers:

1. **Pure tool logic** in `src/modules/*`. Functions take plain values and return plain results. They do not import React or network code, so they are easy to test.
2. **Registry** in `src/modules/catalog.ts`. It is the single source for routes, sitemap, search index, related tools and SEO text.
3. **UI** in `src/app` and `src/components`. Tool panels load on demand with `next/dynamic`.
4. **Server** in `src/app/api`, server actions and `src/lib/*`. Auth, credits, billing and admin checks happen here.

## Data flow

- **Browser tools**: file → validation (`src/lib/security/uploads.ts`) → pure logic → download or copy. No upload.
- **AI tools**: panel → `POST /api/ai/tool` → session check → rate limit → plan check → OpenAI → `consume_ai_credits` RPC → JSON with token and credit usage.
- **Assistant**: panel → `POST /api/ai/chat` → same checks → streamed OpenAI text; credits are deducted after the stream ends.
- **Billing**: browser → `/api/billing/checkout` or `/portal` → Stripe session URL. Stripe → `/api/stripe/webhook` → signature check → `payment_events` idempotency insert → subscription and payment tables → profile plan.
- **Admin**: `/admin/*` layout calls `requireAdmin()`. Queries use the service role client after the role check.

## Entitlements

`src/lib/subscriptions/entitlements.ts` is the only place that decides what a plan allows. `getEffectivePlan()` returns `free` unless the subscription status is `active` or `trialing` and the period has not ended. Prices and limits come from the `plans` table through `getPlans()`, with the static `PLAN_CATALOG` as fallback.

## Database

One migration (`supabase/migrations/0001_init.sql`) creates 22 tables, indexes, updated-at triggers, a profile trigger on `auth.users`, the `is_admin()` helper, the `consume_ai_credits()` function and row-level security policies.

RLS rules:

- Users read and change only their own rows.
- `profiles` updates cannot change the `role` column from the user client.
- Subscription and payment writes come only from the service role (Stripe webhook).
- Admin reads use `is_admin()`, a `security definer` function.
- `consume_ai_credits` is callable only by `service_role`.

## Workspace

The workspace lives in `localStorage` under `everyday.workspace.v1`. The store validates parsed data before use. Cloud sync is not implemented; the database tables exist for a later milestone.

## Decisions and trade-offs

- **No SDK for OpenAI**: a direct `fetch` keeps the dependency surface small and works with compatible gateways.
- **In-memory rate limits**: simple and dependency-free, but per instance. Replace with Redis before running many instances.
- **Static plan fallback**: the site renders without a database; the database wins when present.
- **Streamed credits after the stream**: token usage is only known at the end. A user cannot start a request without credits, and the RPC refuses to go below zero.
- **No fake third-party states**: every optional service reports "setup needed" and names the missing variables.
