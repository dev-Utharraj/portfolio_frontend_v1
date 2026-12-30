"use client";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/feedback";
import { changePassword } from "@/lib/api/admin";
import { formatDateTime } from "@/lib/format";
import { useAuth } from "../AuthProvider";
import { PasswordField } from "../forms/AuthFields";
import { useAuthForm } from "../forms/useAuthForm";
import { PageHeader } from "../PageHeader";
import { useToast } from "../Toasts";

const EMPTY = { current_password: "", new_password: "", confirmation: "" };

export function AccountPage() {
  const { state } = useAuth();
  const notify = useToast();
  const { formRef, ...form } = useAuthForm({
    initial: EMPTY,
    validate: ({ current_password, new_password, confirmation }) => ({
      ...(!current_password && { current_password: "Enter your current password." }),
      ...(new_password.length < 12 && { new_password: "Use at least 12 characters." }),
      ...(confirmation !== new_password && { confirmation: "This doesn’t match the new password." }),
    }),
    submit: async ({ current_password, new_password }) => {
      await changePassword(current_password, new_password);
      notify("Password changed. Other devices were signed out.");
    },
  });
  const admin = state.status === "signed-in" ? state.admin : null;

  return (
    <>
      <PageHeader area="account" title="Account" />
      <div className="max-w-xl space-y-6">
        {admin && (
          <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <h2 className="mb-3 text-xl font-bold">{admin.name}</h2>
            <p className="break-all">{admin.email}</p>
            {admin.last_login_at && (
              <p className="mt-1 text-muted">Last signed in {formatDateTime(admin.last_login_at)}</p>
            )}
          </section>
        )}
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <h2 className="mb-5 text-xl font-bold">Change password</h2>
          <form ref={formRef} noValidate onSubmit={form.onSubmit} className="space-y-5">
            {/* Lets password managers match the saved account. */}
            <input type="text" name="username" autoComplete="username" value={admin?.email ?? ""} readOnly hidden />
            <PasswordField form={form} name="current_password" label="Current password" autoComplete="current-password" />
            <PasswordField form={form} name="new_password" label="New password" autoComplete="new-password" help="At least 12 characters. Other devices will be signed out." />
            <PasswordField form={form} name="confirmation" label="Repeat new password" autoComplete="new-password" />
            {form.failure && <Notice tone="error">{form.failure}</Notice>}
            <Button type="submit" busy={form.busy}>
              Change password
            </Button>
          </form>
        </section>
      </div>
    </>
  );
}
