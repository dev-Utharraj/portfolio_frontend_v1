"use client";

import { ErrorState } from "@/components/ui/feedback";

export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return <ErrorState message="An unexpected error stopped this page." onRetry={retry} />;
}
