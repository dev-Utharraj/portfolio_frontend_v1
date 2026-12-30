"use client";

import { useRef, useState, type ReactNode } from "react";

/** Rows with one tinted panel that glides to the row under the pointer. */
export function HighlightList({ items }: { items: { id: number; content: ReactNode }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const panelRef = useRef<HTMLDivElement>(null);

  function moveTo(id: number, row: HTMLElement) {
    setActive(id);
    const panel = panelRef.current;
    if (!panel) return;
    panel.style.top = `${row.offsetTop}px`;
    panel.style.height = `${row.offsetHeight}px`;
    panel.style.opacity = "1";
  }

  return (
    <div className="relative">
      <div
        ref={panelRef}
        aria-hidden="true"
        className="absolute inset-x-0 rounded-[1.25rem] bg-primary/10 opacity-0 transition-all duration-500 ease-out"
      />
      <ul className="space-y-5">
        {items.map((item) => (
          <li
            key={item.id}
            data-active={active === item.id || undefined}
            onPointerEnter={(event) => moveTo(item.id, event.currentTarget)}
            className="group/row relative"
          >
            {item.content}
          </li>
        ))}
      </ul>
    </div>
  );
}
