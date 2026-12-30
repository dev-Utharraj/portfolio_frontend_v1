/** Converts between API records, editable form values and request payloads. */
import { isEmail, isLinkUrl, isWebUrl, type FieldErrors } from "@/lib/validation";
import type { Field } from "../resources/types";

export type FormValue = string | boolean | number[] | FormValues[];
export type FormValues = { [name: string]: FormValue };
export type Payload = Record<string, unknown>;

export function toFormValues(fields: Field[], record?: Record<string, unknown>): FormValues {
  return Object.fromEntries(fields.map((field) => [field.name, toFormValue(field, record)]));
}

function toFormValue(field: Field, record?: Record<string, unknown>): FormValue {
  const value = record?.[field.name];
  switch (field.type) {
    case "boolean":
      return typeof value === "boolean" ? value : field.defaultValue;
    case "references": {
      const linked = record?.[field.source];
      return Array.isArray(linked) ? linked.map((item: { id: number }) => item.id) : [];
    }
    case "rows":
      return Array.isArray(value) ? value.map((row) => toFormValues(field.fields, row)) : [];
    case "number":
      if (record === undefined && field.defaultValue !== undefined) return String(field.defaultValue);
      return value === null || value === undefined ? "" : String(value);
    default:
      return value === null || value === undefined ? "" : String(value);
  }
}

/** Builds the payload and collects problems, keyed the way the API reports them. */
export function toPayload(
  fields: Field[],
  values: FormValues,
  prefix = "",
): { payload: Payload; errors: FieldErrors } {
  const payload: Payload = {};
  const errors: FieldErrors = {};
  const fail = (field: Field, message: string) => {
    errors[prefix + field.name] = message;
  };

  for (const field of fields) {
    const value = values[field.name];

    if (field.type === "rows") {
      payload[field.name] = (value as FormValues[]).map((row, index) => {
        const result = toPayload(field.fields, row, `${prefix}${field.name}.${index}.`);
        Object.assign(errors, result.errors);
        return { ...result.payload, display_order: index };
      });
      continue;
    }
    if (typeof value !== "string") {
      payload[field.name] = value;
      continue;
    }

    const text = value.trim();
    if (!text) {
      payload[field.name] = null;
      if (field.required) fail(field, `${field.label} is required.`);
      continue;
    }
    payload[field.name] = text;

    switch (field.type) {
      case "text":
        if (field.slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(text)) {
          fail(field, "Use lowercase letters and numbers, with single hyphens between words.");
        }
        break;
      case "email":
        if (!isEmail(text)) fail(field, "Enter an email address like name@example.com.");
        break;
      case "url":
      case "asset":
        if (field.type === "url" && field.link) {
          if (!isLinkUrl(text)) fail(field, "Start with https://, mailto: or tel:.");
        } else if (!isWebUrl(text)) {
          fail(field, "Start with https:// or /, without spaces.");
        }
        if (text.length > 2048) fail(field, "Use at most 2048 characters.");
        break;
      case "number": {
        const number = Number(text);
        payload[field.name] = number;
        if (Number.isNaN(number)) fail(field, "Enter a number.");
        else if (number < field.min || number > field.max) {
          fail(field, `Enter a number from ${field.min} to ${field.max}.`);
        } else if (field.integer && !Number.isInteger(number)) fail(field, "Enter a whole number.");
        else if (!field.integer && !/^\d+(\.\d{1,2})?$/.test(text)) {
          fail(field, "Use at most 2 decimal places.");
        }
        break;
      }
      case "date": {
        const start = field.notBefore && values[field.notBefore];
        if (typeof start === "string" && start && text < start) {
          fail(field, `This must be on or after ${field.notBefore === "issue_date" ? "the issue date" : "the start date"}.`);
        }
        break;
      }
      case "reference":
        payload[field.name] = Number(text);
        break;
    }
  }
  return { payload, errors };
}

/** Only the entries that differ, since PUT leaves omitted fields unchanged. */
export function changedOnly(before: Payload, after: Payload): Payload {
  return Object.fromEntries(
    Object.entries(after).filter(
      ([name, value]) => JSON.stringify(value) !== JSON.stringify(before[name]),
    ),
  );
}
