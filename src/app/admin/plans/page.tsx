import { Alert } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { PLAN_CATALOG, PLAN_ORDER } from "@/config/plans";
import { requireAdmin } from "@/lib/admin/guard";
import { updatePlanFormAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export default async function AdminPlansPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const context = await requireAdmin();
  if (!context) return null;

  const { data, error: queryError } = await context.admin.from("plans").select("*");
  const rows = (data ?? []) as Record<string, unknown>[];

  const plans = PLAN_ORDER.map((id) => {
    const row = rows.find((item) => item.id === id);
    const fallback = PLAN_CATALOG[id];
    const limits = (row?.limits as Record<string, unknown> | undefined) ?? {};
    return {
      id,
      name: typeof row?.name === "string" ? row.name : fallback.name,
      description: typeof row?.description === "string" ? row.description : fallback.description,
      priceMonthly: typeof row?.price_monthly_usd === "number" ? row.price_monthly_usd : fallback.priceMonthlyUsd,
      priceYearly: typeof row?.price_yearly_usd === "number" ? row.price_yearly_usd : fallback.priceYearlyUsd,
      aiCredits: typeof limits.aiCreditsPerMonth === "number" ? limits.aiCreditsPerMonth : fallback.limits.aiCreditsPerMonth,
      active: row?.active !== false,
    };
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Plans</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Prices and AI credits are read by the pricing page from the database. Leave a price empty for “contact sales”.
        </p>
      </div>

      {ok ? <Alert variant="success">{ok}</Alert> : null}
      {error ? <Alert variant="error">{error}</Alert> : null}
      {queryError ? <Alert variant="error">Could not load plans: {queryError.message}</Alert> : null}

      <div className="grid gap-4 xl:grid-cols-2">
        {plans.map((plan) => (
          <form key={plan.id} action={updatePlanFormAction} className="space-y-3 rounded-xl border border-border bg-card p-5">
            <input type="hidden" name="planId" value={plan.id} />
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold capitalize">{plan.id}</h2>
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input type="checkbox" name="active" defaultChecked={plan.active} /> Active
              </label>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`name-${plan.id}`}>Name</Label>
              <Input id={`name-${plan.id}`} name="name" defaultValue={plan.name} maxLength={40} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`description-${plan.id}`}>Description</Label>
              <Textarea id={`description-${plan.id}`} name="description" defaultValue={plan.description} maxLength={240} className="min-h-16" />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor={`monthly-${plan.id}`}>Monthly (USD)</Label>
                <Input id={`monthly-${plan.id}`} name="priceMonthly" type="number" min={0} step="0.01" defaultValue={plan.priceMonthly ?? ""} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`yearly-${plan.id}`}>Yearly (USD)</Label>
                <Input id={`yearly-${plan.id}`} name="priceYearly" type="number" min={0} step="0.01" defaultValue={plan.priceYearly ?? ""} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`credits-${plan.id}`}>AI credits</Label>
                <Input id={`credits-${plan.id}`} name="aiCredits" type="number" min={0} defaultValue={plan.aiCredits} required />
              </div>
            </div>
            <Button type="submit" size="sm">Save {plan.name}</Button>
          </form>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        Stripe price IDs are set with environment variables. Changing a price here does not change the amount Stripe charges
        until you create matching Stripe prices.
      </p>
    </div>
  );
}
