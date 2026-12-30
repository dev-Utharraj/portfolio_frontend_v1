import type { Metadata } from "next";
import { ProfilePage } from "@/features/admin/pages/ProfilePage";

export const metadata: Metadata = { title: "Profile and about" };

// Rendered only after sign-in, so there is no shell to validate.
export const instant = false;

export default function Page() {
  return <ProfilePage />;
}
