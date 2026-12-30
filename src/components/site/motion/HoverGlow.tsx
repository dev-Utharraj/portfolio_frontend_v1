"use client";

import type { PointerEvent, ReactNode } from "react";
import { cx } from "@/lib/format";

/** A card whose border lights up around the pointer. */
export function HoverGlow({ className, children }: { className?: string; children: ReactNode }) {
  function follow(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
  }
  return (
    <div onPointerMove={follow} className={cx("hover-glow", className)}>
      {children}
    </div>
  );
}
