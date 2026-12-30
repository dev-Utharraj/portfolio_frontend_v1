"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cx } from "@/lib/format";
import { IconButton } from "./Button";

interface DialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  /** "side" is a full-height panel for long forms. */
  layout?: "center" | "side";
  /** Prevents closing while something is being saved. */
  locked?: boolean;
}

/** Native modal: the browser provides focus trapping, Escape and focus return. Mount to open. */
export function Dialog({
  title,
  onClose,
  children,
  footer,
  layout = "center",
  locked = false,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        // Nested dialogs bubble their events through the React tree.
        if (event.target === ref.current && !locked) onClose();
      }}
      className={cx(
        "m-0 max-h-none max-w-none flex-col overflow-hidden bg-surface text-ink shadow-2xl backdrop:bg-midnight/60 open:flex",
        layout === "side"
          ? "fixed inset-y-0 right-0 left-auto h-dvh w-full sm:max-w-2xl"
          : "fixed inset-x-0 top-auto bottom-0 max-h-[92dvh] w-full rounded-t-3xl sm:inset-0 sm:m-auto sm:h-fit sm:max-w-lg sm:rounded-3xl",
        "open:animate-rise",
      )}
    >
      <header className="flex items-center justify-between gap-4 border-b border-line py-3 pr-3 pl-5 sm:pl-6">
        <h2 id={titleId} className="min-w-0 truncate text-xl font-bold">
          {title}
        </h2>
        <IconButton icon="close" label="Close" onClick={onClose} disabled={locked} />
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
        {children}
      </div>
      {footer && (
        <footer className="flex flex-wrap justify-end gap-3 border-t border-line px-5 py-4 sm:px-6">
          {footer}
        </footer>
      )}
    </dialog>
  );
}
