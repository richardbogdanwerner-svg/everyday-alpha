import { Alert } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/badge";
import { requireAdmin } from "@/lib/admin/guard";

export const dynamic = "force-dynamic";

export default async function AdminSubscriptionsPage() {
  const context = await requireAdmin();
  if (!context) return null;

  const { data, error } = await context.admin
    .from("subscriptions")
    .select("user_id, plan, status, current_period_end, cancel_at_period_end, stripe_customer_id, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  const { data: payments } = await context.admin
    .from("payment_records")
    .select("provider_payment_id, amount_cents, currency, status, description, created_at")
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Subscriptions</h1>
        <p className="mt-1 text-sm text-muted-foreground">Subscription state comes from Stripe webhooks. The frontend cannot change it.</p>
      </div>

      {error ? <Alert variant="error">Could not load subscriptions: {error.message}</Alert> : null}

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[720px] text-left text-sm">
          <caption className="sr-only">Subscriptions</caption>
          <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th scope="col" className="px-3 py-2">User</th>
              <th scope="col" className="px-3 py-2">Plan</th>
              <th scope="col" className="px-3 py-2">Status</th>
              <th scope="col" className="px-3 py-2">Period end</th>
              <th scope="col" className="px-3 py-2">Stripe customer</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((row) => (
              <tr key={String(row.user_id)} className="border-b border-border last:border-0">
                <td className="px-3 py-2 font-mono text-xs">{String(row.user_id)}</td>
                <td className="px-3 py-2 capitalize">{String(row.plan)}</td>
                <td className="px-3 py-2">
                  <Badge variant={row.status === "active" || row.status === "trialing" ? "success" : "outline"}>{String(row.status)}</Badge>
                </td>
                <td className="px-3 py-2 text-xs text-muted-foreground">
                  {row.current_period_end ? new Date(String(row.current_period_end)).toLocaleDateString() : "—"}
                  {row.cancel_at_period_end ? " · cancels" : ""}
                </td>
                <td className="px-3 py-2 font-mono text-xs">{row.stripe_customer_id ? String(row.stripe_customer_id) : "—"}</td>
              </tr>
            ))}
            {!data || data.length === 0 ? (
              <tr><td colSpan={5} className="px-3 py-6 text-center text-sm text-muted-foreground">No subscriptions yet.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Recent payments</h2>
        {!payments || payments.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No payment records yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border text-sm">
            {payments.map((payment) => (
              <li key={String(payment.provider_payment_id)} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="font-mono text-xs">{String(payment.provider_payment_id)}</span>
                <span>{((Number(payment.amount_cents ?? 0)) / 100).toFixed(2)} {String(payment.currency ?? "usd").toUpperCase()}</span>
                <Badge variant={payment.status === "paid" ? "success" : "destructive"}>{String(payment.status)}</Badge>
                <span className="text-xs text-muted-foreground">{payment.created_at ? new Date(String(payment.created_at)).toLocaleDateString() : ""}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
