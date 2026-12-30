"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/feedback";
import { useAuth } from "../AuthProvider";
import { PasswordField, TextField } from "../forms/AuthFields";
import { useAuthForm } from "../forms/useAuthForm";
import { AuthCard } from "../layout/AuthCard";

export function LoginPage() {
  const { state, signIn } = useAuth();
  const router = useRouter();
  const { formRef, ...form } = useAuthForm({
    initial: { email: "", password: "" },
    validate: ({ email, password }) => ({
      ...(!email.trim() && { email: "Enter your email address." }),
      ...(!password && { password: "Enter your password." }),
    }),
    submit: ({ email, password }) => signIn(email.trim(), password),
  });

  useEffect(() => {
    if (state.status === "signed-in") router.replace("/admin");
  }, [state.status, router]);

  return (
    <AuthCard title="Sign in">
      <form ref={formRef} noValidate onSubmit={form.onSubmit} className="space-y-5">
        {state.status === "signed-out" && state.expired && !form.failure && (
          <Notice tone="info">Your session has ended. Sign in again to continue.</Notice>
        )}
        <TextField form={form} name="email" label="Email" type="email" autoComplete="username" />
        <PasswordField form={form} name="password" label="Password" autoComplete="current-password" />
        {form.failure && <Notice tone="error">{form.failure}</Notice>}
        <Button type="submit" size="lg" busy={form.busy} className="w-full">
          Sign in
        </Button>
      </form>
      <p className="mt-8 text-muted">
        New installation?{" "}
        <Link href="/admin/setup" className="font-semibold text-link underline underline-offset-2">
          Create the administrator
        </Link>
      </p>
    </AuthCard>
  );
}
