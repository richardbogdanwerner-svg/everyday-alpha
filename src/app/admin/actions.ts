"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/guard";

function back(path: string, message: string, ok = true): never {
  redirect(`${path}?${ok ? "ok" : "error"}=${encodeURIComponent(message)}`);
}

const userSchema = z.object({
  userId: z.string().uuid("Invalid user id."),
  role: z.enum(["user", "admin"]),
  credits: z.coerce.number().int().min(0).max(1_000_000),
});

export async function updateUserFormAction(formData: FormData): Promise<void> {
  const context = await requireAdmin();
  if (!context) back("/admin/users", "Admin is not configured.", false);

  const parsed = userSchema.safeParse({
    userId: formData.get("userId"),
    role: formData.get("role"),
    credits: formData.get("credits"),
  });
  if (!parsed.success) back("/admin/users", parsed.error.issues[0]?.message ?? "Check the values.", false);

  const { error } = await context.admin
    .from("profiles")
    .update({ role: parsed.data.role, ai_credits: parsed.data.credits, updated_at: new Date().toISOString() })
    .eq("id", parsed.data.userId);
  if (error) back("/admin/users", "Could not update the user.", false);

  await context.admin.from("admin_audit_logs").insert({
    actor_id: context.current.user.id,
    action: "admin.user_updated",
    target_type: "user",
    target_id: parsed.data.userId,
    metadata: { role: parsed.data.role, ai_credits: parsed.data.credits },
  });

  revalidatePath("/admin/users");
  back("/admin/users", "User updated.");
}

const planSchema = z.object({
  planId: z.enum(["free", "pro", "business", "enterprise"]),
  name: z.string().trim().min(1, "Plan name is required.").max(40),
  description: z.string().trim().max(240).optional(),
  priceMonthly: z.union([z.literal(""), z.coerce.number().min(0).max(100_000)]),
  priceYearly: z.union([z.literal(""), z.coerce.number().min(0).max(1_000_000)]),
  aiCredits: z.coerce.number().int().min(0).max(10_000_000),
  active: z.coerce.boolean().optional(),
});

export async function updatePlanFormAction(formData: FormData): Promise<void> {
  const context = await requireAdmin();
  if (!context) back("/admin/plans", "Admin is not configured.", false);

  const parsed = planSchema.safeParse({
    planId: formData.get("planId"),
    name: formData.get("name"),
    description: formData.get("description") ?? undefined,
    priceMonthly: formData.get("priceMonthly") ?? "",
    priceYearly: formData.get("priceYearly") ?? "",
    aiCredits: formData.get("aiCredits"),
    active: formData.get("active") === "on",
  });
  if (!parsed.success) back("/admin/plans", parsed.error.issues[0]?.message ?? "Check the values.", false);

  const { data: existing } = await context.admin
    .from("plans")
    .select("limits, features")
    .eq("id", parsed.data.planId)
    .maybeSingle();

  const limits = {
    ...((existing?.limits as Record<string, unknown> | null) ?? {}),
    aiCreditsPerMonth: parsed.data.aiCredits,
  };

  const { error } = await context.admin.from("plans").upsert(
    {
      id: parsed.data.planId,
      name: parsed.data.name,
      description: parsed.data.description || null,
      price_monthly_usd: parsed.data.priceMonthly === "" ? null : parsed.data.priceMonthly,
      price_yearly_usd: parsed.data.priceYearly === "" ? null : parsed.data.priceYearly,
      contact_sales: parsed.data.planId === "enterprise",
      limits,
      features: (existing?.features as string[] | null) ?? [],
      active: parsed.data.active ?? true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );
  if (error) back("/admin/plans", "Could not save the plan.", false);

  await context.admin.from("admin_audit_logs").insert({
    actor_id: context.current.user.id,
    action: "admin.plan_updated",
    target_type: "plan",
    target_id: parsed.data.planId,
    metadata: { name: parsed.data.name, price_monthly: parsed.data.priceMonthly, ai_credits: parsed.data.aiCredits },
  });

  revalidatePath("/admin/plans");
  revalidatePath("/pricing");
  back("/admin/plans", "Plan saved.");
}
