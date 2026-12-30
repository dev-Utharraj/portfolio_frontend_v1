import type { Metadata } from "next";
import { AuthProvider } from "@/features/admin/AuthProvider";
import { ToastProvider } from "@/features/admin/Toasts";

export const metadata: Metadata = {
  title: { default: "Portfolio admin", template: "%s – Portfolio admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AuthProvider>
      <ToastProvider>{children}</ToastProvider>
    </AuthProvider>
  );
}
