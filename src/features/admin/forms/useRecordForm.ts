"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ApiError, describeError } from "@/lib/api/http";
import { toFieldErrors, type FieldErrors } from "@/lib/validation";
import type { Field } from "../resources/types";
import { changedOnly, toFormValues, toPayload, type FormValue, type Payload } from "./values";

interface Options {
  fields: Field[];
  /** The saved record when editing. Only changed fields are then submitted. */
  record?: Record<string, unknown>;
  check?: (payload: Payload) => FieldErrors;
  save: (payload: Payload) => Promise<void>;
}

/** State, validation and submission shared by every admin form. Remount it to load a new record. */
export function useRecordForm({ fields, record, check, save }: Options) {
  const [initial] = useState(() => toFormValues(fields, record));
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const dirty = JSON.stringify(values) !== JSON.stringify(initial);

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [errors]);

  function setValue(name: string, value: FormValue) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    // Portalled or nested forms would otherwise submit their parent as well.
    event.stopPropagation();
    if (saving) return;

    const { payload, errors: found } = toPayload(fields, values);
    const problems = { ...check?.(payload), ...found };
    setErrors(problems);
    setFailure(null);
    if (Object.keys(problems).length > 0) {
      setFailure("Some fields need attention.");
      return;
    }

    setSaving(true);
    try {
      await save(record ? changedOnly(toPayload(fields, initial).payload, payload) : payload);
    } catch (error) {
      if (error instanceof ApiError) setErrors(toFieldErrors(error.errors));
      setFailure(
        error instanceof ApiError && error.status === 422 && error.errors.length > 0
          ? "Some fields need attention."
          : describeError(error),
      );
    } finally {
      setSaving(false);
    }
  }

  return { values, setValue, errors, failure, saving, dirty, submit, formRef };
}

