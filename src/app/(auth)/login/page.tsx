import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SetupNotice } from "@/components/ui/setup-notice";
import { LoginForm } from "@/features/authentication/auth-forms";
import { getCurrentUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";
import { sanitizeNextPath } from "@/lib/security/redirect";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const configured = isSupabaseConfigured();
  if (configured) {
    const current = await getCurrentUser();
    if (current) redirect(sanitizeNextPath(next));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Welcome back</CardTitle>
        <CardDescription>Sign in to open your workspace, AI assistant and plan.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!configured ? (
          <SetupNotice
            description="Sign-in needs a Supabase project. Browser tools and the local workspace work without an account."
            env={["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"]}
          />
        ) : (
          <LoginForm next={sanitizeNextPath(next)} />
        )}
        {error === "link" ? (
          <p className="text-center text-xs text-destructive">That sign-in link is invalid or has expired. Request a new one.</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
