"use client";

import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { IconButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/lib/format";

type Tone = "success" | "error";
interface Toast {
  id: number;
  tone: Tone;
  message: string;
}

const ToastContext = createContext<((message: string, tone?: Tone) => void) | null>(null);
const LIFETIME_MS = 5000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);
  const regionRef = useRef<HTMLDivElement>(null);

  const dismiss = useCallback(
    (id: number) => setToasts((current) => current.filter((toast) => toast.id !== id)),
    [],
  );

  const notify = useCallback(
    (message: string, tone: Tone = "success") => {
      nextId.current += 1;
      const id = nextId.current;
      setToasts((current) => [...current.slice(-2), { id, tone, message }]);
      setTimeout(() => dismiss(id), LIFETIME_MS);
    },
    [dismiss],
  );

  // A popover sits in the top layer, so notifications stay visible above open dialogs.
  useEffect(() => {
    const region = regionRef.current;
    if (!region?.showPopover) return;
    if (region.matches(":popover-open")) region.hidePopover();
    if (toasts.length > 0) region.showPopover();
  }, [toasts]);

  return (
    <ToastContext value={notify}>
      {children}
      <div
        ref={regionRef}
        popover="manual"
        role="status"
        className="inset-x-4 top-auto bottom-4 m-0 w-auto space-y-2 overflow-visible bg-transparent sm:right-6 sm:bottom-6 sm:left-auto sm:w-96"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="flex animate-rise items-center gap-3 rounded-xl bg-midnight py-2 pr-2 pl-4 text-white shadow-xl ring-1 ring-white/20"
          >
            <span className={cx("rounded-md p-1 text-midnight", toast.tone === "success" ? "bg-jade" : "bg-coral")}>
              <Icon name={toast.tone === "success" ? "check" : "warning"} className="size-4" />
            </span>
            <p className="min-w-0 flex-1 py-1 text-[0.9375rem] break-words">{toast.message}</p>
            <IconButton icon="close" label="Dismiss" className="hover:bg-white/15" onClick={() => dismiss(toast.id)} />
          </div>
        ))}
      </div>
    </ToastContext>
  );
}

export function useToast() {
  const notify = use(ToastContext);
  if (!notify) throw new Error("useToast must be used inside ToastProvider");
  return notify;
}
