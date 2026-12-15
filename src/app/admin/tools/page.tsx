import { Alert } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/badge";
import { requireAdmin } from "@/lib/admin/guard";
import { TOOL_CATEGORIES, TOOLS } from "@/modules/catalog";

export const dynamic = "force-dynamic";

export default async function AdminToolsPage() {
  const context = await requireAdmin();
  if (!context) return null;

  const { data, error } = await context.admin.from("tools").select("slug, name, category, engine, active").limit(200);
  const dbRows = (data ?? []) as Record<string, unknown>[];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Tools</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The shipped registry has {TOOLS.length} tools. The database table mirrors the registry for reporting; the code
          registry is the source of truth for routes.
        </p>
      </div>

      {error ? <Alert variant="warning">Could not load the tools table: {error.message}</Alert> : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {TOOL_CATEGORIES.map((category) => {
          const tools = TOOLS.filter((tool) => tool.category === category.id);
          return (
            <section key={category.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">{category.name}</h2>
                <Badge variant="outline">{tools.length}</Badge>
              </div>
              <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                {tools.map((tool) => (
                  <li key={tool.slug} className="flex items-center justify-between gap-2">
                    <span className="truncate">{tool.name}</span>
                    <span className="text-[10px] uppercase tracking-wide">{tool.engine}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Database rows</h2>
        {dbRows.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No rows in the tools table. Run supabase/seed.sql to copy the registry.</p>
        ) : (
          <ul className="mt-2 grid gap-1 text-sm text-muted-foreground sm:grid-cols-2">
            {dbRows.map((row) => (
              <li key={String(row.slug)} className="flex items-center justify-between gap-2">
                <span className="truncate">{String(row.name ?? row.slug)}</span>
                <Badge variant={row.active === false ? "outline" : "success"}>{row.active === false ? "off" : "on"}</Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
