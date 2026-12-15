"use client";

import * as React from "react";
import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, Spinner } from "@/components/ui/primitives";
import {
  requestPasswordResetAction,
  signInAction,
  signUpAction,
  updatePasswordAction,
  type AuthState,
} from "./actions";

function FormMessage({ state }: { state: AuthState }) {
  if (!state) return null;
  if (state.error) return <Alert variant="error">{state.error}</Alert>;
  if (state.success) return <Alert variant="success">{state.success}</Alert>;
  return null;
}

function SubmitButton({ pending, children, pendingText }: { pending: boolean; children: React.ReactNode; pendingText: string }) {
  return (
    <Button type="submit" className="w-full" size="lg" disabled={pending}>
      {pending ? <Spinner /> : null}
      {pending ? pendingText : children}
    </Button>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(signInAction, null);
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next ?? ""} />
      <FormMessage state={state} />
      <div className="space-y-1.5">
        <label htmlFor="login-email" className="text-sm font-medium">Email</label>
        <Input id="login-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="login-password" className="text-sm font-medium">Password</label>
          <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline">Forgot password?</Link>
        </div>
        <Input id="login-password" name="password" type="password" autoComplete="current-password" required placeholder="Your password" />
      </div>
      <SubmitButton pending={pending} pendingText="Signing in…">Sign in</SubmitButton>
      <p className="text-center text-sm text-muted-foreground">
        New to EVERYDAY? <Link href="/signup" className="font-medium text-primary hover:underline">Create a free account</Link>
      </p>
    </form>
  );
}

export function SignupForm() {
  const [state, action, pending] = useActionState(signUpAction, null);
  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage state={state} />
      <div className="space-y-1.5">
        <label htmlFor="signup-name" className="text-sm font-medium">Full name <span className="font-normal text-muted-foreground">(optional)</span></label>
        <Input id="signup-name" name="fullName" type="text" autoComplete="name" maxLength={80} placeholder="Alex Morgan" />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="signup-email" className="text-sm font-medium">Email</label>
        <Input id="signup-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="signup-password" className="text-sm font-medium">Password</label>
        <Input id="signup-password" name="password" type="password" autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" />
        <p className="text-xs text-muted-foreground">Use at least 8 characters. A longer password with mixed characters is stronger.</p>
      </div>
      <SubmitButton pending={pending} pendingText="Creating account…">Create free account</SubmitButton>
      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        By creating an account you agree to the <Link href="/terms" className="underline">Terms of Service</Link> and{" "}
        <Link href="/privacy" className="underline">Privacy Policy</Link>.
      </p>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account? <Link href="/login" className="font-medium text-primary hover:underline">Sign in</Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordResetAction, null);
  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage state={state} />
      <div className="space-y-1.5">
        <label htmlFor="reset-email" className="text-sm font-medium">Email</label>
        <Input id="reset-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
      </div>
      <SubmitButton pending={pending} pendingText="Sending link…">Send reset link</SubmitButton>
      <p className="text-center text-sm text-muted-foreground">
        Remembered it? <Link href="/login" className="font-medium text-primary hover:underline">Back to sign in</Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(updatePasswordAction, null);
  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage state={state} />
      <div className="space-y-1.5">
        <label htmlFor="new-password" className="text-sm font-medium">New password</label>
        <Input id="new-password" name="password" type="password" autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="confirm-password" className="text-sm font-medium">Confirm new password</label>
        <Input id="confirm-password" name="confirm" type="password" autoComplete="new-password" required minLength={8} placeholder="Repeat the new password" />
      </div>
      <SubmitButton pending={pending} pendingText="Updating password…">Update password</SubmitButton>
    </form>
  );
}
