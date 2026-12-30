import type { Metadata } from "next";
import { MediaPage } from "@/features/admin/pages/MediaPage";

export const metadata: Metadata = { title: "Media" };

// Rendered only after sign-in, so there is no shell to validate.
export const instant = false;

export default function Page() {
  return <MediaPage />;
}
