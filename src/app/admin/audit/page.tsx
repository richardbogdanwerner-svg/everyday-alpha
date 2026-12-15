import { Alert } from "@/components/ui/primitives";
import { requireAdmin } from "@/lib/admin/guard";

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  const context = await requireAdmin();
  if (!context) return null;

  const { data, error } = await context.admin
    .from("admin_audit_logs")
    .select("id, actor_id, action, target_type, target_id, metadata, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Audit logs</h1>
        <p className="mt-1 text-sm text-muted-foreground">Newest 200 events. This log is append-only for admins.</p>
      </div>

      {error ? <Alert variant="error">Could not load audit logs: {error.message}</Alert> : null}

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[720px] text-left text-sm">
          <caption className="sr-only">Audit log</caption>
          <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th scope="col" className="px-3 py-2">Time</th>
              <th scope="col" className="px-3 py-2">Action</th>
              <th scope="col" className="px-3 py-2">Target</th>
              <th scope="col" className="px-3 py-2">Actor</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((event) => (
              <tr key={String(event.id)} className="border-b border-border last:border-0">
                <td className="whitespace-nowrap px-3 py-2 text-xs text-muted-foreground">
                  {event.created_at ? new Date(String(event.created_at)).toLocaleString() : "—"}
                </td>
                <td className="px-3 py-2 font-mono text-xs">{String(event.action)}</td>
                <td className="px-3 py-2 text-xs">{String(event.target_type ?? "—")} {event.target_id ? `· ${String(event.target_id)}` : ""}</td>
                <td className="px-3 py-2 font-mono text-xs">{event.actor_id ? String(event.actor_id) : "system"}</td>
              </tr>
            ))}
            {!data || data.length === 0 ? (
              <tr><td colSpan={4} className="px-3 py-6 text-center text-sm text-muted-foreground">No audit events yet.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
