import { Alert } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { requireAdmin } from "@/lib/admin/guard";
import { updateUserFormAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const context = await requireAdmin();
  if (!context) return null;

  const { data: profiles, error: queryError } = await context.admin
    .from("profiles")
    .select("id, email, full_name, role, plan, ai_credits, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
        <p className="mt-1 text-sm text-muted-foreground">Change roles and AI credits. Showing the newest 100 accounts.</p>
      </div>

      {ok ? <Alert variant="success">{ok}</Alert> : null}
      {error ? <Alert variant="error">{error}</Alert> : null}
      {queryError ? <Alert variant="error">Could not load users: {queryError.message}</Alert> : null}

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[760px] text-left text-sm">
          <caption className="sr-only">User accounts</caption>
          <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th scope="col" className="px-3 py-2">User</th>
              <th scope="col" className="px-3 py-2">Plan</th>
              <th scope="col" colSpan={3} className="px-3 py-2">Credits, role and save</th>
            </tr>
          </thead>
          <tbody>
            {(profiles ?? []).map((profile) => (
              <tr key={String(profile.id)} className="border-b border-border last:border-0">
                <td className="max-w-[240px] px-3 py-2">
                  <p className="truncate font-medium">{String(profile.email ?? "—")}</p>
                  <p className="truncate text-xs text-muted-foreground">{String(profile.full_name ?? "No name")} · {String(profile.id)}</p>
                </td>
                <td className="px-3 py-2 capitalize">{String(profile.plan ?? "free")}</td>
                <td className="px-3 py-2" colSpan={3}>
                  <form action={updateUserFormAction} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="userId" value={String(profile.id)} />
                    <Input name="credits" type="number" min={0} defaultValue={Number(profile.ai_credits ?? 0)} className="w-24" aria-label="AI credits" />
                    <Select name="role" defaultValue={String(profile.role ?? "user")} className="w-28" aria-label="Role">
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </Select>
                    <Button type="submit" size="sm" variant="outline">Save</Button>
                  </form>
                </td>
              </tr>
            ))}
            {!profiles || profiles.length === 0 ? (
              <tr><td colSpan={5} className="px-3 py-6 text-center text-sm text-muted-foreground">No users yet.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
