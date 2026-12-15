import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/shell";
import { getCurrentUser, getSubscriptionForUser, isAdminUser } from "@/lib/auth/session";
import { getEffectivePlan, getPlan, getPlanLimits } from "@/lib/subscriptions/entitlements";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · EVERYDAY" },
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();
  const current = configured ? await getCurrentUser() : null;

  if (configured && !current) {
    redirect("/login?next=/dashboard");
  }

  const subscription = current ? await getSubscriptionForUser(current.user.id) : null;
  const plan = getEffectivePlan(subscription);
  const planDefinition = getPlan(plan);

  return (
    <DashboardShell
      configured={configured}
      isAdmin={isAdminUser(current)}
      user={{
        email: current?.user.email ?? null,
        name: current?.profile?.full_name ?? null,
      }}
      plan={{
        id: plan,
        name: planDefinition.name,
        credits: current?.profile?.ai_credits ?? 0,
        aiCreditsPerMonth: getPlanLimits(plan).aiCreditsPerMonth,
      }}
    >
      {children}
    </DashboardShell>
  );
}
