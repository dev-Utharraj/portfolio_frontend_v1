import { Icon } from "@/components/ui/Icon";
import { AREAS, type AreaName } from "@/lib/areas";
import { cx } from "@/lib/format";

const SIZES = {
  sm: ["size-7 rounded-md", "size-4"],
  md: ["size-9 rounded-lg", "size-5"],
  lg: ["size-12 rounded-xl", "size-6"],
  xl: ["size-12 rounded-xl sm:size-14", "size-6 sm:size-7"],
} as const;

/** The icon of a content area on its colour. */
export function AreaBadge({ area, size = "md" }: { area: AreaName; size?: keyof typeof SIZES }) {
  const { icon, badge } = AREAS[area];
  const [box, glyph] = SIZES[size];
  return (
    <span className={cx("inline-flex shrink-0 items-center justify-center", box, badge)}>
      <Icon name={icon} className={glyph} />
    </span>
  );
}
