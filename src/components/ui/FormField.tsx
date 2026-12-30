import type { ReactNode } from "react";

export interface FieldControlProps {
  id: string;
  "aria-invalid": boolean | undefined;
  "aria-describedby": string | undefined;
}

/** Label, help and error for one control, wired together for assistive technology. */
export function FormField({
  id,
  label,
  required = false,
  hideLabel = false,
  help,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  /** Keeps the label for assistive technology only. The control then needs a placeholder. */
  hideLabel?: boolean;
  help?: ReactNode;
  error?: string;
  children: (props: FieldControlProps) => ReactNode;
}) {
  const describedBy = [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <div>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "mb-1.5 block text-[0.9375rem] font-semibold"}>
        {label}
        {!required && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy || undefined,
      })}
      {help && (
        <p id={`${id}-help`} className="mt-1.5 text-sm text-muted">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
