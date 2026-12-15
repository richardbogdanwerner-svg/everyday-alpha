import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SetupNotice } from "@/components/ui/setup-notice";
import { SignupForm } from "@/features/authentication/auth-forms";
import { getCurrentUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Create account", robots: { index: false, follow: false } };

export default async function SignupPage() {
  const configured = isSupabaseConfigured();
  if (configured) {
    const current = await getCurrentUser();
    if (current) redirect("/dashboard");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Create your account</CardTitle>
        <CardDescription>Save your workspace, use AI tools and manage your plan. Browser tools stay free without an account.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!configured ? (
          <SetupNotice
            description="Sign-up needs a Supabase project. Browser tools and the local workspace work without an account."
            env={["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"]}
          />
        ) : (
          <SignupForm />
        )}
      </CardContent>
    </Card>
  );
}
