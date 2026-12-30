"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/format";

/** Centred slides on native scrolling, so swiping, trackpads and the keyboard all work. */
export function Carousel({ label, slides }: { label: string; slides: { id: number; content: ReactNode }[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive([...track.children].indexOf(entry.target));
        }
      },
      // Only the slide crossing the middle of the track counts.
      { root: track, rootMargin: "0px -49% 0px -49%" },
    );
    for (const slide of track.children) observer.observe(slide);
    return () => observer.disconnect();
  }, [slides.length]);

  function show(index: number) {
    const track = trackRef.current;
    const slide = track?.children[index] as HTMLElement | undefined;
    if (!track || !slide) return;
    track.scrollTo({
      left: slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <div role="group" aria-roledescription="carousel" aria-label={label}>
      <ul
        ref={trackRef}
        tabIndex={0}
        className="relative flex snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain px-[max(1.25rem,calc(50%-23rem))] pt-10 pb-2 [scrollbar-width:none]"
      >
        {slides.map((slide, index) => (
          <li
            key={slide.id}
            className={cx(
              "w-full max-w-[46rem] shrink-0 snap-center transition-opacity duration-500",
              active !== index && "opacity-35",
            )}
          >
            {slide.content}
          </li>
        ))}
      </ul>
      {slides.length > 1 && (
        <div className="mt-6 flex justify-center">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`Show ${index + 1} of ${slides.length}`}
              aria-current={active === index ? "true" : undefined}
              onClick={() => show(index)}
              className="group flex size-11 items-center justify-center"
            >
              <span
                className={cx(
                  "rounded-full transition-all duration-300",
                  active === index
                    ? "size-5 border-2 border-primary bg-primary bg-clip-content p-1"
                    : "size-3 bg-sunken group-hover:bg-primary",
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
