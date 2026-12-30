import type { Metadata } from "next";
import { SetupPage } from "@/features/admin/pages/SetupPage";

export const metadata: Metadata = { title: "Create the administrator" };

export default function Page() {
  return <SetupPage />;
}
