"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/feedback";
import { registerFirstAdmin } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/http";
import { isEmail } from "@/lib/validation";
import { useAuth } from "../AuthProvider";
import { PasswordField, TextField } from "../forms/AuthFields";
import { useAuthForm } from "../forms/useAuthForm";
import { AuthCard } from "../layout/AuthCard";

export function SetupPage() {
  const { signIn } = useAuth();
  const router = useRouter();
  const { formRef, ...form } = useAuthForm({
    initial: { name: "", email: "", password: "" },
    validate: ({ name, email, password }) => ({
      ...(!name.trim() && { name: "Enter your name." }),
      ...(!isEmail(email.trim()) && { email: "Enter an email address like name@example.com." }),
      ...(password.length < 12 && { password: "Use at least 12 characters." }),
    }),
    submit: async ({ name, email, password }) => {
      try {
        await registerFirstAdmin({ name: name.trim(), email: email.trim(), password });
      } catch (error) {
        if (error instanceof ApiError && error.status === 403) {
          throw new ApiError("An administrator already exists. Sign in instead.", 403);
        }
        throw error;
      }
      await signIn(email.trim(), password);
      router.replace("/admin");
    },
  });

  return (
    <AuthCard title="Create the administrator">
      <form ref={formRef} noValidate onSubmit={form.onSubmit} className="space-y-5">
        <p className="text-muted">This works once, before any administrator exists.</p>
        <TextField form={form} name="name" label="Name" autoComplete="name" maxLength={150} />
        <TextField form={form} name="email" label="Email" type="email" autoComplete="username" />
        <PasswordField
          form={form}
          name="password"
          label="Password"
          autoComplete="new-password"
          help="At least 12 characters."
        />
        {form.failure && <Notice tone="error">{form.failure}</Notice>}
        <Button type="submit" size="lg" busy={form.busy} className="w-full">
          Create administrator
        </Button>
      </form>
      <p className="mt-8">
        <Link href="/admin/login" className="font-semibold text-link underline underline-offset-2">
          Back to sign in
        </Link>
      </p>
    </AuthCard>
  );
}
