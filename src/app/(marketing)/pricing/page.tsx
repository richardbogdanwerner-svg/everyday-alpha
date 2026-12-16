import type { Metadata } from "next";
import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getPlans, formatPrice } from "@/lib/subscriptions/plans";
import { isStripeConfigured } from "@/lib/env";
import { Alert } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Pricing — Free, Pro, Business and Enterprise",
  description:
    "Compare EVERYDAY plans. Start free with all browser tools. Pro adds more AI credits, batch processing and storage. Business adds team features and API access.",
  alternates: { canonical: "/pricing" },
  openGraph: { title: "Pricing · EVERYDAY", description: "Simple plans for everyday tools and AI credits.", url: "/pricing" },
};

export const dynamic = "force-dynamic";

function limitText(value: number, unit: string): string {
  if (value < 0) return "Unlimited";
  return `${value.toLocaleString()} ${unit}`;
}

export default async function PricingPage() {
  const plans = await getPlans();
  const billingReady = isStripeConfigured();

  const comparison: { label: string; planned?: boolean; render: (limits: (typeof plans)[number]["limits"]) => string }[] = [
    { label: "AI credits per month", render: (l) => limitText(l.aiCreditsPerMonth, "credits") },
    { label: "Maximum upload size", render: (l) => (l.maxUploadMb >= 1024 ? `${l.maxUploadMb / 1024} GB` : `${l.maxUploadMb} MB`) },
    { label: "Batch size", planned: true, render: (l) => limitText(l.batchSize, "files") },
    { label: "Workflow runs per month", planned: true, render: (l) => limitText(l.workflowRunsPerMonth, "runs") },
    { label: "Cloud storage", planned: true, render: (l) => (l.storageMb >= 1024 ? `${(l.storageMb / 1024).toLocaleString()} GB` : `${l.storageMb} MB`) },
    { label: "Team members", planned: true, render: (l) => limitText(l.teamMembers, "people") },
    { label: "AI tool runs", render: (l) => (l.unlimitedAiToolRuns ? "Unlimited" : "Counts against credits") },
    { label: "API access", planned: true, render: (l) => (l.apiAccess ? "Included" : "—") },
    { label: "No advertisements", render: (l) => (l.removeAds ? "Included" : "—") },
  ];

  return (
    <div className="site-container py-10 sm:py-14">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Pricing</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Start free. <span className="text-gradient">Upgrade when you need more.</span>
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          Every plan includes all browser tools, including the premium tools during the alpha. Paid plans add AI credits,
          higher limits and team features. Prices are managed in the admin system and can change without a redeploy.
        </p>
      </div>

      {!billingReady ? (
        <div className="mx-auto mt-6 max-w-2xl">
          <Alert variant="info" title="Online payments are not connected on this deployment">
            You can browse plans and create a free account. Paid checkout works after Stripe keys and webhook secrets are
            configured on the server. See the docs for setup.
          </Alert>
        </div>
      ) : null}

      {/* Plan cards */}
      <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`shine-card card-lift flex flex-col rounded-2xl border p-5 backdrop-blur-xl ${
              plan.popular
                ? "border-transparent bg-[linear-gradient(color-mix(in_oklab,var(--card)_88%,transparent),color-mix(in_oklab,var(--card)_88%,transparent))_padding-box,linear-gradient(135deg,#8b5cf6,#ec4899,#06b6d4)_border-box] shadow-[0_24px_60px_-28px_rgba(139,92,246,0.85)]"
                : "border-border/80 bg-card/75"
            }`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">{plan.name}</h2>
              {plan.popular ? <Badge>Most popular</Badge> : null}
            </div>
                          <p className={`mt-3 text-3xl font-bold tracking-tight ${plan.popular ? "text-gradient" : ""}`}>
              {plan.contactSales ? "Custom" : formatPrice(plan.priceMonthlyUsd)}
              {!plan.contactSales ? <span className="text-sm font-normal text-muted-foreground"> / month</span> : null}
            </p>
            {!plan.contactSales && plan.priceYearlyUsd !== null && plan.priceYearlyUsd > 0 ? (
              <p className="mt-1 text-xs text-muted-foreground">or {formatPrice(plan.priceYearlyUsd)} per year (2 months free)</p>
            ) : (
              <p className="mt-1 text-xs text-muted-foreground">{plan.contactSales ? "Tailored to your organization" : "Free forever"}</p>
            )}
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{plan.description}</p>
            <p className="mt-4 text-sm font-medium text-foreground">
              {limitText(plan.limits.aiCreditsPerMonth, "AI credits / month")}
            </p>
            <ul className="mt-4 flex-1 space-y-2">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5">
              {plan.id === "free" ? (
                <ButtonLink href="/signup" variant="outline" className="w-full">Create free account</ButtonLink>
              ) : plan.contactSales ? (
                <ButtonLink href={`mailto:${siteConfig.supportEmail}?subject=EVERYDAY%20Enterprise%20inquiry`} variant="outline" className="w-full">
                  Contact sales
                </ButtonLink>
              ) : (
                <ButtonLink href={`/dashboard/billing?plan=${plan.id}`} variant={plan.popular ? "default" : "outline"} className="w-full">
                  Choose {plan.name}
                </ButtonLink>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-6 max-w-2xl">
        <Alert variant="info" title="Some listed limits are for features in development">
          The server AI routes run on this deployment only when the site owner adds an AI key and a database. The
          offline desktop and phone apps do not reach that server. Batch processing, workflow runs, team members and API
          access are not built yet. The table marks them as planned.
        </Alert>
      </div>

      {/* Comparison */}
      <div className="mt-12 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <caption className="sr-only">Plan feature comparison</caption>
          <thead>
            <tr className="border-b border-border">
              <th scope="col" className="py-3 pr-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Feature</th>
              {plans.map((plan) => (
                <th key={plan.id} scope="col" className="px-4 py-3 text-sm font-semibold">{plan.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparison.map((row) => (
              <tr key={row.label} className="border-b border-border">
                <th scope="row" className="py-3 pr-4 font-medium text-muted-foreground">
                  {row.label}
                  {row.planned ? <span className="ml-1.5 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Planned</span> : null}
                </th>
                {plans.map((plan) => {
                  const value = row.render(plan.limits);
                  return (
                    <td key={plan.id} className={`px-4 py-3 ${plan.popular ? "bg-accent/40" : ""}`}>
                      {value === "—" ? (
                        <Minus aria-label="Not included" className="size-4 text-muted-foreground" />
                      ) : value === "Included" || value === "Unlimited" ? (
                        <span className="inline-flex items-center gap-1.5 text-success"><Check aria-hidden="true" className="size-4" />{value}</span>
                      ) : (
                        <span className="tabular-nums">{value}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mx-auto mt-12 max-w-2xl rounded-xl border border-border bg-card p-5 text-sm leading-relaxed text-muted-foreground">
        <h2 className="text-base font-semibold text-foreground">How AI credits work</h2>
        <p className="mt-2">
          Each AI request uses credits based on the number of tokens processed. A short request uses 1 credit. Long
          inputs or long answers can use more, and the exact cost is always shown after each run. Credits reset each
          billing month. Browser tools never use credits.
        </p>
        <p className="mt-2">
          Browser tools never use credits. AI tools use one credit per request at least. Unlimited plan runs still
          spend credits, so your balance and the exact cost are always shown before and after a run.
        </p>
        <p className="mt-2">
          Questions about a plan? <Link href="/contact" className="text-primary underline">Contact us</Link> or read the{" "}
          <Link href="/docs" className="text-primary underline">documentation</Link>.
        </p>
      </div>
    </div>
  );
}
