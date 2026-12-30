"use client";

import type { ReactNode } from "react";
import { RemoteImage } from "@/components/ui/RemoteImage";
import { formatDate, formatDateTime, resolveAssetUrl } from "@/lib/format";
import { useReferenceOptions } from "../useReferenceOptions";
import type { AdminRecord, Field, Resource } from "./types";

/** Read-only view of every field. */
export function RecordDetails({ resource, record }: { resource: Resource; record: AdminRecord }) {
  return (
    <dl className="space-y-5">
      {resource.fields.map((field) => (
        <Entry key={field.name} label={field.label}>
          <FieldValue field={field} record={record} />
        </Entry>
      ))}
      <Entry label="Added">{formatDateTime(record.created_at)}</Entry>
      <Entry label="Last updated">{formatDateTime(record.updated_at)}</Entry>
    </dl>
  );
}

function Entry({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 break-words whitespace-pre-line">{children}</dd>
    </div>
  );
}

function FieldValue({ field, record }: { field: Field; record: Record<string, unknown> }) {
  const empty = <span className="text-muted">Not set</span>;
  const value = record[field.type === "references" ? field.source : field.name];
  if (value === null || value === undefined || value === "") return empty;

  switch (field.type) {
    case "boolean":
      return value ? "Yes" : "No";
    case "date":
      return formatDate(String(value));
    case "reference":
      return <ReferenceName resource={field.resource} id={Number(value)} />;
    case "references": {
      const linked = value as { name: string }[];
      return linked.length > 0 ? linked.map((item) => item.name).join(", ") : empty;
    }
    case "rows": {
      const rows = value as Record<string, unknown>[];
      if (rows.length === 0) return empty;
      return (
        <ul className="space-y-3">
          {rows.map((row, index) => (
            <li key={index} className="space-y-1 rounded-xl bg-sunken p-3">
              {field.fields.map((child) => (
                <div key={child.name}>
                  <FieldValue field={child} record={row} />
                </div>
              ))}
            </li>
          ))}
        </ul>
      );
    }
    case "url":
    case "asset": {
      const url = String(value);
      return (
        <>
          {field.type === "asset" && field.accept === "image" && (
            <span className="relative mb-2 block h-32 w-48 overflow-hidden rounded-xl bg-sunken empty:hidden">
              <RemoteImage src={url} alt="" className="object-contain!" />
            </span>
          )}
          <a
            href={resolveAssetUrl(url)}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all text-link underline underline-offset-2"
          >
            {url}
          </a>
        </>
      );
    }
    default:
      return String(value);
  }
}

function ReferenceName({ resource, id }: { resource: string; id: number }) {
  const { options, loading } = useReferenceOptions(resource);
  return options.find((option) => option.id === id)?.name ?? (loading ? "Loading" : `#${id}`);
}
