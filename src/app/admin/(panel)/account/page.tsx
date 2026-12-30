import type { Metadata } from "next";
import { AccountPage } from "@/features/admin/pages/AccountPage";

export const metadata: Metadata = { title: "Account" };

// Rendered only after sign-in, so there is no shell to validate.
export const instant = false;

export default function Page() {
  return <AccountPage />;
}
