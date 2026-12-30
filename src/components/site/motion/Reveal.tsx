"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { cx } from "@/lib/format";

let observer: IntersectionObserver | null = null;

/** One observer serves the whole page. Each element animates once, the first time it is seen. */
function observe(element: Element) {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-seen", "");
        observer?.unobserve(entry.target);
      }
    },
    { threshold: 0.05 },
  );
  observer.observe(element);
  return () => observer?.unobserve(element);
}

interface RevealProps {
  as?: ElementType;
  /** Position in a staggered group; each step waits 75ms longer. */
  order?: number;
  variant?: "up" | "zoom" | "text";
  /** For the top of a page: plays at first paint instead of waiting for scripts to load. */
  eager?: boolean;
  id?: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

/** Plays its entrance animation when scrolled into view. The animations are in app/site.css. */
export function Reveal({
  as: Tag = "div",
  order = 0,
  variant = "up",
  eager = false,
  className,
  style,
  children,
  ...props
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => (ref.current && !eager ? observe(ref.current) : undefined), [eager]);
  return (
    <Tag
      ref={ref}
      data-seen={eager ? "" : undefined}
      className={cx("reveal", variant !== "up" && `reveal-${variant}`, className)}
      style={{ "--order": order, ...style } as CSSProperties}
      {...props}
    >
      {children}
    </Tag>
  );
}
