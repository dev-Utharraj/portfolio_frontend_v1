import { API_ORIGIN } from "./config";

const MONTH_YEAR = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });
const FULL_DATE = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
const DATE_TIME = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });

/** "2024-06-01" -> "Jun 2024". API dates have no time zone, so they are read as UTC. */
export const formatMonth = (date: string) => MONTH_YEAR.format(new Date(date));
export const formatDate = (date: string) => FULL_DATE.format(new Date(date));
/** Local time. Use in client-rendered views only. */
export const formatDateTime = (date: string) => DATE_TIME.format(new Date(date));

export function formatRange(
  start: string | null,
  end: string | null,
  isCurrent = false,
): string | null {
  const to = isCurrent ? "Present" : end && formatMonth(end);
  if (start && to) return formatMonth(start) === to ? to : `${formatMonth(start)} – ${to}`;
  if (start) return `From ${formatMonth(start)}`;
  return to || null;
}

export const formatYears = (years: number) => `${years} ${years === 1 ? "year" : "years"}`;

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

/** "in_progress" -> "In progress". */
export function humanize(value: string): string {
  const words = value.replace(/[_-]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

/** The API allows site-relative paths. Uploads live on the backend, everything else here. */
export const resolveAssetUrl = (url: string) =>
  url.startsWith("/uploads/") ? `${API_ORIGIN}${url}` : url;

export const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ");
