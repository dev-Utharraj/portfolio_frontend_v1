import type { Metadata } from "next";
import { SettingsPage } from "@/features/admin/pages/SettingsPage";

export const metadata: Metadata = { title: "Site settings" };

// Rendered only after sign-in, so there is no shell to validate.
export const instant = false;

export default function Page() {
  return <SettingsPage />;
}
