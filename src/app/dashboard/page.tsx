import { DashboardOverview } from "@/components/dashboard/overview";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  return <DashboardOverview configured={isSupabaseConfigured()} />;
}
