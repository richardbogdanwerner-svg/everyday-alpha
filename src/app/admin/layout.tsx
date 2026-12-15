import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";
import { AdminNav } from "@/components/admin/nav";
import { SetupNotice } from "@/components/ui/setup-notice";
import { requireAdmin } from "@/lib/admin/guard";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · EVERYDAY Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <h1 className="flex items-center gap-2 text-xl font-semibold"><Shield aria-hidden="true" className="size-5" /> Admin area</h1>
        <div className="mt-4">
          <SetupNotice
            title="Admin needs a database"
            description="The admin area reads users, plans and audit logs from Supabase. Add the Supabase keys and service role key, then sign in with an admin email."
            env={["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY", "ADMIN_EMAILS"]}
          />
        </div>
        <Link href="/" className="mt-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to site
        </Link>
      </div>
    );
  }

  await requireAdmin();

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Shield aria-hidden="true" className="size-4 text-primary" /> EVERYDAY admin
          </div>
          <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">Back to dashboard</Link>
        </div>
      </header>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        <AdminNav />
        <main id="main" className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
