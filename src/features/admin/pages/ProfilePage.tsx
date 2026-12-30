"use client";

import { Button } from "@/components/ui/Button";
import { ErrorState, Notice } from "@/components/ui/feedback";
import { useApi } from "@/hooks/useApi";
import { adminRequest } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/http";
import type { Profile, Timestamps } from "@/types/api";
import { FieldInput } from "../forms/FieldInput";
import { useRecordForm } from "../forms/useRecordForm";
import { PageHeader } from "../PageHeader";
import { refreshPublicSite } from "../publish";
import { TableSkeleton } from "../resources/ResourcePage";
import type { Field } from "../resources/types";
import { useToast } from "../Toasts";

type SavedProfile = Profile & Timestamps & { id: number };

const GROUPS: { title: string; fields: Field[] }[] = [
  {
    title: "Introduction",
    fields: [
      { name: "full_name", label: "Full name", type: "text", max: 150, required: true },
      { name: "professional_title", label: "Professional title", type: "text", max: 200 },
      { name: "short_bio", label: "Short introduction", type: "textarea", rows: 3, help: "Shown under your name on the home page." },
      { name: "profile_image_url", label: "Portrait", type: "asset", accept: "image", help: "Square images work best." },
    ],
  },
  {
    title: "About",
    fields: [
      { name: "about_me", label: "About me", type: "textarea", rows: 10, help: "Leave a blank line between paragraphs." },
      { name: "years_of_experience", label: "Years of experience", type: "number", min: 0, max: 99.99 },
      { name: "resume_url", label: "Resume", type: "asset", accept: "document" },
    ],
  },
  {
    title: "Contact details",
    fields: [
      { name: "email", label: "Public email", type: "email", help: "Everything here is visible on the public site." },
      { name: "phone", label: "Phone", type: "text", max: 40 },
      { name: "location", label: "Location", type: "text", max: 150 },
    ],
  },
];
const FIELDS = GROUPS.flatMap((group) => group.fields);

export function ProfilePage() {
  const { data, error, loading, reload } = useApi("profile", async () => ({
    profile: await adminRequest<SavedProfile>("/profile").catch((cause: unknown) => {
      if (cause instanceof ApiError && cause.status === 404) return null;
      throw cause;
    }),
  }));

  return (
    <>
      <PageHeader area="profile" title="Profile and about" description="The opening of your home page" />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data || loading ? (
        <TableSkeleton />
      ) : (
        <ProfileForm profile={data.profile} onSaved={reload} />
      )}
    </>
  );
}

function ProfileForm({ profile, onSaved }: { profile: SavedProfile | null; onSaved: () => void }) {
  const notify = useToast();
  const { formRef, ...form } = useRecordForm({
    fields: FIELDS,
    record: profile ? { ...profile } : undefined,
    save: async (changes) => {
      // full_name is required on every save, changed or not.
      await adminRequest("/profile", {
        method: "PUT",
        body: { full_name: profile?.full_name, ...changes },
      });
      notify("Profile saved");
      onSaved();
      refreshPublicSite();
    },
  });

  return (
    <form ref={formRef} noValidate onSubmit={form.submit} className="max-w-3xl space-y-6">
      {GROUPS.map((group) => (
        <section key={group.title} className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <h2 className="mb-5 text-xl font-bold">{group.title}</h2>
          <div className="space-y-6">
            {group.fields.map((field) => (
              <FieldInput
                key={field.name}
                field={field}
                value={form.values[field.name]}
                errors={form.errors}
                onChange={(value) => form.setValue(field.name, value)}
              />
            ))}
          </div>
        </section>
      ))}
      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-4 border-t border-line bg-bg px-4 py-4 sm:mx-0 sm:px-0">
        <Button type="submit" busy={form.saving} disabled={!form.dirty}>
          Save profile
        </Button>
        {form.dirty && !form.failure && <p className="text-muted">You have unsaved changes.</p>}
        {form.failure && <Notice tone="error">{form.failure}</Notice>}
      </div>
    </form>
  );
}
