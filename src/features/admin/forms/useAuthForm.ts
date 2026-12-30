"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ApiError, describeError } from "@/lib/api/http";
import { toFieldErrors, type FieldErrors } from "@/lib/validation";

/** For the short credential forms: sign in, first-time setup and password change. */
export function useAuthForm<T extends Record<string, string>>({
  initial,
  validate,
  submit,
}: {
  initial: T;
  validate: (values: T) => FieldErrors;
  submit: (values: T) => Promise<void>;
}) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [errors]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    setFailure(null);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    try {
      await submit(values);
      setValues(initial);
    } catch (error) {
      const fieldErrors = error instanceof ApiError ? toFieldErrors(error.errors) : {};
      setErrors(fieldErrors);
      // A message already shown next to its field isn't repeated.
      if (Object.keys(fieldErrors).length === 0) setFailure(describeError(error));
    } finally {
      setBusy(false);
    }
  }

  return {
    values,
    errors,
    failure,
    busy,
    formRef,
    onSubmit,
    setValue: (name: keyof T & string, value: string) =>
      setValues((current) => ({ ...current, [name]: value })),
  };
}
