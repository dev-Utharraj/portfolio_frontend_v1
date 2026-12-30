"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { PillButton } from "./Pill";

export function RefreshButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <PillButton
      icon="refresh"
      busy={pending}
      onClick={() => startTransition(() => router.refresh())}
    >
      Try again
    </PillButton>
  );
}
