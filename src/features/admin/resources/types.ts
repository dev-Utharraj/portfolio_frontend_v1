import type { AreaName } from "@/lib/areas";
import type { Timestamps } from "@/types/api";

/** Any record managed through the generic admin screens. */
export type AdminRecord = { id: number } & Timestamps & Record<string, unknown>;

interface FieldBase {
  name: string;
  label: string;
  required?: boolean;
  help?: string;
}

/** One entry per kind of input. Limits match the payload tables in docs/api-endpoints.md. */
export type Field = FieldBase &
  (
    | { type: "text"; max: number; suggestions?: string[]; slug?: boolean }
    | { type: "textarea"; max?: number; rows?: number }
    | { type: "email" }
    | { type: "url"; link?: boolean }
    | { type: "asset"; accept: "image" | "document" }
    | { type: "number"; min: number; max: number; integer?: boolean; defaultValue?: number }
    | { type: "date"; notBefore?: string }
    | { type: "boolean"; defaultValue: boolean; description?: string }
    | { type: "reference"; resource: string }
    | { type: "references"; resource: string; /** Record field holding the linked objects. */ source: string }
    | { type: "rows"; itemLabel: string; fields: Field[]; maxRows: number }
  );

export type ColumnKind = "text" | "date" | "range" | "years" | "boolean" | "rating";

export interface Column {
  /** Record field, or the first field of the kind (start_date for "range"). */
  name: string;
  label: string;
  kind?: ColumnKind;
  /** API `sort_by` value, when the column can be sorted. */
  sort?: string;
}

export interface Resource {
  /** Path under /admin and the URL segment in this app. */
  path: string;
  area: AreaName;
  label: string;
  singular: string;
  /** Field that names a record in headings and confirmations. */
  title: string;
  subtitle?: string;
  image?: string;
  columns: Column[];
  fields: Field[];
  /** Extra `sort_by` values that have no column of their own. */
  sorts: { value: string; label: string }[];
  filters?: ({ name: string; label: string } & (
    | { type: "boolean"; yes: string; no: string }
    | { type: "reference"; resource: string }
  ))[];
  /** Visibility switch backed by PATCH /{id}/status. */
  visibility?: { field: "is_published" | "is_active"; on: string; off: string };
  /** False when the API has no GET /{id}. */
  readable?: boolean;
  /** Validation across fields. */
  check?: (payload: Record<string, unknown>) => Record<string, string>;
  /** Explains a side effect of deleting. */
  deleteNote?: string;
}
