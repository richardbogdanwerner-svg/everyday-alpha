import type { Metadata } from "next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SetupNotice } from "@/components/ui/setup-notice";
import { ForgotPasswordForm } from "@/features/authentication/auth-forms";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false, follow: false } };

export default function ForgotPasswordPage() {
  const configured = isSupabaseConfigured();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Reset your password</CardTitle>
        <CardDescription>Enter your email and we will send a link to set a new password.</CardDescription>
      </CardHeader>
      <CardContent>
        {!configured ? (
          <SetupNotice
            description="Password reset needs a Supabase project. Browser tools and the local workspace work without an account."
            env={["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"]}
          />
        ) : (
          <ForgotPasswordForm />
        )}
      </CardContent>
    </Card>
  );
}
