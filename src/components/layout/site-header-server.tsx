import { getCurrentUser } from "@/lib/auth/session";
import { HeaderClient } from "./site-header";

export async function SiteHeader() {
  const current = await getCurrentUser();
  const user = current
    ? { email: current.user.email ?? "", name: current.profile?.full_name ?? null }
    : null;
  return <HeaderClient user={user} />;
}
