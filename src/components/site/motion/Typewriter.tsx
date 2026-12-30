"use client";

import { useEffect, useState } from "react";

const TYPE_MS = 70;
const ERASE_MS = 35;
const HOLD_MS = 2400;

/** Types and erases each phrase in turn. Decorative: the full text is given to screen readers. */
export function Typewriter({ phrases }: { phrases: string[] }) {
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(phrases[0].length);
  const [erasing, setErasing] = useState(false);
  const phrase = phrases[index % phrases.length];

  useEffect(() => {
    if (phrases.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const full = !erasing && length >= phrase.length;
    const timer = setTimeout(
      () => {
        if (full) setErasing(true);
        else if (!erasing) setLength(length + 1);
        else if (length > 0) setLength(length - 1);
        else {
          setErasing(false);
          setIndex((index + 1) % phrases.length);
        }
      },
      full ? HOLD_MS : erasing ? ERASE_MS : TYPE_MS,
    );
    return () => clearTimeout(timer);
  }, [phrases, phrase, index, length, erasing]);

  return (
    <>
      <span className="sr-only">{phrases.join(", ")}</span>
      <span aria-hidden="true">
        {phrase.slice(0, length)}
        <span className="caret" />
      </span>
    </>
  );
}
