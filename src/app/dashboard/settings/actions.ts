"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";

export type SettingsState = { error?: string; success?: string } | null;

export async function updateProfileAction(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const parsed = z
    .object({ fullName: z.string().trim().max(80, "Name is too long.").optional() })
    .safeParse({ fullName: formData.get("fullName") ?? undefined });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your input." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Accounts are not configured on this deployment." };

  const current = await getCurrentUser();
  if (!current) return { error: "Sign in again to change your settings." };

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.fullName || null, updated_at: new Date().toISOString() })
    .eq("id", current.user.id);

  if (error) return { error: "Could not save your profile. Try again." };

  revalidatePath("/dashboard/settings");
  return { success: "Profile saved." };
}

export async function deleteAccountAction(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  if (formData.get("confirm") !== "DELETE") {
    return { error: "Type DELETE to confirm that you want to delete your account." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Accounts are not configured on this deployment." };

  const current = await getCurrentUser();
  if (!current) return { error: "Sign in again to delete your account." };

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return { error: "Account deletion needs the Supabase service role key on the server. Contact support." };
  }

  // Record the request before deleting the account so the audit trail survives.
  await admin.from("admin_audit_logs").insert({
    actor_id: current.user.id,
    action: "account.self_deleted",
    target_type: "user",
    target_id: current.user.id,
    metadata: { email: current.user.email ?? null },
  });

  const { error } = await admin.auth.admin.deleteUser(current.user.id);
  if (error) return { error: "Could not delete the account. Contact support." };

  await supabase.auth.signOut().catch(() => undefined);
  revalidatePath("/", "layout");
  redirect("/?account=deleted");
}
