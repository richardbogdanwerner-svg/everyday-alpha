import type { Metadata } from "next";
import { SettingsPanel } from "@/components/dashboard/settings-panel";
import { getCurrentUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const configured = isSupabaseConfigured();
  const current = configured ? await getCurrentUser() : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Your account, workspace data and privacy controls.</p>
      </div>
      <SettingsPanel
        configured={configured}
        email={current?.user.email ?? null}
        fullName={current?.profile?.full_name ?? null}
        memberSince={current?.profile?.created_at ?? null}
      />
    </div>
  );
}
