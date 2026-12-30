import type { ReactNode } from "react";
import { TilePattern } from "@/components/brand/Tile";
import { cx } from "@/lib/format";
import { Button } from "./Button";
import { Icon } from "./Icon";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("animate-pulse rounded-xl bg-sunken", className)} aria-hidden="true" />;
}

export function Notice({
  tone,
  children,
  className,
}: {
  tone: "error" | "success" | "info";
  children: ReactNode;
  className?: string;
}) {
  const tones = {
    error: "bg-danger-soft text-danger",
    success: "bg-success-soft text-success",
    info: "bg-sunken text-ink",
  };
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cx("flex gap-3 rounded-xl px-4 py-3 text-[0.9375rem]", tones[tone], className)}
    >
      <Icon name={tone === "success" ? "check" : tone === "error" ? "warning" : "question"} />
      <div className="min-w-0 break-words">{children}</div>
    </div>
  );
}

export function EmptyState({
  title,
  children,
  action,
  seed = title,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  seed?: string;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-6 w-36 overflow-hidden rounded-2xl">
        <TilePattern seed={seed} columns={3} rows={2} />
      </div>
      <h2 className="text-xl font-bold">{title}</h2>
      {children && <p className="mt-2 max-w-md text-muted">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center px-6 py-14 text-center">
      <span className="mb-4 rounded-full bg-danger-soft p-3 text-danger">
        <Icon name="warning" className="size-6" />
      </span>
      <h2 className="text-xl font-bold">This didn’t load</h2>
      <p className="mt-2 max-w-md text-muted">{message}</p>
      {onRetry && (
        <Button variant="secondary" icon="refresh" className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
