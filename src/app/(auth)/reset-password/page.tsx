import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SetupNotice } from "@/components/ui/setup-notice";
import { ResetPasswordForm } from "@/features/authentication/auth-forms";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false, follow: false } };

export default function ResetPasswordPage() {
  const configured = isSupabaseConfigured();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Choose a new password</CardTitle>
        <CardDescription>Set a new password for your account.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!configured ? (
          <SetupNotice
            description="Password reset needs a Supabase project. Browser tools and the local workspace work without an account."
            env={["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"]}
          />
        ) : (
          <ResetPasswordForm />
        )}
        <p className="text-center text-sm text-muted-foreground">
          Open this page from the link in your email. If the link has expired,{" "}
          <Link href="/forgot-password" className="font-medium text-primary hover:underline">request a new one</Link>.
        </p>
      </CardContent>
    </Card>
  );
}
