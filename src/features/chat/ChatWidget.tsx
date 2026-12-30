"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { ChatPanel } from "./ChatPanel";

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);

  function close() {
    setOpen(false);
    // The launcher is hidden while the panel is open, so wait for it to come back.
    requestAnimationFrame(() => launcherRef.current?.focus());
  }

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        hidden={open}
        onClick={() => setOpen(true)}
        aria-label="Ask about this portfolio"
        className="group fixed right-4 bottom-4 z-40 flex size-14 items-center justify-center rounded-full bg-primary text-on-primary shadow-[0_8px_30px_-6px_var(--primary)] transition-transform duration-300 hover:-translate-y-1 [&[hidden]]:hidden sm:right-6 sm:bottom-6"
      >
        <Icon name="chat" className="size-6 transition-transform duration-300 group-hover:scale-110" />
      </button>
      {open && <ChatPanel onClose={close} />}
    </>
  );
}
