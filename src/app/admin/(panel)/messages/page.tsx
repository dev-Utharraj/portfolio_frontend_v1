import type { Metadata } from "next";
import { MessagesPage } from "@/features/admin/pages/MessagesPage";

export const metadata: Metadata = { title: "Messages" };

// Rendered only after sign-in, so there is no shell to validate.
export const instant = false;

export default function Page() {
  return <MessagesPage />;
}
