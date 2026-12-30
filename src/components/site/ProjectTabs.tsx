"use client";

import { useState, type ReactNode } from "react";
import { cx } from "@/lib/format";

/** Filters the cards by technology. The cards themselves are rendered on the server. */
export function ProjectTabs({
  tags,
  items,
}: {
  tags: string[];
  items: { id: number; tags: string[]; card: ReactNode }[];
}) {
  const [active, setActive] = useState<string | null>(null);
  const shown = active === null ? items : items.filter((item) => item.tags.includes(active));

  return (
    <>
      {tags.length > 1 && (
        <div role="group" aria-label="Filter projects by technology" className="mb-10 flex flex-wrap justify-center gap-2.5 lg:mb-14">
          {[null, ...tags].map((tag) => (
            <button
              key={tag ?? ""}
              type="button"
              aria-pressed={active === tag}
              onClick={() => setActive(tag)}
              className={cx(
                "min-h-11 rounded-full px-6 font-display text-lg font-bold transition-colors duration-300",
                active === tag ? "bg-primary text-on-primary" : "bg-surface hover:bg-sunken hover:text-link",
              )}
            >
              {tag ?? "All"}
            </button>
          ))}
        </div>
      )}
      {/* The key restarts the entrance animation of the cards for each filter. */}
      <ul key={active ?? ""} className="grid gap-6 lg:grid-cols-2">
        {shown.map((item) => (
          <li key={item.id} className="min-w-0">
            {item.card}
          </li>
        ))}
      </ul>
    </>
  );
}
