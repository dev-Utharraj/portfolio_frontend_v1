/** Client-side checks matching the rules in docs/api-endpoints.md. The API has the final say. */
import type { ApiFieldError } from "@/types/api";

export type FieldErrors = Record<string, string>;

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export const isWebUrl = (value: string) => /^(https?:\/\/|\/)\S+$/i.test(value);
export const isLinkUrl = (value: string) => /^(https?:\/\/|mailto:|tel:)\S+$/i.test(value);

/** Keyed by field; errors that name no field are left for the form-level message. */
export function toFieldErrors(errors: ApiFieldError[]): FieldErrors {
  const result: FieldErrors = {};
  for (const { field, message } of errors) {
    if (field && !(field in result)) result[field] = message;
  }
  return result;
}
