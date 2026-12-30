import type { Metadata } from "next";
import { OverviewPage } from "@/features/admin/pages/OverviewPage";

export const metadata: Metadata = { title: "Overview" };

// Rendered only after sign-in, so there is no shell to validate.
export const instant = false;

export default function Page() {
  return <OverviewPage />;
}
