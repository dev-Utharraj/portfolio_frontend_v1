"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { cx } from "@/lib/format";

export interface NavLink {
  /** Id of a section on the home page. */
  id: string;
  label: string;
}

/** Clear over the top of the page, solid once scrolled. Marks the section being read. */
export function HeaderFrame({
  brand,
  links,
  actions,
}: {
  brand: ReactNode;
  links: NavLink[];
  actions: ReactNode;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 40);
      let id: string | null = null;
      let nearest = -Infinity;
      const line = window.innerHeight * 0.4;
      for (const link of links) {
        const box = document.getElementById(link.id)?.getBoundingClientRect();
        // The router keeps the previous page in the document, hidden and without a size.
        if (!box?.height || box.top > line || box.bottom < line) continue;
        // Sections side by side share a top; the first one wins.
        if (box.top <= nearest) continue;
        nearest = box.top;
        id = link.id;
      }
      setCurrent(id);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
    };
  }, [links]);

  return (
    <header
      className={cx(
        "fixed inset-x-0 top-0 z-30 transition-[background-color,box-shadow,backdrop-filter] duration-500",
        scrolled && "bg-surface/85 shadow-[0_7px_18px_rgb(0_0_0/0.12)] backdrop-blur-md",
      )}
    >
      <div
        className={cx(
          "mx-auto flex w-full max-w-[82rem] items-center justify-between gap-4 px-5 transition-[height] duration-500 sm:px-8",
          scrolled ? "h-17" : "h-20",
        )}
      >
        {brand}
        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {links.map((link) => (
              <li key={link.id}>
                <Link
                  href={`/#${link.id}`}
                  aria-current={current === link.id ? "true" : undefined}
                  className={cx(
                    "relative isolate inline-flex min-h-10 items-center px-3 font-display text-[1.0625rem] font-bold transition-colors duration-300",
                    "before:absolute before:inset-0 before:-z-10 before:scale-70 before:rounded before:bg-primary before:opacity-0 before:transition before:duration-300",
                    "hover:text-link hover:before:scale-100 hover:before:opacity-10",
                    current === link.id && "text-link before:scale-100 before:opacity-10",
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      </div>
    </header>
  );
}
