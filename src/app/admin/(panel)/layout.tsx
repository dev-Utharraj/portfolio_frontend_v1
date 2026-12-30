import { connection } from "next/server";
import { Suspense } from "react";
import { AdminShell } from "@/features/admin/layout/AdminShell";

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <Suspense>
        <AdminShell>{children}</AdminShell>
      </Suspense>
      <Suspense>
        <RequestTime />
      </Suspense>
    </>
  );
}

/**
 * Lets /admin/[resource] take its title from the URL. The signed-out shell hides the page itself,
 * so without this marker Next.js sees nothing dynamic and rejects the dynamic title at build time.
 */
async function RequestTime() {
  await connection();
  return null;
}
