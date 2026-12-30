import { Fragment, type CSSProperties } from "react";

/** Wraps each word so it can animate on its own. Spaces stay real, so the text reads normally. */
export function SplitWords({
  text,
  isHighlighted,
}: {
  text: string;
  isHighlighted?: (word: string) => boolean;
}) {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index) => (
      <Fragment key={index}>
        {index > 0 && " "}
        <span
          className={isHighlighted?.(word) ? "word text-link" : "word"}
          style={{ "--i": index } as CSSProperties}
        >
          {word}
        </span>
      </Fragment>
    ));
}
