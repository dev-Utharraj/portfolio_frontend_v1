import { cx } from "@/lib/format";

/**
 * Geometric tiles are the visual signature shared by the site, the admin and the assistant.
 * Each content area owns one colour and shape (see lib/areas.ts).
 */
export type TileShape = "quarter" | "arcs" | "half" | "dot" | "leaf" | "steps" | "wedge" | "rings";
export type TileColor = "cobalt" | "coral" | "sun" | "jade" | "pink" | "sky" | "midnight" | "white";

const FILL: Record<TileColor, string> = {
  cobalt: "#2d3bf0",
  coral: "#ff6a55",
  sun: "#ffc031",
  jade: "#16b98d",
  pink: "#f56fae",
  sky: "#58c8ff",
  midnight: "#14163a",
  white: "#ffffff",
};

function Shape({ shape, fill }: { shape: TileShape; fill: string }) {
  switch (shape) {
    case "quarter":
      return <path d="M0 0h100A100 100 0 0 1 0 100Z" fill={fill} />;
    case "arcs":
      return (
        <g fill="none" stroke={fill} strokeWidth="16">
          <path d="M0 26A26 26 0 0 0 26 0M0 58A58 58 0 0 0 58 0M0 90A90 90 0 0 0 90 0" />
        </g>
      );
    case "half":
      return <path d="M0 50a50 50 0 0 1 100 0ZM0 100a50 50 0 0 1 100 0Z" fill={fill} />;
    case "dot":
      return <circle cx="50" cy="50" r="32" fill={fill} />;
    case "leaf":
      return <path d="M0 0A100 100 0 0 1 100 100 100 100 0 0 1 0 0Z" fill={fill} />;
    case "steps":
      return <path d="M0 0h34v33h33v33h33v34H0Z" fill={fill} />;
    case "wedge":
      return <path d="M0 0h50v100H0ZM50 0l50 50-50 50Z" fill={fill} />;
    case "rings":
      return (
        <>
          <circle cx="50" cy="50" r="38" fill="none" stroke={fill} strokeWidth="14" />
          <circle cx="50" cy="50" r="13" fill={fill} />
        </>
      );
  }
}

export interface TileProps {
  shape: TileShape;
  color: TileColor;
  background: TileColor;
  /** Quarter turns. */
  turn?: number;
  className?: string;
}

export function Tile({ shape, color, background, turn = 0, className }: TileProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={cx("block aspect-square", className)}
      style={{ background: FILL[background] }}
      aria-hidden="true"
    >
      <g transform={`rotate(${turn * 90} 50 50)`}>
        <Shape shape={shape} fill={FILL[color]} />
      </g>
    </svg>
  );
}

const SHAPES: TileShape[] = ["quarter", "arcs", "half", "leaf", "steps", "rings", "wedge", "dot"];
const PAIRS: [TileColor, TileColor][] = [
  ["sun", "coral"],
  ["cobalt", "sky"],
  ["midnight", "jade"],
  ["pink", "midnight"],
  ["white", "cobalt"],
  ["coral", "sun"],
  ["midnight", "pink"],
  ["sky", "midnight"],
];

/** Picks tiles with a small seeded generator (FNV-1a hash, then mixing). */
function pickTiles(seed: string, count: number) {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  const next = (limit: number) => {
    state = Math.imul(state ^ (state >>> 15), 2246822519) + 0x9e3779b9;
    return ((state ^ (state >>> 13)) >>> 0) % limit;
  };
  return Array.from({ length: count }, () => {
    const [color, background] = PAIRS[next(PAIRS.length)];
    return { color, background, turn: next(4), shape: SHAPES[next(SHAPES.length)] };
  });
}

/** A stable pattern derived from a seed, used where a record has no image of its own. */
export function TilePattern({
  seed,
  columns = 4,
  rows = 3,
  className,
}: {
  seed: string;
  columns?: number;
  rows?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${columns * 100} ${rows * 100}`}
      preserveAspectRatio="xMidYMid slice"
      className={cx("block size-full", className)}
      aria-hidden="true"
    >
      {pickTiles(seed, columns * rows).map(({ color, background, turn, shape }, index) => {
        const x = (index % columns) * 100;
        const y = Math.floor(index / columns) * 100;
        return (
          <g key={index} transform={`translate(${x} ${y})`}>
            <rect width="100.5" height="100.5" fill={FILL[background]} />
            <g transform={`rotate(${turn * 90} 50 50)`}>
              <Shape shape={shape} fill={FILL[color]} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
