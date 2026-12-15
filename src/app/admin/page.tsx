import Link from "next/link";
import { Activity, CreditCard, Sparkles, Users } from "lucide-react";
import { requireAdmin } from "@/lib/admin/guard";

export const dynamic = "force-dynamic";

async function countRows(admin: NonNullable<Awaited<ReturnType<typeof requireAdmin>>>["admin"], table: string) {
  const { count } = await admin.from(table).select("id", { count: "exact", head: true });
  return count ?? 0;
}

export default async function AdminOverviewPage() {
  const context = await requireAdmin();
  if (!context) return null;

  const [users, subscriptions, creditsUsed, auditEvents] = await Promise.all([
    countRows(context.admin, "profiles"),
    countRows(context.admin, "subscriptions"),
    countRows(context.admin, "usage_records"),
    countRows(context.admin, "admin_audit_logs"),
  ]);

  const { data: recentAudit } = await context.admin
    .from("admin_audit_logs")
    .select("id, action, target_type, target_id, created_at")
    .order("created_at", { ascending: false })
    .limit(8);

  const stats = [
    { label: "Users", value: users, icon: Users, href: "/admin/users" },
    { label: "Subscriptions", value: subscriptions, icon: CreditCard, href: "/admin/subscriptions" },
    { label: "AI usage records", value: creditsUsed, icon: Sparkles, href: "/admin/subscriptions" },
    { label: "Audit events", value: auditEvents, icon: Activity, href: "/admin/audit" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Admin overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">Signed in as {context.current.user.email}. All admin actions are audited.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="rounded-xl border border-border bg-card p-4 hover:bg-muted/40">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <stat.icon aria-hidden="true" className="size-4 text-muted-foreground" />
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{stat.value}</p>
          </Link>
        ))}
      </div>

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Recent audit events</h2>
          <Link href="/admin/audit" className="text-xs text-primary hover:underline">View all</Link>
        </div>
        {!recentAudit || recentAudit.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No admin actions yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {recentAudit.map((event) => (
              <li key={String(event.id)} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span className="font-mono text-xs">{String(event.action)}</span>
                <span className="text-xs text-muted-foreground">
                  {event.created_at ? new Date(String(event.created_at)).toLocaleString() : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
