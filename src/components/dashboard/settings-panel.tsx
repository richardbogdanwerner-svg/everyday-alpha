"use client";

import * as React from "react";
import Link from "next/link";
import { useActionState } from "react";
import { Download, KeyRound, Save, Trash2, TriangleAlert } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Alert } from "@/components/ui/primitives";
import { useWorkspace } from "@/features/workspace/store";
import { downloadText } from "@/lib/download";
import { deleteAccountAction, updateProfileAction, type SettingsState } from "@/app/dashboard/settings/actions";

function SubmitButton({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <Button type="submit" disabled={pending}>
      {children}
    </Button>
  );
}

export function SettingsPanel({
  configured,
  email,
  fullName,
  memberSince,
}: {
  configured: boolean;
  email: string | null;
  fullName: string | null;
  memberSince: string | null;
}) {
  const { state, ready, clearAll, exportData } = useWorkspace();
  const [profileState, profileAction, profilePending] = useActionState<SettingsState, FormData>(updateProfileAction, null);
  const [deleteState, deleteAction, deletePending] = useActionState<SettingsState, FormData>(deleteAccountAction, null);
  const [confirmText, setConfirmText] = React.useState("");
  const [clearConfirm, setClearConfirm] = React.useState(false);

  function exportWorkspace() {
    downloadText(exportData(), `everyday-workspace-${new Date().toISOString().slice(0, 10)}.json`, "application/json");
  }

  return (
    <div className="max-w-2xl space-y-5">
      {!configured ? (
        <Alert variant="info" title="Accounts are not configured">
          Sign-in, profile updates and account deletion need a Supabase project. Your browser workspace works without one.
          See the <Link href="/docs#setup" className="underline">setup guide</Link>.
        </Alert>
      ) : null}

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Account</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Email</dt>
            <dd className="truncate font-medium">{email ?? "Not signed in"}</dd>
          </div>
          {memberSince ? (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Member since</dt>
              <dd className="font-medium">{new Date(memberSince).toLocaleDateString()}</dd>
            </div>
          ) : null}
        </dl>

        {configured && email ? (
          <form action={profileAction} className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="fullName">Display name</Label>
              <Input id="fullName" name="fullName" defaultValue={fullName ?? ""} maxLength={80} placeholder="Your name" />
            </div>
            {profileState?.error ? <Alert variant="error">{profileState.error}</Alert> : null}
            {profileState?.success ? <Alert variant="success">{profileState.success}</Alert> : null}
            <div className="flex flex-wrap items-center gap-2">
              <SubmitButton pending={profilePending}>
                <Save aria-hidden="true" /> {profilePending ? "Saving…" : "Save profile"}
              </SubmitButton>
              <ButtonLink href="/forgot-password" variant="outline">
                <KeyRound aria-hidden="true" /> Change password
              </ButtonLink>
            </div>
          </form>
        ) : null}
      </section>

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Browser workspace</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Favorites, notes, tasks and saved results live in this browser. They are not synced to your account yet.
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          {ready
            ? `${state.favorites.length} favorites · ${state.notes.length} notes · ${state.todos.length} tasks · ${state.outputs.length} saved results`
            : "Loading workspace…"}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="outline" onClick={exportWorkspace} disabled={!ready}>
            <Download aria-hidden="true" /> Export workspace JSON
          </Button>
          {clearConfirm ? (
            <>
              <Button
                variant="destructive"
                onClick={() => {
                  clearAll();
                  setClearConfirm(false);
                }}
              >
                <Trash2 aria-hidden="true" /> Yes, delete all local data
              </Button>
              <Button variant="ghost" onClick={() => setClearConfirm(false)}>Cancel</Button>
            </>
          ) : (
            <Button variant="outline" onClick={() => setClearConfirm(true)} disabled={!ready}>
              <Trash2 aria-hidden="true" /> Clear local data
            </Button>
          )}
        </div>
      </section>

      {configured && email ? (
        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <KeyRound aria-hidden="true" className="size-4 text-primary" /> Password
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Change your password, or start a reset if you no longer know it.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <ButtonLink href="/reset-password" variant="outline">
              <KeyRound aria-hidden="true" /> Set a new password
            </ButtonLink>
            <ButtonLink href="/forgot-password" variant="outline">
              Send me a reset link
            </ButtonLink>
          </div>
        </section>
      ) : null}

      {configured && email ? (
        <section className="rounded-xl border border-destructive/40 bg-card p-5">
          <h2 className="flex items-center gap-2 text-base font-semibold text-destructive">
            <TriangleAlert aria-hidden="true" className="size-4" /> Danger zone
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Deleting your account removes your profile, subscription record and server data. Billing history required for
            tax or fraud records may be kept. This cannot be undone.
          </p>
          <form action={deleteAction} className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="confirm">Type DELETE to confirm</Label>
              <Input
                id="confirm"
                name="confirm"
                value={confirmText}
                onChange={(event) => setConfirmText(event.target.value)}
                autoComplete="off"
                placeholder="DELETE"
              />
            </div>
            {deleteState?.error ? <Alert variant="error">{deleteState.error}</Alert> : null}
            <SubmitButton pending={deletePending}>
              <Trash2 aria-hidden="true" /> {deletePending ? "Deleting…" : "Delete my account"}
            </SubmitButton>
          </form>
        </section>
      ) : null}
    </div>
  );
}
