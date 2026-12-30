"use client";

import { useId } from "react";
import { Button, IconButton } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { cx } from "@/lib/format";
import type { FieldErrors } from "@/lib/validation";
import { AssetInput } from "../media/AssetInput";
import type { Field } from "../resources/types";
import { useReferenceOptions } from "../useReferenceOptions";
import { toFormValues, type FormValue, type FormValues } from "./values";

interface FieldInputProps {
  field: Field;
  value: FormValue;
  onChange: (value: FormValue) => void;
  errors: FieldErrors;
  /** Error key prefix for fields inside rows, such as "features.0.". */
  prefix?: string;
}

export function FieldInput({ field, value, onChange, errors, prefix = "" }: FieldInputProps) {
  const id = useId();
  const error = errors[prefix + field.name];

  if (field.type === "rows") {
    return (
      <RowsInput
        field={field}
        rows={value as FormValues[]}
        onChange={onChange}
        errors={errors}
        prefix={`${prefix}${field.name}.`}
      />
    );
  }
  if (field.type === "boolean") {
    return (
      <div>
        <label htmlFor={id} className="flex min-h-11 items-center gap-3 rounded-xl bg-sunken px-4 py-3">
          <input
            id={id}
            type="checkbox"
            checked={value as boolean}
            onChange={(event) => onChange(event.target.checked)}
            className="size-5 shrink-0 accent-primary"
          />
          <span>
            <span className="font-semibold">{field.label}</span>
            {field.description && <span className="block text-sm text-muted">{field.description}</span>}
          </span>
        </label>
        {error && <p className="mt-1.5 text-sm font-medium text-danger">{error}</p>}
      </div>
    );
  }
  if (field.type === "references") {
    return <ReferencesInput field={field} value={value as number[]} onChange={onChange} error={error} />;
  }

  const text = value as string;
  return (
    <FormField id={id} label={field.label} required={field.required} help={field.help} error={error}>
      {(props) => {
        const common = {
          ...props,
          className: "field",
          value: text,
          required: field.required,
          onChange: (event: { target: { value: string } }) => onChange(event.target.value),
        };
        switch (field.type) {
          case "textarea":
            return <textarea {...common} rows={field.rows ?? 4} maxLength={field.max} />;
          case "email":
            return <input {...common} type="email" autoComplete="off" />;
          case "url":
            return <input {...common} inputMode="url" placeholder="https://" maxLength={2048} />;
          case "asset":
            return <AssetInput controlProps={common} accept={field.accept} onSelect={onChange} />;
          case "number":
            return <input {...common} inputMode={field.integer ? "numeric" : "decimal"} />;
          case "date":
            return <input {...common} type="date" />;
          case "reference":
            return <ReferenceSelect {...common} resource={field.resource} />;
          case "text":
            return (
              <>
                <input {...common} maxLength={field.max} list={field.suggestions && `${id}-options`} />
                {field.suggestions && (
                  <datalist id={`${id}-options`}>
                    {field.suggestions.map((option) => (
                      <option key={option} value={option} />
                    ))}
                  </datalist>
                )}
              </>
            );
        }
      }}
    </FormField>
  );
}

function ReferenceSelect({
  resource,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { resource: string }) {
  const { options, loading, error } = useReferenceOptions(resource);
  return (
    <>
      <select {...props}>
        <option value="">None</option>
        {/* Keeps the saved choice selected until its name has loaded. */}
        {props.value && !options.some((option) => String(option.id) === props.value) && (
          <option value={props.value}>{loading ? "Loading" : `#${props.value}`}</option>
        )}
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
      {error && <p className="mt-1.5 text-sm text-danger">{error}</p>}
    </>
  );
}

function ReferencesInput({
  field,
  value,
  onChange,
  error,
}: {
  field: Field & { type: "references" };
  value: number[];
  onChange: (value: number[]) => void;
  error?: string;
}) {
  const { options, loading, error: loadError } = useReferenceOptions(field.resource);
  const problem = error ?? loadError;
  return (
    <fieldset>
      <legend className="mb-1.5 text-[0.9375rem] font-semibold">
        {field.label} <span className="font-normal text-muted">(optional)</span>
      </legend>
      {loading && <p className="text-muted">Loading</p>}
      {!loading && !loadError && options.length === 0 && (
        <p className="text-muted">Nothing to choose from yet. Add entries under {field.label} first.</p>
      )}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = value.includes(option.id);
          return (
            <label
              key={option.id}
              className={cx(
                "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 font-medium",
                checked ? "border-primary bg-sunken" : "border-control",
              )}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() =>
                  onChange(checked ? value.filter((id) => id !== option.id) : [...value, option.id])
                }
                className="size-4 accent-primary"
              />
              {option.name}
            </label>
          );
        })}
      </div>
      {problem && <p className="mt-1.5 text-sm font-medium text-danger">{problem}</p>}
    </fieldset>
  );
}

function RowsInput({
  field,
  rows,
  onChange,
  errors,
  prefix,
}: {
  field: Field & { type: "rows" };
  rows: FormValues[];
  onChange: (rows: FormValues[]) => void;
  errors: FieldErrors;
  prefix: string;
}) {
  function move(index: number, by: number) {
    const next = [...rows];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    onChange(next);
  }

  return (
    <fieldset>
      <legend className="mb-2 text-lg font-bold">{field.label}</legend>
      <div className="space-y-4">
        {rows.map((row, index) => (
          <div key={index} className="space-y-4 rounded-2xl border border-line p-4">
            <div className="flex items-center gap-1">
              <p className="mr-auto font-semibold text-muted">
                {field.itemLabel.charAt(0).toUpperCase() + field.itemLabel.slice(1)} {index + 1}
              </p>
              <IconButton
                icon="chevronDown"
                label={`Move ${field.itemLabel} ${index + 1} up`}
                className="rotate-180"
                disabled={index === 0}
                onClick={() => move(index, -1)}
              />
              <IconButton
                icon="chevronDown"
                label={`Move ${field.itemLabel} ${index + 1} down`}
                disabled={index === rows.length - 1}
                onClick={() => move(index, 1)}
              />
              <IconButton
                icon="trash"
                label={`Remove ${field.itemLabel} ${index + 1}`}
                onClick={() => onChange(rows.filter((_, position) => position !== index))}
              />
            </div>
            {field.fields.map((child) => (
              <FieldInput
                key={child.name}
                field={child}
                value={row[child.name]}
                errors={errors}
                prefix={`${prefix}${index}.`}
                onChange={(value) =>
                  onChange(
                    rows.map((current, position) =>
                      position === index ? { ...current, [child.name]: value } : current,
                    ),
                  )
                }
              />
            ))}
          </div>
        ))}
        <Button
          variant="secondary"
          icon="plus"
          disabled={rows.length >= field.maxRows}
          onClick={() => onChange([...rows, toFormValues(field.fields)])}
        >
          Add {field.itemLabel}
        </Button>
      </div>
    </fieldset>
  );
}
