"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/** Lights up its words as the visitor scrolls past. Expects the output of SplitWords. */
export function ScrollStatement({ words, children }: { words: number; children: ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const { top, height } = element.getBoundingClientRect();
      const start = window.innerHeight * 0.9;
      const progress = (start - top) / (height + window.innerHeight * 0.3);
      element.style.setProperty("--p", Math.min(1, Math.max(0, progress)).toFixed(3));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <p
      ref={ref}
      style={{ "--n": words } as CSSProperties}
      className="statement text-center font-display text-[1.625rem] leading-normal font-bold text-balance md:text-4xl md:leading-tight lg:text-5xl lg:leading-tight"
    >
      {children}
    </p>
  );
}
