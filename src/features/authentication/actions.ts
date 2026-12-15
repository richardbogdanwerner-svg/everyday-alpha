"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/env";
import { sanitizeNextPath } from "@/lib/security/redirect";
import { MemoryRateLimiter, getClientIp } from "@/lib/security/rate-limit";

export type AuthState = { error?: string; success?: string } | null;

const authLimiter = new MemoryRateLimiter({ limit: 20, windowMs: 60_000 });

const NOT_CONFIGURED =
  "Accounts are not configured on this deployment yet. The site owner needs to set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY. You can still use every browser tool without an account.";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Email address is too long.")
  .email("Enter a valid email address.");

function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Check your input and try again.";
}

async function checkRateLimit(scope: string): Promise<boolean> {
  const headerList = await headers();
  const ip = getClientIp(headerList);
  return authLimiter.check(`${scope}:${ip}`).allowed;
}

export async function signInAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!(await checkRateLimit("signin"))) {
    return { error: "Too many attempts. Wait a minute and try again." };
  }
  const parsed = z
    .object({
      email: emailSchema,
      password: z.string().min(1, "Enter your password.").max(128, "Password is too long."),
    })
    .safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: NOT_CONFIGURED };

  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Email or password is incorrect." };

  revalidatePath("/", "layout");
  redirect(sanitizeNextPath(formData.get("next")));
}

export async function signUpAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!(await checkRateLimit("signup"))) {
    return { error: "Too many attempts. Wait a minute and try again." };
  }
  const parsed = z
    .object({
      fullName: z
        .string()
        .trim()
        .max(80, "Name is too long.")
        .optional()
        .transform((v) => (v && v.length >= 2 ? v : undefined)),
      email: emailSchema,
      password: z
        .string()
        .min(8, "Password must be at least 8 characters.")
        .max(128, "Password is too long."),
    })
    .safeParse({
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      password: formData.get("password"),
    });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: NOT_CONFIGURED };

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${getSiteUrl()}/auth/callback?next=/dashboard`,
      data: parsed.data.fullName ? { full_name: parsed.data.fullName } : undefined,
    },
  });

  if (error) {
    return {
      error:
        "We could not create the account. The email may already be registered. Try signing in or resetting your password.",
    };
  }

  if (data.session) {
    revalidatePath("/", "layout");
    redirect("/dashboard");
  }

  return {
    success: `We sent a verification link to ${parsed.data.email}. Open the link in your email to finish creating your account.`,
  };
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut().catch(() => undefined);
  }
  revalidatePath("/", "layout");
  redirect("/");
}

export async function requestPasswordResetAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!(await checkRateLimit("reset"))) {
    return { error: "Too many attempts. Wait a minute and try again." };
  }
  const parsed = z.object({ email: emailSchema }).safeParse({ email: formData.get("email") });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: NOT_CONFIGURED };

  await supabase.auth
    .resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${getSiteUrl()}/auth/callback?next=/reset-password`,
    })
    .catch(() => undefined);

  // Always return the same message so the form cannot be used to discover accounts.
  return {
    success: "If an account exists for that email, a password reset link is on its way. Check your spam folder too.",
  };
}

export async function updatePasswordAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!(await checkRateLimit("update-password"))) {
    return { error: "Too many attempts. Wait a minute and try again." };
  }
  const parsed = z
    .object({
      password: z.string().min(8, "Password must be at least 8 characters.").max(128, "Password is too long."),
      confirm: z.string(),
    })
    .refine((data) => data.password === data.confirm, { message: "The passwords do not match.", path: ["confirm"] })
    .safeParse({ password: formData.get("password"), confirm: formData.get("confirm") });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: NOT_CONFIGURED };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Your reset link has expired. Request a new one." };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: "Could not update the password. The new password may be too weak or reused." };

  revalidatePath("/", "layout");
  redirect("/dashboard?password=updated");
}
