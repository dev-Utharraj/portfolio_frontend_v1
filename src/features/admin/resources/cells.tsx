import { BrandIcon, type BrandKind } from "@/components/brand/BrandIcon";
import { Icon } from "@/components/ui/Icon";
import { RemoteImage } from "@/components/ui/RemoteImage";
import { formatDate, formatRange, formatYears, humanize, initials } from "@/lib/format";
import type { AdminRecord, Column, Resource } from "./types";

const text = (value: unknown) => (typeof value === "string" && value ? value : null);

export const recordTitle = (resource: Resource, record: AdminRecord) =>
  text(record[resource.title]) ?? `#${record.id}`;

export function CellValue({ column, record }: { column: Column; record: AdminRecord }) {
  return <>{cellText(column, record) ?? <span className="text-muted">–</span>}</>;
}

function cellText({ name, kind }: Column, record: AdminRecord): string | null {
  const value = record[name];
  switch (kind) {
    case "date":
      return text(value) && formatDate(value as string);
    case "range":
      return formatRange(text(value), text(record.end_date), record.is_current === true);
    case "years":
      return typeof value === "number" ? formatYears(value) : null;
    case "boolean":
      return value ? "Yes" : "No";
    case "rating":
      return typeof value === "number" ? `${value} / 5` : null;
    default:
      if (name === "project_status" && text(value)) return humanize(value as string);
      return typeof value === "number" ? String(value) : text(value);
  }
}

/** Records whose icon follows from their name when none is uploaded, as on the public site. */
const BRAND_KINDS: Record<string, BrandKind> = {
  technologies: "technology",
  skills: "skill",
  services: "service",
  "social-links": "link",
};

export function RecordThumbnail({ resource, record }: { resource: Resource; record: AdminRecord }) {
  if (!resource.image) return null;
  const title = recordTitle(resource, record);
  const kind = BRAND_KINDS[resource.path];
  return (
    <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-sunken text-sm font-bold text-muted">
      <RemoteImage
        src={text(record[resource.image])}
        alt=""
        fallback={
          kind ? <BrandIcon name={title} kind={kind} className="size-6 text-ink" /> : initials(title) || <Icon name="image" />
        }
      />
    </span>
  );
}
